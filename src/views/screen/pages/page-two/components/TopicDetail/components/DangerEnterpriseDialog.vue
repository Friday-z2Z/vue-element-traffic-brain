<template>
    <ScreenDialog :visible="visible" title="危险运输企业" :width="1100" @update:visible="$emit('update:visible', $event)">
        <div class="danger-enterprise-dialog">
            <!-- 上排：双柱状图（EnterpriseCylinderBar 立方柱，变化量含负值，min 传负数） -->
            <section class="danger-enterprise-dialog__card">
                <div class="danger-enterprise-dialog__card-title">危化企业月度变化量(近12个月)</div>
                <EnterpriseCylinderBar
                    class="danger-enterprise-dialog__chart"
                    :names="monthNames"
                    :series="monthSeries"
                    :min="monthAxis.min"
                    :max="monthAxis.max"
                    :interval="monthAxis.step"
                    :show-legend="false"
                />
            </section>
            <section class="danger-enterprise-dialog__card">
                <div class="danger-enterprise-dialog__card-title">危化企业年度变化量(近5年)</div>
                <EnterpriseCylinderBar
                    class="danger-enterprise-dialog__chart"
                    :names="yearNames"
                    :series="yearSeries"
                    :min="yearAxis.min"
                    :max="yearAxis.max"
                    :interval="yearAxis.step"
                    :show-legend="false"
                />
            </section>

            <!-- 中排：区域占比 3D 环图（从业人员饼图样式）+ Top10 运力车辆数排行 -->
            <section class="danger-enterprise-dialog__card">
                <div class="danger-enterprise-dialog__card-title">全市运力Top10企业所属区域展示</div>
                <div class="danger-enterprise-dialog__pie">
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
                <div class="danger-enterprise-dialog__card-title">全市运力Top10企业运力车辆数</div>
                <ul class="danger-enterprise-dialog__rank">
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
                    <div class="danger-enterprise-dialog__card-title">危险运输企业明细（运力 TOP10）</div>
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
                        class="danger-enterprise-dialog__row"
                        :style="topDetailGrid"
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

            <!-- 企业清单：企业名称 + 所属区域 + 运力规模等级 筛选 -->
            <section class="danger-enterprise-dialog__card danger-enterprise-dialog__card--full">
                <div class="danger-enterprise-dialog__card-head">
                    <div class="danger-enterprise-dialog__card-title">危险运输企业清单</div>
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
                        class="danger-enterprise-dialog__row"
                        :style="listGrid"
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
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import { pickData } from '../../../utils'
import { getDangerEnterpriseDetail } from '@/api/screen/freight-danger'

// 月度/年度变化量 mock（接口成功时覆盖；变化量有负值，负值月份柱体向下）
const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
const monthValues = [6, 4, -2, 8, 5, 3, -1, 6, 4, 7, 2, 5]
const yearNames = ['2020', '2021', '2022', '2023', '2024']
const yearValues = [12, 16, 9, 18, 14]

// Top10 企业 mock：明细/清单共用同一份企业数据（表格接口暂无行数据，保留兜底）
const TOP_COMPANIES = [
    { name: '宁波宏远供应链链运有限公司', region: '宁海县', level: '一级', count: 286, staff: 523, status: '正常' },
    { name: '宁波海港联运有限公司', region: '奉化区', level: '一级', count: 242, staff: 577, status: '繁忙' },
    { name: '宁波宏运物流有限公司', region: '奉化区', level: '一级', count: 218, staff: 610, status: '繁忙' },
    { name: '宁波众联货运有限公司', region: '余姚市', level: '二级', count: 196, staff: 216, status: '正常' },
    { name: '宁波辰邦货运有限公司', region: '慈溪市', level: '二级', count: 168, staff: 305, status: '正常' },
    { name: '宁波安能物流有限公司', region: '北仑区', level: '二级', count: 152, staff: 278, status: '繁忙' },
    { name: '宁波甬舟物流有限公司', region: '镇海区', level: '二级', count: 134, staff: 240, status: '正常' },
    { name: '宁波宏远物流有限公司', region: '鄞州区', level: '三级', count: 118, staff: 195, status: '正常' },
    { name: '宁波宏运货运有限公司', region: '江北区', level: '三级', count: 102, staff: 164, status: '繁忙' },
    { name: '宁波金曜供应链有限公司', region: '象山县', level: '三级', count: 92, staff: 133, status: '正常' }
]

// 区域占比 mock：与 Top10 企业所在区域一致（4/3/2/1 家，接口成功时覆盖）
const REGION_GROUPS = [
    { name: '北仑区', count: 4, percent: '40.0', color: '#2D7CFF' },
    { name: '镇海区', count: 3, percent: '30.0', color: '#22C4A3' },
    { name: '鄞州区', count: 2, percent: '20.0', color: '#FF8A3D' },
    { name: '象山县', count: 1, percent: '10.0', color: '#8A5CF6' }
]
// 区域环图配色沿用现有 4 色，接口未传色时按序取用
const REGION_PIE_COLORS = REGION_GROUPS.map(item => item.color)

