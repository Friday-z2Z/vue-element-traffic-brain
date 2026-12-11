<template>
    <div class="network-right">
        <!-- 运行状态：2 统计卡 + 近5年运输趟次折线（点击模块打开运单数据分析弹窗） -->
        <ScreenPanel
            class="is-drillable"
            title="运单数据分析"
            fill
            @click.native="openDrill('waybill')"
        >
            <div class="network-right__cards">
                <div class="network-right__card">
                    <span class="network-right__card-icon"><img :src="networkWaybillIcon" alt=""></span>
                    <div class="network-right__card-info">
                        <span class="network-right__card-label">累计运单总数</span>
                        <div class="network-right__card-value">
                            {{ waybillTotal }}<em>万单</em>
                        </div>
                    </div>
                </div>
                <div class="network-right__card">
                    <span class="network-right__card-icon is-sky"><img :src="networkMoneyIcon" alt=""></span>
                    <div class="network-right__card-info">
                        <span class="network-right__card-label">本月资金流水单</span>
                        <div class="network-right__card-value is-sky">
                            {{ waybillFund }}<em>万单</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="network-right__chart-head">
                <span class="network-right__chart-unit">{{ tripUnit }}</span>
            </div>
            <div ref="tripChart" class="network-right__chart" />
        </ScreenPanel>

        <!-- 流量流向：2 统计卡 + 流向占比 3D 环图（点击模块打开运力分析弹窗） -->
        <ScreenPanel
            class="is-drillable"
            title="运力分析"
            fill
            @click.native="openDrill('capacity')"
        >
            <div class="network-right__cards">
                <div class="network-right__card">
                    <span class="network-right__card-icon"><img :src="trafficCarsIcon" alt=""></span>
                    <div class="network-right__card-info">
                        <span class="network-right__card-label">本月货运量</span>
                        <div class="network-right__card-value">
                            {{ cargoVolumeTotal }}<em>万吨</em>
                        </div>
                    </div>
                </div>
                <div class="network-right__card">
                    <span class="network-right__card-icon is-sky"><img :src="networkTurnoverIcon" alt=""></span>
                    <div class="network-right__card-info">
                        <span class="network-right__card-label">本月周转量</span>
                        <div class="network-right__card-value is-sky">
                            {{ cargoTurnoverTotal }}<em>百万吨公里</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="network-right__chart-head">
                <span class="network-right__chart-unit">单位：万吨 / 百万吨公里</span>
            </div>
            <EnterpriseCylinderBar
                class="network-right__chart"
                :names="months"
                :series="freightSeries"
                :line="turnoverLine"
                :max="chartAxis.max"
                :interval="chartAxis.interval"
                :line-axis="lineAxis"
            />
        </ScreenPanel>

        <!-- 检测预警：2 统计卡 + 异常信息类型分布（点击模块打开异常指标监测弹窗） -->
        <ScreenPanel
            class="is-drillable"
            title="检测预警"
            fill
            @click.native="openDrill('warning')"
        >
            <div class="network-right__cards">
                <div class="network-right__card is-danger">
                    <div class="network-right__card-head">
                        <span class="network-right__card-icon"><img :src="networkDangerIcon" alt=""></span>
                        <span class="network-right__card-label">本月异常信息</span>
                    </div>
                    <div class="network-right__card-value">
                        {{ warningTotalText }}<em>条</em>
                    </div>
                </div>
                <div class="network-right__card is-warning">
                    <div class="network-right__card-head">
                        <span class="network-right__card-icon"><img :src="networkTipIcon" alt=""></span>
                        <span class="network-right__card-label">涉及异常类型</span>
                    </div>
                    <div class="network-right__card-value">
                        {{ warningTypeCount }}<em>类</em>
                    </div>
                </div>
            </div>
            <div class="network-right__chart-head">———   异常信息类型分布  ———</div>
            <ul class="network-right__con-list">
                <li
                    v-for="(item, index) in warningRows"
                    :key="item.label"
                    class="network-right__con-row"
                >
                    <span class="network-right__con-icon"><img :src="item.icon" alt=""></span>
                    <div class="network-right__con-body">
                        <span class="network-right__con-name">{{ item.label }}</span>
                        <span class="network-right__con-track">
                            <span
                                class="network-right__con-fill"
                                :style="{ width: `${item.percent}%`, background: item.gradient, transitionDelay: `${index * 0.08}s` }"
                            />
                            <span
                                class="network-right__con-knob"
                                :style="{ left: `${item.percent}%`, borderColor: item.color, transitionDelay: `${index * 0.08}s` }"
                            />
                        </span>
                    </div>
                    <strong class="network-right__con-value" :style="{ color: item.color }">
                        {{ item.value }}<em>条</em>
                    </strong>
                </li>
            </ul>
        </ScreenPanel>

        <!-- 模块明细弹窗：运单 / 运力 / 异常指标监测 -->
        <NetworkDrill
            :visible.sync="drillVisible"
            :topic="drillTopic"
            :section="drillSection"
            :tab-sections="drillTabSections"
        />
    </div>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import NetworkDrill from './NetworkDrill'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import {
    getNetworkCapacity,
    getNetworkCapacityDetail,
    getNetworkWaybills,
    getNetworkWaybillsDetail,
    getNetworkWarnings,
    getNetworkWarningsDetail
} from '@/api/screen/network'
import { pickData, toNum } from '../../../utils'
import frame1 from '@/assets/page-two/frame-net1.png'
import frame2 from '@/assets/page-two/frame-net2.png'
import frame3 from '@/assets/page-two/frame-net3.png'
import frame4 from '@/assets/page-two/frame-net4.png'
import trafficCarsIcon from '@/assets/page-two/traffic-cars.png'
import networkWaybillIcon from '@/assets/page-two/network-waybill.png'
import networkMoneyIcon from '@/assets/page-two/network-money.png'
import networkTurnoverIcon from '@/assets/page-two/network-turnover.png'
import networkDangerIcon from '@/assets/page-two/network-danger.png'
import networkTipIcon from '@/assets/page-two/network-tip.png'

