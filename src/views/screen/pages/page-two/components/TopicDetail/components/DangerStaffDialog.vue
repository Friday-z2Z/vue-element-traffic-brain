<template>
    <ScreenDialog :visible="visible" title="从业人员" :width="1100" @update:visible="$emit('update:visible', $event)">
        <div class="danger-staff-dialog">
            <!-- 年龄结构：3D 环图（从业人员模块饼图同款）+ 右侧图例 -->
            <section class="danger-staff-dialog__card">
                <div class="danger-staff-dialog__card-head">
                    <div class="danger-staff-dialog__card-title">年龄结构</div>
                    <i class="el-icon-info danger-staff-dialog__info" />
                </div>
                <div class="danger-staff-dialog__pie">
                    <div class="danger-staff-dialog__pie-wrap">
                        <Pie3DChart :data="agePie" :distance="120" unit="" />
                        <div class="danger-staff-dialog__pie-center">
                            <strong>{{ totalText }}</strong>
                            <span>合计</span>
                        </div>
                    </div>
                    <ul class="danger-staff-dialog__pie-legend">
                        <li v-for="item in agePie" :key="item.name">
                            <i class="danger-staff-dialog__dot" :style="{ backgroundColor: item.color }" />
                            <span class="danger-staff-dialog__legend-name">{{ item.name }}</span>
                            <em>{{ formatNumber(item.value) }}</em>
                            <span class="danger-staff-dialog__legend-percent">{{ item.percent }}%</span>
                        </li>
                    </ul>
                </div>
            </section>

            <!-- 从业人员籍贯：名称 + 渐变进度条 + 数值（危险运输车辆排行同款） -->
            <section class="danger-staff-dialog__card">
                <div class="danger-staff-dialog__card-head">
                    <div class="danger-staff-dialog__card-title">从业人员籍贯</div>
                    <i class="el-icon-info danger-staff-dialog__info" />
                </div>
                <ul class="danger-staff-dialog__rank">
                    <li
                        v-for="(item, index) in regionRanksWithWidth"
                        :key="item.name"
                        class="danger-staff-dialog__rank-row"
                    >
                        <span class="danger-staff-dialog__rank-name">{{ item.name }}</span>
                        <span class="danger-staff-dialog__rank-track">
                            <i :style="barGrowStyle(item.barWidth, index)" />
                        </span>
                        <strong class="danger-staff-dialog__rank-value">{{ item.value }}</strong>
                    </li>
                </ul>
            </section>

            <!-- 驾驶员安全码申诉处理率（月度）：立方柱（按区县分布同款，绿色系） -->
            <section class="danger-staff-dialog__card danger-staff-dialog__card--full">
                <div class="danger-staff-dialog__card-head">
                    <div class="danger-staff-dialog__card-title">驾驶员安全码申诉处理率(月度)</div>
                    <i class="el-icon-info danger-staff-dialog__info" />
                    <span class="danger-staff-dialog__tag">智慧运营</span>
                    <span class="danger-staff-dialog__tag">日更新</span>
                </div>
                <EnterpriseCylinderBar
                    class="danger-staff-dialog__chart"
                    :names="appealMonths"
                    :series="appealSeries"
                    :max="150"
                    :interval="50"
                    :show-legend="false"
                />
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
import { getDangerPractitionersDetail } from '@/api/screen/freight-danger'

// 年龄结构 mock（合计 9,860 人，与左侧从业人员模块总数同源，接口成功时覆盖）
const AGE_GROUPS = [
    { name: '25岁以下', value: 480, percent: '4.9', color: '#6FC2FF' },
    { name: '25-35岁', value: 3260, percent: '33.1', color: '#2D7CFF' },
    { name: '35-45岁', value: 3420, percent: '34.7', color: '#22C4A3' },
    { name: '45-55岁', value: 2180, percent: '22.1', color: '#8A5CF6' },
    { name: '55岁以上', value: 520, percent: '5.3', color: '#4DA3FF' }
]
// 年龄环图配色沿用现有 5 段
const AGE_COLORS = AGE_GROUPS.map(item => item.color)
const STAFF_TOTAL = 9860