// 占比文本：1 位小数、整数去尾（40 → '40'、37.3 → '37.3'）
const toPercent = (value, total) => {
    const num = Number(value)
    if (!total || Number.isNaN(num)) return '0'
    return String(Number(((num / total) * 100).toFixed(1)))
}

// 危险运输企业点击弹窗：月度/年度变化量柱图、区域占比环图、Top10 运力排行、
// 明细与清单两张表（表格样式与停车场饱和度清单一致）；
// mock 数据作为兜底，首次打开弹窗时拉取详情（main），成功后覆盖对应字段
export default {
    name: 'FreightDangerEnterpriseDialog',
    components: { ScreenDialog, Pie3DChart, EnterpriseCylinderBar },
    mixins: [BarGrowInMixin],
    props: {
        visible: { type: Boolean, default: false }
    },
    data() {
        return {
            loadedSections: {},
            monthNames,
            monthSeries: [{ name: '月度变化量', data: monthValues, color: '#2D87FF' }],
            yearNames,
            yearSeries: [{ name: '年度变化量', data: yearValues, color: '#2D87FF' }],
            regionPie: REGION_GROUPS.map(item => ({
                name: item.name,
                value: item.count,
                rawValue: item.count,
                percent: item.percent,
                color: item.color
            })),
            // Top10 运力排行（接口成功时按 x/series 覆盖）
            topCompanies: TOP_COMPANIES,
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
                    level: '三级',
                    count: 86 - index * 12,
                    staff: 120 - index * 9,
                    status: index % 2 ? '繁忙' : '正常'
                }))
            ),
            regionOptions: ['全部区域', '海曙区', '鄞州区', '镇海区', '江北区', '北仑区', '奉化区', '余姚市', '慈溪市', '宁海县', '象山县'],
            levelOptions: ['全部等级', '一级', '二级', '三级']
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
        // 首次打开弹窗时拉取详情（loadedSections 防重复），失败保留 mock 兜底
        visible(value) {
            if (value && !this.loadedSections.main) {
                this.loadedSections.main = true
                this.fetchDetail('main')
            }
        }
    },
    methods: {
        // 按 title 关键字与 kind 查找图表，匹配不到返回 null（保留 mock）
        findChart(charts, keyword, kind) {
            return (charts || []).find(item => item &&
                (!keyword || (item.title || '').includes(keyword)) &&
                (!kind || item.kind === kind)) || null
        },
        // 详情（main）：月度/年度变化量柱图、Top10 区域环图、Top10 运力排行；
        // tables 接口仅定义列（列名与现有表一致），行数据接口没有，保留 mock
        async fetchDetail(section) {
            try {
                const data = pickData(await getDangerEnterpriseDetail({ section }))
                if (!data) return
                const charts = data.charts || []
                // 危化企业月度变化量柱图
                const monthChart = this.findChart(charts, '月度变化量')
                const monthData = monthChart && monthChart.series && monthChart.series[0] && monthChart.series[0].data
                if (monthChart && Array.isArray(monthChart.x) && monthChart.x.length && Array.isArray(monthData)) {
                    this.monthNames = monthChart.x
                    this.monthSeries = [{ name: monthChart.series[0].name || '月度变化量', data: monthData, color: '#2D87FF' }]
                }
                // 危化企业年度变化量柱图
                const yearChart = this.findChart(charts, '年度变化量')
                const yearData = yearChart && yearChart.series && yearChart.series[0] && yearChart.series[0].data
                if (yearChart && Array.isArray(yearChart.x) && yearChart.x.length && Array.isArray(yearData)) {
                    this.yearNames = yearChart.x
                    this.yearSeries = [{ name: yearChart.series[0].name || '年度变化量', data: yearData, color: '#2D87FF' }]
                }
                // 全市运力 Top10 企业所属区域环图：percent 按 value/total 计算，颜色沿用现有 4 色
                const pieChart = this.findChart(charts, '所属区域', 'pie')
                const pieData = pieChart && Array.isArray(pieChart.data) ? pieChart.data : null
                if (pieData && pieData.length) {
                    const total = pieData.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
                    this.regionPie = pieData.map((item, index) => ({
                        name: item.name,
                        value: Number(item.value) || 0,
                        rawValue: Number(item.value) || 0,
                        percent: toPercent(item.value, total),
                        color: REGION_PIE_COLORS[index % REGION_PIE_COLORS.length]
                    }))
                }
                // 全市运力 Top10 企业运力车辆数排行（hbar，企业名直接用全名）
                const hbarChart = this.findChart(charts, '运力车辆数', 'hbar')
                const rankData = hbarChart && hbarChart.series && hbarChart.series[0] && hbarChart.series[0].data
                if (hbarChart && Array.isArray(hbarChart.x) && hbarChart.x.length && Array.isArray(rankData)) {
                    this.topCompanies = hbarChart.x.map((name, index) => ({
                        name,
                        count: rankData[index] == null ? 0 : rankData[index]
                    }))
                }
            } catch (e) {
                // 接口失败静默：保留 mock 兜底
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './dangerEnterpriseDialog.scss';
</style>