// 接口失败兜底 mock：近5年各运输方式运输趟次（万趟）
const trendYears = ['2020', '2021', '2022', '2023', '2024']
const tripSeries = [
    { name: '公路', color: '#2D87FF', data: [18.6, 16.2, 17.5, 24.8, 18.1] },
    { name: '水路', color: '#3ED0C0', data: [9.4, 8.6, 9.1, 12.3, 9.8] },
    { name: '铁路', color: '#FFAF63', data: [4.6, 4.1, 4.4, 5.9, 4.8] },
    { name: '航空', color: '#8A5CF6', data: [1.8, 1.5, 1.6, 2.3, 1.9] }
]
// 接口系列未带颜色时的折线配色
const TREND_COLORS = ['#2D87FF', '#3ED0C0', '#FFAF63', '#8A5CF6']

// 数值轴：按最大值取 1/2/5 × 10^n 的步长，避免出现 34.5 这类刻度
function createValueAxis(values) {
    const maxValue = Math.max(...values, 1)
    const raw = maxValue / 5
    const pow = Math.pow(10, Math.floor(Math.log10(raw)))
    const base = raw / pow
    const step = (base <= 1 ? 1 : base <= 2 ? 2 : base <= 5 ? 5 : 10) * pow
    return { max: Math.ceil(maxValue / step) * step, interval: step }
}

// 接口失败兜底 mock：1-12 月运力（货运量万吨 → 柱，周转量百万吨公里 → 折线）
const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
const cargoVolume = [1.52, 1.41, 1.68, 1.72, 1.79, 1.83, 1.86, 1.9, 1.88, 1.92, 1.85, 1.78]
const cargoTurnover = [1.02, 0.96, 1.12, 1.16, 1.21, 1.24, 1.28, 1.31, 1.29, 1.33, 1.26, 1.18]
const freightSeries = [{ name: '货运量', data: cargoVolume, color: '#2D87FF', topColor: '#5A9DFF' }]
const turnoverLine = { name: '周转量', color: '#FFAF63', data: cargoTurnover }

// 接口失败兜底 mock：四类异常信息条数，进度条按最大值归一化
const CONSISTENCY_ROWS = [
    {
        label: '资质异常',
        value: 416,
        color: '#E8506A',
        gradient: 'linear-gradient(90deg, #e8506a 0%, #f195ad 100%)',
        icon: frame1
    },
    {
        label: '轨迹异常',
        value: 316,
        color: '#F0922C',
        gradient: 'linear-gradient(90deg, #f0922c 0%, #f8bd6e 100%)',
        icon: frame2
    },
    {
        label: '运单异常',
        value: 234,
        color: '#EA6FB0',
        gradient: 'linear-gradient(90deg, #ea6fb0 0%, #f5a7cf 100%)',
        icon: frame3
    },
    {
        label: '资金异常',
        value: 165,
        color: '#EAB53C',
        gradient: 'linear-gradient(90deg, #eab53c 0%, #f3d078 100%)',
        icon: frame4
    }
]