// 从业人员籍贯 mock：进度条宽度按数值占比（接口成功时覆盖）
const REGION_RANKS = [
    { name: '浙江', value: 42.5 },
    { name: '江苏', value: 16.8 },
    { name: '安徽', value: 14.2 },
    { name: '河南', value: 11.6 },
    { name: '山东', value: 8.9 },
    { name: '其他', value: 6 }
]

// 驾驶员安全码申诉处理率（月度）mock：处理率百分比（接口成功时覆盖）
const appealMonths = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
const appealValues = [95, 96, 94, 97, 95, 96, 97, 96, 95, 96, 97, 96]

// 占比文本：1 位小数、整数去尾（4.9 → '4.9'、33.1 → '33.1'）
const toPercent = (value, total) => {
    const num = Number(value)
    if (!total || Number.isNaN(num)) return '0'
    return String(Number(((num / total) * 100).toFixed(1)))
}

// 从业人员点击弹窗：年龄结构环图、籍贯排行、申诉处理率月度柱图；
// mock 数据作为兜底，首次打开弹窗时拉取详情（main），成功后覆盖对应字段
export default {
    name: 'FreightDangerStaffDialog',
    components: { ScreenDialog, Pie3DChart, EnterpriseCylinderBar },
    mixins: [BarGrowInMixin],
    props: {
        visible: { type: Boolean, default: false }
    },
    data() {
        return {
            loadedSections: {},
            ageGroups: AGE_GROUPS,
            staffTotal: STAFF_TOTAL,
            regionRanks: REGION_RANKS,
            appealMonths,
            appealSeries: [{ name: '申诉处理率', data: appealValues, color: '#36C97E' }]
        }
    },
    computed: {
        totalText() {
            return this.staffTotal.toLocaleString('en-US')
        },
        agePie() {
            return this.ageGroups.map(item => ({
                name: item.name,
                value: item.value,
                rawValue: item.value,
                percent: item.percent,
                color: item.color
            }))
        },
        regionRanksWithWidth() {
            const max = Math.max(...this.regionRanks.map(item => item.value))
            return this.regionRanks.map(item => ({
                ...item,
                barWidth: Math.round((item.value / max) * 100)
            }))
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
        // 详情（main）：年龄结构环图、籍贯进度条、申诉处理率柱图（失败 / NO_DATA / 字段缺失保留 mock）
        async fetchDetail(section) {
            try {
                const data = pickData(await getDangerPractitionersDetail({ section }))
                if (!data) return
                const charts = data.charts || []
                // 年龄结构环图：percent 按 value/total 计算，颜色沿用现有 5 段
                const ageChart = this.findChart(charts, '年龄结构', 'pie')
                const ageData = ageChart && Array.isArray(ageChart.data) ? ageChart.data : null
                if (ageData && ageData.length) {
                    const total = ageData.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
                    this.ageGroups = ageData.map((item, index) => ({
                        name: item.name,
                        value: Number(item.value) || 0,
                        percent: toPercent(item.value, total),
                        color: AGE_COLORS[index % AGE_COLORS.length]
                    }))
                    this.staffTotal = this.ageGroups.reduce((sum, item) => sum + item.value, 0)
                }
                // 从业人员籍贯进度条
                const regionChart = this.findChart(charts, '籍贯', 'hbar')
                const regionData = regionChart && regionChart.series && regionChart.series[0] && regionChart.series[0].data
                if (regionChart && Array.isArray(regionChart.x) && regionChart.x.length && Array.isArray(regionData)) {
                    this.regionRanks = regionChart.x.map((name, index) => ({
                        name,
                        value: regionData[index] == null ? 0 : regionData[index]
                    }))
                }
                // 驾驶员安全码申诉处理率（月度）柱图：接口传了 color 就用接口色
                const appealChart = this.findChart(charts, '申诉处理率', 'bar')
                const appealData = appealChart && appealChart.series && appealChart.series[0] && appealChart.series[0].data
                if (appealChart && Array.isArray(appealChart.x) && appealChart.x.length && Array.isArray(appealData)) {
                    this.appealMonths = appealChart.x
                    this.appealSeries = [{
                        name: appealChart.series[0].name || '申诉处理率',
                        data: appealData,
                        color: appealChart.color || appealChart.series[0].color || '#36C97E'
                    }]
                }
            } catch (e) {
                // 接口失败静默：保留 mock 兜底
            }
        },
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './dangerStaffDialog.scss';
</style>
