<template>
    <div class="ship-right">
        <!-- 码头与船舶：2 统计卡 + 3D 环图（点击模块打开码头与船籍弹窗） -->
        <ScreenPanel
            class="is-drillable"
            title="码头与船舶"
            fill
            @click.native="openDrill('berth')"
        >
            <div class="ship-right__cards">
                <div class="ship-right__card">
                    <span class="ship-right__card-icon"><img :src="shipDockIcon" alt=""></span>
                    <div class="ship-right__card-info">
                        <span class="ship-right__card-label">货运码头</span>
                        <div class="ship-right__card-value">
                            {{ formatNumber(dockTotal) }}<em>座</em>
                        </div>
                    </div>
                </div>
                <div class="ship-right__card">
                    <span class="ship-right__card-icon is-sky"><img :src="shipFreightIcon" alt=""></span>
                    <div class="ship-right__card-info">
                        <span class="ship-right__card-label">宁波籍船舶</span>
                        <div class="ship-right__card-value is-sky">
                            {{ formatNumber(localShipTotal) }}<em>艘</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="ship-right__pie">
                <div class="ship-right__pie-wrap">
                    <Pie3DChart :data="flowPie" :distance="120" unit="" />
                    <div class="ship-right__pie-center">
                        <strong>{{ formatNumber(flowPieTotal) }}</strong>
                        <span>合计</span>
                    </div>
                </div>
                <ul class="ship-right__pie-legend">
                    <li v-for="item in flowPie" :key="item.name">
                        <i class="ship-right__dot" :style="{ backgroundColor: item.color }" />
                        <span class="ship-right__legend-name">{{ item.name }}</span>
                        <span class="ship-right__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </ScreenPanel>

        <!-- 运力趋势：2 统计卡 + 折线图（点击模块打开水路运力趋势弹窗） -->
        <ScreenPanel
            class="is-drillable"
            title="运力趋势"
            fill
            @click.native="openDrill('capacity')"
        >
            <div class="ship-right__cards">
                <div class="ship-right__card">
                    <span class="ship-right__card-icon"><img :src="shipFreightIcon" alt=""></span>
                    <div class="ship-right__card-info">
                        <span class="ship-right__card-label">本月水路货运量</span>
                        <div class="ship-right__card-value">
                            {{ formatNumber(cargoVolumeTotal) }}<em>万吨</em>
                        </div>
                    </div>
                </div>
                <div class="ship-right__card">
                    <span class="ship-right__card-icon is-sky"><img :src="shipFreightIcon" alt=""></span>
                    <div class="ship-right__card-info">
                        <span class="ship-right__card-label">本月航次</span>
                        <div class="ship-right__card-value is-sky">
                            {{ formatNumber(tripTotal) }}<em>次</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="ship-right__chart-head">
                <span class="ship-right__chart-unit">{{ capacityUnit }}</span>
            </div>
            <div ref="volumeChart" class="ship-right__chart" />
        </ScreenPanel>

        <!-- 检测预警：2 统计卡 + 预警类型占比环图（点击模块打开船舶监测预警弹窗） -->
        <ScreenPanel
            class="is-drillable"
            title="检测预警"
            fill
            @click.native="openDrill('warning')"
        >
            <div class="ship-right__cards">
                <div class="ship-right__card">
                    <span class="ship-right__card-icon ship-right__card-icon--img"><img :src="shipOutsideIcon" alt=""></span>
                    <div class="ship-right__card-info">
                        <span class="ship-right__card-label">今日预警</span>
                        <div class="ship-right__card-value">
                            {{ formatNumber(warningTotal) }}<em>条</em>
                        </div>
                    </div>
                </div>
                <div class="ship-right__card">
                    <span class="ship-right__card-icon is-sky"><img :src="shipInsideIcon" alt=""></span>
                    <div class="ship-right__card-info">
                        <span class="ship-right__card-label">长期锚泊待泊</span>
                        <div class="ship-right__card-value">
                            {{ formatNumber(warningMooring) }}<em>艘</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="ship-right__pie">
                <div class="ship-right__pie-wrap">
                    <Pie3DChart :data="warningPie" :distance="120" unit="" />
                    <div class="ship-right__pie-center">
                        <strong>{{ formatNumber(warningPieTotal) }}</strong>
                        <span>合计</span>
                    </div>
                </div>
                <ul class="ship-right__pie-legend is-dense">
                    <li v-for="item in warningPie" :key="item.name">
                        <i class="ship-right__dot" :style="{ backgroundColor: item.color }" />
                        <span class="ship-right__legend-name">{{ item.name }}</span>
                        <span class="ship-right__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </ScreenPanel>

        <!-- 模块明细弹窗：码头与船籍 / 运力趋势 / 监测预警 -->
        <NetworkDrill
            :visible.sync="drillVisible"
            :topic="drillTopic"
            :source="shipDrillData"
            source-key="ship"
            :section="drillSection"
            :tab-sections="drillTabSections"
        />
    </div>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import NetworkDrill from './NetworkDrill'
