<template>
    <ScreenDialog :visible="visible" title="从业人员" :width="1100" @update:visible="$emit('update:visible', $event)">
        <div class="danger-staff-dialog">
            <!-- 年龄结构：3D 环图（从业人员模块饼图同款）+ 右侧图例 -->
            <section class="danger-staff-dialog__card">
                <div class="danger-staff-dialog__card-head">
                    <div class="danger-staff-dialog__card-title">{{ ageTitle }}</div>
                    <i class="el-icon-info danger-staff-dialog__info" />
                </div>
                <div v-if="agePie.length" class="danger-staff-dialog__pie">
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
                    <div class="danger-staff-dialog__card-title">{{ regionTitle }}</div>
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
                    <div class="danger-staff-dialog__card-title">{{ appealTitle }}</div>
                    <i class="el-icon-info danger-staff-dialog__info" />
                    <span v-for="tag in appealTags" :key="tag" class="danger-staff-dialog__tag">{{ tag }}</span>
                </div>
                <div class="danger-staff-dialog__chart">
                    <EnterpriseCylinderBar
                        :names="appealMonths"
                        :series="appealSeries"
                        :max="150"
                        :interval="50"
                        :show-legend="false"
                    />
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
import { getDangerPractitionersDetail } from '@/api/screen/freight-danger'

// 年龄环图配色沿用现有 5 段（接口成功才渲染，空态保护）
const AGE_COLORS = ['#6FC2FF', '#2D7CFF', '#22C4A3', '#8A5CF6', '#4DA3FF']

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
// 标题 / tags 均取接口；年龄环图与籍贯排行去 mock 初值（接口成功才渲染），
// 申诉处理率柱图保留 mock 兜底，首次打开弹窗时拉取详情（main）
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
            // 卡片标题 / tags 取接口（失败留空）
            ageTitle: '',
            regionTitle: '',
            appealTitle: '',
            appealTags: [],
            // 年龄环图 / 籍贯排行：接口成功才渲染（空态保护）
            ageGroups: [],
            regionRanks: [],
            appealMonths,
            appealSeries: [{ name: '申诉处理率', data: appealValues, color: '#36C97E' }]
        }
    },
    computed: {
        staffTotal() {
            return this.ageGroups.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
        },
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
            if (!this.regionRanks.length) return []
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
        // 详情（main）：标题/tags 均取接口；年龄环图与籍贯排行接口成功才渲染，
        // 申诉处理率柱图保留 mock 兜底（失败 / NO_DATA / 字段缺失保留 mock）
        async fetchDetail(section) {
            try {
                const data = pickData(await getDangerPractitionersDetail({ section }))
                if (!data) return
                const charts = data.charts || []
                // 年龄结构环图：percent 按 value/total 计算，颜色沿用现有 5 段
                const ageChart = this.findChart(charts, '年龄结构', 'pie')
                const ageData = ageChart && Array.isArray(ageChart.data) ? ageChart.data : null
                if (ageData && ageData.length) {
                    this.ageTitle = ageChart.title || ''
                    const total = ageData.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
                    this.ageGroups = ageData.map((item, index) => ({
                        name: item.name,
                        value: Number(item.value) || 0,
                        percent: toPercent(item.value, total),
                        color: AGE_COLORS[index % AGE_COLORS.length]
                    }))
                }
                // 从业人员籍贯进度条
                const regionChart = this.findChart(charts, '籍贯', 'hbar')
                const regionData = regionChart && regionChart.series && regionChart.series[0] && regionChart.series[0].data
                if (regionChart && Array.isArray(regionChart.x) && regionChart.x.length && Array.isArray(regionData)) {
                    this.regionTitle = regionChart.title || ''
                    this.regionRanks = regionChart.x.map((name, index) => ({
                        name,
                        value: regionData[index] == null ? 0 : regionData[index]
                    }))
                }
                // 驾驶员安全码申诉处理率（月度）柱图：标题/tags 取接口，接口传了 color 就用接口色
                const appealChart = this.findChart(charts, '申诉处理率', 'bar')
                const appealData = appealChart && appealChart.series && appealChart.series[0] && appealChart.series[0].data
                if (appealChart && Array.isArray(appealChart.x) && appealChart.x.length && Array.isArray(appealData)) {
                    this.appealTitle = appealChart.title || ''
                    this.appealTags = Array.isArray(appealChart.tags) ? appealChart.tags : []
                    this.appealMonths = appealChart.x
                    this.appealSeries = [{
                        name: appealChart.series[0].name || '申诉处理率',
                        data: appealData,
                        color: appealChart.color || appealChart.series[0].color || '#36C97E'
                    }]
                }
            } catch (e) {
                // 接口失败静默：年龄/籍贯留空，申诉柱图保留 mock 兜底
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