// 网络运输专题·右侧：运单数据分析 / 运力分析 / 检测预警 三个模块；
// 三个模块均接 OpenAPI 卡片接口（overview 供统计卡与图表，detail 供下探弹窗），
// 柱线复合图复用 EnterpriseCylinderBar（货运量柱 + 周转量折线，接口量级差大 → 折线走右轴）
export default {
    name: 'FreightNetworkRight',
    components: { ScreenPanel, EnterpriseCylinderBar, NetworkDrill },
    mixins: [EChartMixin],
    data() {
        return {
            trafficCarsIcon,
            networkWaybillIcon,
            networkMoneyIcon,
            networkTurnoverIcon,
            networkDangerIcon,
            networkTipIcon,
            // 模块明细弹窗：当前打开的模块 key + 接口明细数据
            drillVisible: false,
            drillTopic: '',
            drillSection: null,
            drillTabSections: {},
            // 接口批次版本：首次请求不带，之后沿用响应 meta.dataVersion 保证同屏同批次
            dataVersion: '',
            waybillTotal: 29.2,
            waybillFund: 5,
            trendYears,
            tripSeries,
            tripKind: 'line',
            months,
            freightSeries,
            turnoverLine,
            cargoVolumeTotal: 1.86,
            cargoTurnoverTotal: 1.28,
            consistencyRows: CONSISTENCY_ROWS,
            warningTotal: 1131,
            warningTypeCount: 4,
            warningTypes: [],
            warningValues: []
        }
    },
    computed: {
        // 异常类型进度条：条数取接口（缺失用 mock），以最大值归一化为 100%
        warningRows() {
            const rows = this.warningTypes.length
                ? this.warningTypes.map((label, index) => ({
                    ...this.consistencyRows[index % this.consistencyRows.length],
                    label,
                    value: toNum(this.warningValues[index])
                }))
                : this.consistencyRows
            const max = Math.max(...rows.map(item => item.value), 1)
            return rows.map(item => ({ ...item, percent: (item.value / max) * 100 }))
        },
        // 折线单位：取接口系列名括号内的单位（如「运单数(万单)」），缺失沿用 mock 的万趟
        tripUnit() {
            const match = this.tripSeries.map(item => item.name).join('').match(/\((万单|万趟|万吨)\)/)
            return `单位：${match ? match[1] : '万趟'}`
        },
        // 柱状轴：按货运量自适应
        chartAxis() {
            const values = []
            this.freightSeries.forEach(item => values.push(...(item.data || [])))
            return createValueAxis(values)
        },
        // 折线轴：接口 mix 图货运量与周转量量级相差约 3 倍，折线单独走右轴
        lineAxis() {
            const values = (this.turnoverLine && this.turnoverLine.data) || []
            return values.length ? createValueAxis(values) : null
        },
        // 告警条数千分位展示
        warningTotalText() {
            return toNum(this.warningTotal).toLocaleString('en-US')
        }
    },
    mounted() {
        this.$nextTick(() => {
            this.initChartScheduled(this.$refs.tripChart, () => this.renderTripChart())
        })
        this.loadWaybills()
        this.loadCapacity()
        this.loadWarnings()
    },
    methods: {
        // 点击模块面板：打开对应明细弹窗并拉取接口明细
        openDrill(topic) {
            this.drillTopic = topic
            this.drillSection = null
            this.drillTabSections = {}
            this.drillVisible = true
            this.loadDrill(topic)
        },
        // 公共查询参数：同批次 dataVersion
        apiParams(extra) {
            const params = { ...extra }
            if (this.dataVersion) params.dataVersion = this.dataVersion
            return params
        },
        // 记录响应批次版本，后续请求沿用
        syncDataVersion(res) {
            if (res && res.meta && res.meta.dataVersion) this.dataVersion = res.meta.dataVersion
        },
        // Card.metrics 按标签取数值：接口未下发返回 null（保持 mock 兜底）
        cardMetric(card, label) {
            const hit = ((card && card.metrics) || []).find(item => item.label === label)
            return hit ? toNum(hit.value) : null
        },
        // 运单数据分析总览：两张统计卡 + 运单数量趋势折线
        async loadWaybills() {
            try {
                const res = await getNetworkWaybills(this.apiParams())
                this.syncDataVersion(res)
                const data = pickData(res)
                if (data) this.applyWaybills(data)
            } catch (err) {
                // 请求失败保持 mock 兜底，不阻塞面板渲染
                console.warn('[物畅其流] 网络货运运单总览接口请求失败', err)
            }
        },
        applyWaybills(card) {
            const total = this.cardMetric(card, '累计运单数')
            if (total !== null) this.waybillTotal = total
            const fund = this.cardMetric(card, '本月资金流水单')
            if (fund !== null) this.waybillFund = fund
            const chart = (card && card.chart) || {}
            const axisData = Array.isArray(chart.x) ? chart.x : []
            const series = Array.isArray(chart.series) ? chart.series : []
            if (!axisData.length || !series.length) return
            this.trendYears = axisData
            this.tripKind = chart.kind === 'bar' ? 'bar' : 'line'
            this.tripSeries = series.map((item, index) => ({
                name: item.name,
                color: item.color || TREND_COLORS[index % TREND_COLORS.length],
                data: (item.data || []).map(value => toNum(value))
            }))
            this.renderTripChart()
        },
        // 运力分析总览：两张统计卡 + 货运量柱/周转量折线
        async loadCapacity() {
            try {
                const res = await getNetworkCapacity(this.apiParams())
                this.syncDataVersion(res)
                const data = pickData(res)
                if (data) this.applyCapacity(data)
            } catch (err) {
                console.warn('[物畅其流] 网络货运运力总览接口请求失败', err)
            }
        },
        applyCapacity(card) {
            const volume = this.cardMetric(card, '本月货运量')
            if (volume !== null) this.cargoVolumeTotal = volume
            const turnover = this.cardMetric(card, '本月周转量')
            if (turnover !== null) this.cargoTurnoverTotal = turnover
            const chart = (card && card.chart) || {}
            const axisData = Array.isArray(chart.x) ? chart.x : []
            const series = Array.isArray(chart.series) ? chart.series : []
            if (!axisData.length || series.length < 2) return
            const bar = series.find(item => item.type !== 'line') || series[0]
            const line = series.find(item => item.type === 'line') || series[1]
            this.months = axisData
            this.freightSeries = [{
                name: bar.name,
                color: bar.color || '#2C87FF',
                data: (bar.data || []).map(value => toNum(value))
            }]
            this.turnoverLine = {
                name: line.name,
                color: line.color || '#FFAF63',
                data: (line.data || []).map(value => toNum(value))
            }
        },
        // 检测预警总览：两张告警卡 + 异常类型进度条
        async loadWarnings() {
            try {
                const res = await getNetworkWarnings(this.apiParams())
                this.syncDataVersion(res)
                const data = pickData(res)
                if (data) this.applyWarnings(data)
            } catch (err) {
                console.warn('[物畅其流] 网络货运监测预警总览接口请求失败', err)
            }
        },
        applyWarnings(card) {
            const total = this.cardMetric(card, '本月异常信息')
            if (total !== null) this.warningTotal = total
            const types = this.cardMetric(card, '涉及异常类型')
            if (types !== null) this.warningTypeCount = types
            const chart = (card && card.chart) || {}
            const labels = Array.isArray(chart.x) ? chart.x : []
            const values = (chart.series && chart.series[0] && chart.series[0].data) || []
            if (!labels.length) return
            this.warningTypes = labels
            this.warningValues = values.map(value => toNum(value))
        },
        // 明细弹窗：先取 main 页签结构，再并行拉取各页签（s1/s2）明细
        async loadDrill(topic) {
            const fetcher = {
                waybill: getNetworkWaybillsDetail,
                capacity: getNetworkCapacityDetail,
                warning: getNetworkWarningsDetail
            }[topic]
            if (!fetcher) return
            try {
                const params = this.apiParams()
                const section = pickData(await fetcher(params))
                if (!section) return
                const tabSections = {}
                await Promise.all((section.tabs || []).map(async tab => {
                    const tabSection = pickData(await fetcher({ ...params, section: tab.section }))
                    if (tabSection) tabSections[tab.section] = tabSection
                }))
                // 弹窗已切到其他模块时丢弃旧响应
                if (this.drillTopic !== topic) return
                this.drillSection = section
                this.drillTabSections = tabSections
            } catch (err) {
                // 请求失败回落到内置原型明细数据
                console.warn('[物畅其流] 网络货运明细接口请求失败', err)
            }
        },
        // 运单数量趋势：按接口 x + series 渲染（接口为单折线，mock 兜底为四方式折线）
        renderTripChart() {
            if (!this.chart) return
            const isBar = this.tripKind === 'bar'
            this.chart.setOption({
                legend: {
                    right: 0,
                    top: 0,
                    itemWidth: 14,
                    itemHeight: 8,
                    itemGap: 10,
                    textStyle: { fontSize: 11 },
                    data: this.tripSeries.map(item => item.name)
                },
                grid: grid({ left: 8, right: 8, top: 26, bottom: 0 }),
                tooltip: tooltip({ trigger: 'axis' }),
                xAxis: categoryAxis(this.trendYears, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10 }
                }),
                yAxis: valueAxis({
                    axisLabel: { color: '#4a5b7d', fontSize: 10 }
                }),
                series: this.tripSeries.map(item => (isBar ? {
                    name: item.name,
                    type: 'bar',
                    barMaxWidth: 16,
                    data: item.data,
                    itemStyle: { color: item.color, borderRadius: [3, 3, 0, 0] }
                } : {
                    name: item.name,
                    type: 'line',
                    data: item.data,
                    smooth: true,
                    symbol: 'emptyCircle',
                    symbolSize: 5,
                    lineStyle: { width: 2, color: item.color },
                    itemStyle: { color: item.color },
                    // 折线下方同色淡填充
                    areaStyle: { opacity: 0.12 }
                }))
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './networkRight.scss';
</style>