import shipDrillData from './NetworkDrill/shipDrillData.json'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import {
    getShipCapacity,
    getShipCapacityDetail,
    getShipTerminals,
    getShipTerminalsDetail,
    getShipWarnings,
    getShipWarningsDetail
} from '@/api/screen/ship'
import { pickData, toNum } from '../../../utils'
import shipDockIcon from '@/assets/page-two/ship-dock.png'
import shipFreightIcon from '@/assets/page-two/ship-freight.png'
import shipOutsideIcon from '@/assets/page-two/ship-outside.png'
import shipInsideIcon from '@/assets/page-two/ship-inside.png'

const PIE_COLORS = ['#2B6CF6', '#46A8F5', '#16C1A3', '#8A5CF6', '#18B96D', '#F5A623', '#F7C33F', '#F2647E', '#8FA8C8', '#4DC9E6']
const LINE_COLORS = ['#2D87FF', '#3ED0C0']

// 名称 + 数值 → 环图数据：占比按合计计算，配色按顺序循环
function createPieGroups(names, values) {
    const numbers = values.map(value => toNum(value))
    const total = numbers.reduce((sum, value) => sum + value, 0) || 1
    return names.map((name, index) => ({
        name,
        value: numbers[index],
        percent: ((numbers[index] / total) * 100).toFixed(1),
        color: PIE_COLORS[index % PIE_COLORS.length]
    }))
}

// 数值轴：按最大值取 1/2/5 × 10^n 的步长，避免出现 34.5 这类刻度
function createValueAxis(values) {
    const maxValue = Math.max(...values, 1)
    const raw = maxValue / 5
    const pow = Math.pow(10, Math.floor(Math.log10(raw)))
    const base = raw / pow
    const step = (base <= 1 ? 1 : base <= 2 ? 2 : base <= 5 ? 5 : 10) * pow
    return { max: Math.ceil(maxValue / step) * step, interval: step }
}

// 接口失败兜底 mock：1-12 月货运量（万吨）+ 周转量（亿吨公里）
const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
const cargoVolumes = [552, 580, 642, 634, 648, 609, 607, 589, 555, 547, 555, 589]
const cargoTurnovers = [89, 94, 93, 99, 100, 98, 92, 88, 84, 84, 82, 88]
const capacitySeries = [
    { name: '货运量(万吨)', data: cargoVolumes, color: LINE_COLORS[0] },
    { name: '周转量(亿吨公里)', data: cargoTurnovers, color: LINE_COLORS[1] }
]

// 接口失败兜底 mock：宁波籍 / 外籍（在甬营运）船舶数
const flowPie = createPieGroups(['宁波籍', '外籍(在甬营运)'], [342, 170])

