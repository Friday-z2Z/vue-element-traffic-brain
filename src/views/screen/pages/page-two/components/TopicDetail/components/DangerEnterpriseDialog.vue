<template>
    <ScreenDialog :visible="visible" title="危险运输企业" :width="1100" @update:visible="$emit('update:visible', $event)">
        <div class="danger-enterprise-dialog">
            <!-- 上排：双柱状图（EnterpriseCylinderBar 立方柱，变化量含负值，min 传负数） -->
            <section class="danger-enterprise-dialog__card">
                <div class="danger-enterprise-dialog__card-head">
                    <div class="danger-enterprise-dialog__card-title">{{ monthTitle }}</div>
                    <span v-for="tag in monthTags" :key="tag" class="danger-enterprise-dialog__tag">{{ tag }}</span>
                </div>
                <div class="danger-enterprise-dialog__chart">
                    <EnterpriseCylinderBar
                        :names="monthNames"
                        :series="monthSeries"
                        :min="monthAxis.min"
                        :max="monthAxis.max"
                        :interval="monthAxis.step"
                        :show-legend="false"
                    />
                </div>
            </section>
            <section class="danger-enterprise-dialog__card">
                <div class="danger-enterprise-dialog__card-head">
                    <div class="danger-enterprise-dialog__card-title">{{ yearTitle }}</div>
                    <span v-for="tag in yearTags" :key="tag" class="danger-enterprise-dialog__tag">{{ tag }}</span>
                </div>
                <div class="danger-enterprise-dialog__chart">
                    <EnterpriseCylinderBar
                        :names="yearNames"
                        :series="yearSeries"
                        :min="yearAxis.min"
                        :max="yearAxis.max"
                        :interval="yearAxis.step"
                        :show-legend="false"
                    />
                </div>
            </section>

            <!-- 中排：区域占比 3D 环图（从业人员饼图样式）+ Top10 运力车辆数排行 -->
            <section class="danger-enterprise-dialog__card">
                <div class="danger-enterprise-dialog__card-title">{{ pieTitle }}</div>
                <div v-if="regionPie.length" class="danger-enterprise-dialog__pie">
                    <div class="danger-enterprise-dialog__pie-wrap">
                        <Pie3DChart :data="regionPie" :distance="120" unit="" />
                        <div class="danger-enterprise-dialog__pie-center">
                            <strong>{{ topTotal }}</strong>
                            <span>合计</span>
                        </div>
                    </div>
                    <ul class="danger-enterprise-dialog__pie-legend">
                        <li v-for="item in regionPie" :key="item.name">
                            <i class="danger-enterprise-dialog__dot" :style="{ backgroundColor: item.color }" />
                            <span class="danger-enterprise-dialog__legend-name">{{ item.name }}</span>
                            <em>{{ item.value }}家</em>
                            <span class="danger-enterprise-dialog__legend-percent">{{ item.percent }}%</span>
                        </li>
                    </ul>
                </div>
            </section>
            <section class="danger-enterprise-dialog__card">
                <div class="danger-enterprise-dialog__card-title">{{ rankTitle }}</div>
                <ul v-if="topCompanies.length" class="danger-enterprise-dialog__rank">
                    <li
                        v-for="(item, index) in topCompaniesWithWidth"
                        :key="item.name"
                        class="danger-enterprise-dialog__rank-row"
                    >
                        <span class="danger-enterprise-dialog__rank-name">{{ item.name }}</span>
                        <span class="danger-enterprise-dialog__rank-track">
                            <i :style="barGrowStyle(item.barWidth, index)" />
                        </span>
                        <strong class="danger-enterprise-dialog__rank-value">{{ item.count }}</strong>
                    </li>
                </ul>
            </section>

            <!-- 明细（运力 TOP10）：企业名称查询 + 表格（停车场饱和度清单同款样式） -->
            <section class="danger-enterprise-dialog__card danger-enterprise-dialog__card--full">
                <div class="danger-enterprise-dialog__card-head">
                    <div class="danger-enterprise-dialog__card-title">{{ topDetailTitle }}</div>
                    <span class="danger-enterprise-dialog__count">共 {{ filteredTopDetail.length }} 条</span>
                </div>
                <div class="danger-enterprise-dialog__filters">
                    <span>企业名称</span>
                    <el-input v-model.trim="detailKeyword" size="mini" clearable placeholder="请输入关键词" />
                </div>
                <div class="danger-enterprise-dialog__table">
                    <div class="danger-enterprise-dialog__row danger-enterprise-dialog__row--head" :style="topDetailGrid">
                        <span v-for="column in topDetailColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="row in filteredTopDetail"
                        :key="row.name"
                        class="danger-enterprise-dialog__row danger-enterprise-dialog__row--link"
                        :style="topDetailGrid"
                        @click="openProfile(row)"
                    >
                        <span :title="row.name">{{ row.name }}</span>
                        <span>{{ row.region }}</span>
                        <span>{{ row.count }}</span>
                        <span>{{ row.staff }}</span>
                        <span><i class="danger-enterprise-dialog__status" :class="`is-${row.status === '正常' ? 'ok' : 'busy'}`">{{ row.status }}</i></span>
                    </div>
                    <div v-if="!filteredTopDetail.length" class="danger-enterprise-dialog__empty">暂无匹配的企业</div>
                </div>
            </section>

            <!-- 企业清单：企业名称 + 所属区域 + 运力规模等级 筛选（下拉选项取接口 filters） -->
            <section class="danger-enterprise-dialog__card danger-enterprise-dialog__card--full">
                <div class="danger-enterprise-dialog__card-head">
                    <div class="danger-enterprise-dialog__card-title">{{ listTitle }}</div>
                    <span class="danger-enterprise-dialog__count">共 {{ filteredList.length }} 条</span>
                </div>
                <div class="danger-enterprise-dialog__filters">
                    <span>企业名称</span>
                    <el-input v-model.trim="listKeyword" size="mini" clearable placeholder="请输入关键词" />
                    <span>所属区域</span>
                    <el-select v-model="listRegion" size="mini" class="danger-enterprise-dialog__select">
                        <el-option v-for="option in regionOptions" :key="option" :label="option" :value="option" />
                    </el-select>
                    <span>运力规模等级</span>
                    <el-select v-model="listLevel" size="mini" class="danger-enterprise-dialog__select">
                        <el-option v-for="option in levelOptions" :key="option" :label="option" :value="option" />
                    </el-select>
                </div>
                <div class="danger-enterprise-dialog__table">
                    <div class="danger-enterprise-dialog__row danger-enterprise-dialog__row--head" :style="listGrid">
                        <span v-for="column in listColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="row in filteredList"
                        :key="row.name"
                        class="danger-enterprise-dialog__row danger-enterprise-dialog__row--link"
                        :style="listGrid"
                        @click="openProfile(row)"
                    >
                        <span :title="row.name">{{ row.name }}</span>
                        <span>{{ row.region }}</span>
                        <span>{{ row.level }}</span>
                        <span>{{ row.count }}</span>
                        <span>{{ row.staff }}</span>
                        <span><i class="danger-enterprise-dialog__status" :class="`is-${row.status === '正常' ? 'ok' : 'busy'}`">{{ row.status }}</i></span>
                    </div>
                    <div v-if="!filteredList.length" class="danger-enterprise-dialog__empty">暂无匹配的企业</div>
                </div>
            </section>
        </div>

        <!-- 企业信息子弹窗（明细 / 清单点击行打开） -->
        <DangerEnterpriseProfileDialog :visible.sync="profileVisible" :row="profileRow" />
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import DangerEnterpriseProfileDialog from './DangerEnterpriseProfileDialog'
import { pickData } from '../../../utils'
import { getDangerEnterpriseDetail } from '@/api/screen/freight-danger'