// 接口失败兜底 mock：船舶预警类型构成条数
const warningPie = createPieGroups(
    ['证书到期', '长期锚泊待泊', '报告异常', '脱审脱检', '超航区营运'],
    [46, 28, 22, 12, 9]
)

// 船舶运输专题·右侧：码头与船舶 / 运力趋势 / 检测预警 三个模块；
// 三个模块均接 OpenAPI 卡片接口（overview 供面板统计卡与图表，detail 供下探弹窗），
// 接口失败或字段缺失时回落到本地 mock
export default {
    name: 'FreightDangerRight',
    components: { ScreenPanel, Pie3DChart, NetworkDrill },
    mixins: [EChartMixin],
    data() {
        return {
            // 模块明细弹窗：当前打开的模块 key + 接口明细数据
            drillVisible: false,
            drillTopic: '',
            drillSection: null,
            drillTabSections: {},
            // 接口批次版本：首次请求不带，之后沿用响应 meta.dataVersion 保证同屏同批次
            dataVersion: '',
            shipDrillData,
            shipDockIcon,
            shipFreightIcon,
            shipOutsideIcon,
            shipInsideIcon,
            dockTotal: 116,
            localShipTotal: 342,
            flowPie,
            months,
            capacitySeries,
            cargoVolumeTotal: 589,
            tripTotal: 3208,
            warningTotal: 34,
            warningMooring: 6,
            warningPie
        }
    },
    computed: {
        // 环图中心合计：随接口船籍数据变化
        flowPieTotal() {
            return this.flowPie.reduce((sum, item) => sum + toNum(item.value), 0)
        },
        // 环图中心合计：随接口预警类型数据变化
        warningPieTotal() {
            return this.warningPie.reduce((sum, item) => sum + toNum(item.value), 0)
        },
        // 折线单位：取接口系列名括号内的单位（如「货运量(万吨)」）
        capacityUnit() {
            const units = this.capacitySeries
                .map(item => {
                    const match = String(item.name).match(/\(([^)]+)\)/)
                    return match ? match[1] : ''
                })
                .filter(Boolean)
            return units.length ? `单位：${units.join(' / ')}` : '单位：万吨 / 亿吨公里'
        },
        // 双轴：两条线量级相差约 6 倍，各自按数据自适应
        capacityAxes() {
            return this.capacitySeries.map(item => createValueAxis(item.data || []))
        }
    },
    mounted() {
        this.$nextTick(() => {
            this.initChartScheduled(this.$refs.volumeChart, () => this.renderVolumeChart())
        })
        this.loadTerminals()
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
        // Card.chart.data → 环图分组：接口未下发返回 null（保持 mock 兜底）
        cardGroups(card) {
            const rows = card && card.chart && Array.isArray(card.chart.data) ? card.chart.data : []
            if (!rows.length) return null
            return createPieGroups(rows.map(item => item.name), rows.map(item => item.value))
        },
        // 码头与船籍总览：两张统计卡 + 船籍占比环图
        async loadTerminals() {
            try {
                const res = await getShipTerminals(this.apiParams())
                this.syncDataVersion(res)
                const data = pickData(res)
                if (data) this.applyTerminals(data)
            } catch (err) {
                // 请求失败保持 mock 兜底，不阻塞面板渲染
                console.warn('[货运船舶] 码头与船籍总览接口请求失败', err)
            }
        },
        applyTerminals(card) {
            const docks = this.cardMetric(card, '货运码头')
            if (docks !== null) this.dockTotal = docks
            const local = this.cardMetric(card, '宁波籍船舶')
            if (local !== null) this.localShipTotal = local
            const groups = this.cardGroups(card)
            if (groups) this.flowPie = groups
        },
        // 运力趋势总览：两张统计卡 + 货运量/周转量双折线
        async loadCapacity() {
            try {
                const res = await getShipCapacity(this.apiParams())
                this.syncDataVersion(res)
                const data = pickData(res)
                if (data) this.applyCapacity(data)
            } catch (err) {
                console.warn('[货运船舶] 运力趋势总览接口请求失败', err)
            }
        },
        applyCapacity(card) {
            const volume = this.cardMetric(card, '本月水路货运量')
            if (volume !== null) this.cargoVolumeTotal = volume
            const trips = this.cardMetric(card, '本月航次')
            if (trips !== null) this.tripTotal = trips
            const chart = (card && card.chart) || {}
            const axisData = Array.isArray(chart.x) ? chart.x : []
            const series = Array.isArray(chart.series) ? chart.series : []
            if (!axisData.length || series.length < 2) return
            this.months = axisData
            this.capacitySeries = series.map((item, index) => ({
                name: item.name,
                data: (item.data || []).map(value => toNum(value)),
                color: item.color || LINE_COLORS[index % LINE_COLORS.length]
            }))
            this.renderVolumeChart()
        },
        // 监测预警总览：两张统计卡 + 预警类型构成环图
        async loadWarnings() {
            try {
                const res = await getShipWarnings(this.apiParams())
                this.syncDataVersion(res)
                const data = pickData(res)
                if (data) this.applyWarnings(data)
            } catch (err) {
                console.warn('[货运船舶] 监测预警总览接口请求失败', err)
            }
        },
        applyWarnings(card) {
            const total = this.cardMetric(card, '今日预警')
            if (total !== null) this.warningTotal = total
            const mooring = this.cardMetric(card, '长期锚泊待泊')
            if (mooring !== null) this.warningMooring = mooring
            const groups = this.cardGroups(card)
            if (groups) this.warningPie = groups
        },
        // 明细弹窗：先取 main 页签结构，再并行拉取各页签（s1/s2/s3）明细
        async loadDrill(topic) {
            const fetcher = {
                berth: getShipTerminalsDetail,
                capacity: getShipCapacityDetail,
                warning: getShipWarningsDetail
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
                console.warn('[货运船舶] 船运明细接口请求失败', err)
            }
        },
        // 运力趋势双折线：按接口系列逐条渲染，每条线独立数值轴（量级不同）
        renderVolumeChart() {
            if (!this.chart) return
            const axes = this.capacityAxes
            this.chart.setOption({
                legend: {
                    right: 0,
                    top: 0,
                    itemWidth: 14,
                    itemHeight: 8,
                    itemGap: 12,
                    textStyle: { fontSize: 11 },
                    data: this.capacitySeries.map(item => item.name)
                },
                grid: grid({ left: 8, right: 8, top: 26, bottom: 0 }),
                tooltip: tooltip({ trigger: 'axis' }),
                xAxis: categoryAxis(this.months, {
                    axisLabel: { color: '#4a5b7d', fontSize: 10, interval: 1 }
                }),
                yAxis: this.capacitySeries.map((item, index) => {
                    const axis = axes[index] || {}
                    return valueAxis({
                        max: axis.max,
                        interval: axis.interval,
                        splitLine: { show: index === 0 },
                        axisLabel: { color: '#4a5b7d', fontSize: 10 }
                    })
                }),
                series: this.capacitySeries.map((item, index) => ({
                    name: item.name,
                    type: 'line',
                    yAxisIndex: index,
                    data: item.data,
                    smooth: true,
                    symbol: 'emptyCircle',
                    lineStyle: { width: 2, color: item.color },
                    itemStyle: { color: item.color },
                    // 首条线下方的淡蓝渐变面积背景（按 UI 稿）
                    ...(index === 0 ? {
                        areaStyle: {
                            color: {
                                type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                                colorStops: [
                                    { offset: 0, color: 'rgba(45, 135, 255, 0.25)' },
                                    { offset: 1, color: 'rgba(45, 135, 255, 0.02)' }
                                ]
                            }
                        }
                    } : {})
                }))
            }, true)
        },
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './shipRight.scss';
</style>