// 图表与标题数据全部由详情接口驱动（不做 mock 兜底）：
// 接口失败 / NO_DATA 时标题留空、图表留空、环图与排行隐藏
// 清单表行数据接口未提供（tables 仅返回列与筛选定义），行数据暂以本地示例维护，
// 其中运力规模等级文案与接口筛选档位一致（大型(100辆以上)/中型(30-100辆)/小型(30辆以下)）
const TOP_COMPANIES = [
    { name: '宁波宏远供应链有限公司', region: '宁海县', level: '大型(100辆以上)', count: 286, staff: 523, status: '正常' },
    { name: '宁波海港联运有限公司', region: '奉化区', level: '大型(100辆以上)', count: 242, staff: 577, status: '繁忙' },
    { name: '宁波宏远运输有限公司', region: '奉化区', level: '大型(100辆以上)', count: 218, staff: 610, status: '繁忙' },
    { name: '宁波众联联运有限公司', region: '余姚市', level: '大型(100辆以上)', count: 196, staff: 216, status: '正常' },
    { name: '宁波陆港货运有限公司', region: '慈溪市', level: '大型(100辆以上)', count: 168, staff: 305, status: '正常' },
    { name: '宁波安能物流有限公司', region: '北仑区', level: '大型(100辆以上)', count: 152, staff: 278, status: '繁忙' },
    { name: '宁波甬舟物流有限公司', region: '镇海区', level: '大型(100辆以上)', count: 134, staff: 240, status: '正常' },
    { name: '宁波宏远物流有限公司', region: '鄞州区', level: '大型(100辆以上)', count: 118, staff: 195, status: '正常' },
    { name: '宁波宏远货运有限公司', region: '江北区', level: '大型(100辆以上)', count: 102, staff: 164, status: '繁忙' },
    { name: '宁波金通供应链有限公司', region: '北仑区', level: '中型(30-100辆)', count: 92, staff: 133, status: '正常' }
]

// 占比文本：1 位小数、整数去尾（40 → '40'、37.3 → '37.3'）
const toPercent = (value, total) => {
    const num = Number(value)
    if (!total || Number.isNaN(num)) return '0'
    return String(Number(((num / total) * 100).toFixed(1)))
}

// 危险运输企业点击弹窗：月度/年度变化量柱图、区域占比环图、Top10 运力排行、
// 明细与清单两张表（表格样式与停车场饱和度清单一致）；
// 首次打开弹窗时拉取详情（main），标题/tags/图表/筛选项均取接口
export default {
    name: 'FreightDangerEnterpriseDialog',
    components: { ScreenDialog, Pie3DChart, EnterpriseCylinderBar, DangerEnterpriseProfileDialog },
    mixins: [BarGrowInMixin],
    props: {
        visible: { type: Boolean, default: false }
    },
    data() {
        return {
            loadedSections: {},
            // 企业信息子弹窗（点击明细 / 清单行打开）
            profileVisible: false,
            profileRow: null,
            monthTitle: '',
            monthTags: [],
            monthNames: [],
            monthSeries: [],
            yearTitle: '',
            yearTags: [],
            yearNames: [],
            yearSeries: [],
            pieTitle: '',
            rankTitle: '',
            topDetailTitle: '',
            listTitle: '',
            regionPie: [],
            // Top10 运力排行（接口成功时按 x/series 覆盖）
            topCompanies: [],
            topDetailColumns: ['企业名称', '所在区县', '运力(车辆数)', '从业人员', '状态'],
            listColumns: ['企业名称', '所属区域', '运力规模等级', '车辆数', '从业人员', '状态'],
            detailKeyword: '',
            listKeyword: '',
            listRegion: '全部区域',
            listLevel: '全部等级',
            topDetailRows: TOP_COMPANIES,
            listRows: TOP_COMPANIES.concat(
                // 清单补充 5 家非 Top10 企业，便于验证筛选
                ['宁波顺达危运有限公司', '宁波港安货运有限公司', '宁波甬金物流有限公司', '宁波四海危化运输有限公司', '宁波安达燃料运销有限公司'].map((name, index) => ({
                    name,
                    region: ['海曙区', '北仑区', '余姚市', '宁海县', '慈溪市'][index],
                    level: index >= 3 ? '小型(30辆以下)' : '中型(30-100辆)',
                    count: [86, 74, 62, 26, 18][index],
                    staff: [120, 111, 102, 66, 48][index],
                    status: index % 2 ? '繁忙' : '正常'
                }))
            ),
            regionOptions: ['全部区域'],
            levelOptions: ['全部等级']
        }
    },
    computed: {
        topTotal() {
            return this.regionPie.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
        },
        // 变化量柱图纵轴：覆盖正负区间，步长向上取整、4 等分（EnterpriseCylinderBar 立方柱）
        monthAxis() {
            const values = (this.monthSeries[0] || {}).data || []
            const max = Math.max(...values, 0)
            const min = Math.min(...values, 0)
            const step = Math.max(Math.ceil((max - min) / 4), 1)
            return { step, max: Math.ceil(max / step) * step, min: Math.floor(min / step) * step }
        },
        yearAxis() {
            const values = (this.yearSeries[0] || {}).data || []
            const max = Math.max(...values, 0)
            const min = Math.min(...values, 0)
            const step = Math.max(Math.ceil((max - min) / 4), 1)
            return { step, max: Math.ceil(max / step) * step, min: Math.floor(min / step) * step }
        },
        topCompaniesWithWidth() {
            if (!this.topCompanies.length) return []
            const max = Math.max(...this.topCompanies.map(item => item.count))
            return this.topCompanies.map(item => ({
                ...item,
                barWidth: Math.round((item.count / max) * 100)
            }))
        },
        filteredTopDetail() {
            return this.topDetailRows.filter(row => !this.detailKeyword || row.name.includes(this.detailKeyword))
        },
        filteredList() {
            return this.listRows.filter(row => {
                if (this.listKeyword && !row.name.includes(this.listKeyword)) return false
                if (this.listRegion !== '全部区域' && row.region !== this.listRegion) return false
                return this.listLevel === '全部等级' || row.level === this.listLevel
            })
        },
        topDetailGrid() {
            return { gridTemplateColumns: '2.2fr 1fr 1.2fr 1fr 0.8fr' }
        },
        listGrid() {
            return { gridTemplateColumns: '2.2fr 1fr 1.1fr 0.9fr 1fr 0.8fr' }
        }
    },
    watch: {
        // 首次打开弹窗时拉取详情（loadedSections 防重复），失败保持空态
        visible(value) {
            if (value && !this.loadedSections.main) {
                this.loadedSections.main = true
                this.fetchDetail('main')
            }
        }
    },
    methods: {
        // 打开企业信息子弹窗（记录点击行，供子弹窗展示企业名称 / 运力 / 从业人员）
        openProfile(row) {
            this.profileRow = row || null
            this.profileVisible = true
        },
        // 按 title 关键字与 kind 查找图表，匹配不到返回 null（保持空态）
        findChart(charts, keyword, kind) {
            return (charts || []).find(item => item &&
                (!keyword || (item.title || '').includes(keyword)) &&
                (!kind || item.kind === kind)) || null
        },
        // 详情（main）：标题/tags/柱图/环图/排行/筛选项均取接口；
        // tables 仅定义列与筛选（行数据接口没有，保留本地示例行）
        async fetchDetail(section) {
            try {
                const data = pickData(await getDangerEnterpriseDetail({ section }))
                if (!data) return
                const charts = data.charts || []
                // 危化企业月度变化量柱图（标题/tags 取接口）
                const monthChart = this.findChart(charts, '月度变化量')
                const monthData = monthChart && monthChart.series && monthChart.series[0] && monthChart.series[0].data
                if (monthChart && Array.isArray(monthChart.x) && monthChart.x.length && Array.isArray(monthData)) {
                    this.monthTitle = monthChart.title || ''
                    this.monthTags = Array.isArray(monthChart.tags) ? monthChart.tags : []
                    this.monthNames = monthChart.x
                    this.monthSeries = [{ name: monthChart.series[0].name || '月度变化量', data: monthData, color: '#2D87FF' }]
                }
                // 危化企业年度变化量柱图
                const yearChart = this.findChart(charts, '年度变化量')
                const yearData = yearChart && yearChart.series && yearChart.series[0] && yearChart.series[0].data
                if (yearChart && Array.isArray(yearChart.x) && yearChart.x.length && Array.isArray(yearData)) {
                    this.yearTitle = yearChart.title || ''
                    this.yearTags = Array.isArray(yearChart.tags) ? yearChart.tags : []
                    this.yearNames = yearChart.x
                    this.yearSeries = [{ name: yearChart.series[0].name || '年度变化量', data: yearData, color: '#2D87FF' }]
                }
                // 全市运力 Top10 企业所属区域环图：percent 按 value/total 计算，颜色按段顺序取用
                const pieChart = this.findChart(charts, '所属区域', 'pie')
                const pieData = pieChart && Array.isArray(pieChart.data) ? pieChart.data : null
                if (pieData && pieData.length) {
                    this.pieTitle = pieChart.title || ''
                    const total = pieData.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
                    const colors = ['#2D7CFF', '#22C4A3', '#FF8A3D', '#8A5CF6']
                    this.regionPie = pieData.map((item, index) => ({
                        name: item.name,
                        value: Number(item.value) || 0,
                        rawValue: Number(item.value) || 0,
                        percent: toPercent(item.value, total),
                        color: colors[index % colors.length]
                    }))
                }
                // 全市运力 Top10 企业运力车辆数排行（hbar，企业名直接用全名）
                const hbarChart = this.findChart(charts, '运力车辆数', 'hbar')
                const rankData = hbarChart && hbarChart.series && hbarChart.series[0] && hbarChart.series[0].data
                if (hbarChart && Array.isArray(hbarChart.x) && hbarChart.x.length && Array.isArray(rankData)) {
                    this.rankTitle = hbarChart.title || ''
                    this.topCompanies = hbarChart.x.map((name, index) => ({
                        name,
                        count: rankData[index] == null ? 0 : rankData[index]
                    }))
                }
                // 两张表标题 + 清单筛选下拉项（所属区域 / 运力规模等级档位）取接口
                const tables = data.tables || []
                const t1 = tables.find(item => item && (item.table === 't1' || (item.title || '').includes('明细')))
                const t2 = tables.find(item => item && Array.isArray(item.filters) && item.filters.length)
                if (t1 && t1.title) this.topDetailTitle = t1.title
                if (t2 && t2.title) this.listTitle = t2.title
                const regionFilter = t2 && t2.filters.find(item => item && (item.label || '').includes('区域'))
                if (regionFilter && Array.isArray(regionFilter.options) && regionFilter.options.length) {
                    this.regionOptions = regionFilter.options
                    if (!regionFilter.options.includes(this.listRegion)) this.listRegion = regionFilter.options[0]
                }
                const levelFilter = t2 && t2.filters.find(item => item && (item.label || '').includes('等级'))
                if (levelFilter && Array.isArray(levelFilter.options) && levelFilter.options.length) {
                    this.levelOptions = levelFilter.options
                    if (!levelFilter.options.includes(this.listLevel)) this.listLevel = levelFilter.options[0]
                }
            } catch (e) {
                // 接口失败静默：标题留空、图表留空、筛选保持默认
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './dangerEnterpriseDialog.scss';
</style>
