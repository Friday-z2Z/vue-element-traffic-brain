<template>
    <div class="danger-right">
        <!-- 运行状态：2 统计卡 + 近5年运输趟次折线；点击整个模块打开运行状态弹窗 -->
        <ScreenPanel title="运行状态" fill class="danger-right__panel-link" @click.native="operationDialogVisible = true">
            <div class="danger-right__cards">
                <div class="danger-right__card">
                    <span class="danger-right__card-icon"><img :src="tripCalendarIcon" alt=""></span>
                    <div class="danger-right__card-info">
                        <span class="danger-right__card-label">{{ operationTripsLabel }}</span>
                        <div class="danger-right__card-value">
                            {{ operationTrips }}<em>{{ operationTripsUnit }}</em>
                        </div>
                    </div>
                </div>
                <div class="danger-right__card">
                    <span class="danger-right__card-icon is-sky"><img :src="hazmatDiamondIcon" alt=""></span>
                    <div class="danger-right__card-info">
                        <span class="danger-right__card-label">{{ hazmatKindsLabel }}</span>
                        <div class="danger-right__card-value is-sky">
                            {{ hazmatKinds }}<em>{{ hazmatKindsUnit }}</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="danger-right__chart-head">
                <span class="danger-right__chart-unit">万趟</span>
                <span class="danger-right__chart-legend">近5年运输趟次</span>
            </div>
            <CruiseTaxiAreaChart
                class="danger-right__chart"
                name="运输趟次"
                :labels="trendYears"
                :values="tripTrend"
                :smooth="false"
                line-color="#706EE7"
                dark-color="#4F4DB0"
                area-from="rgba(112, 110, 231, 0.28)"
                area-to="rgba(112, 110, 231, 0.02)"
            />
        </ScreenPanel>

        <!-- 流量流向：2 统计卡 + 流向占比 3D 环图；点击整个模块打开流量流向弹窗 -->
        <ScreenPanel title="流量流向" fill class="danger-right__panel-link" @click.native="flowDialogVisible = true">
            <div class="danger-right__cards">
                <div class="danger-right__card">
                    <span class="danger-right__card-icon"><img :src="trafficCarsIcon" alt=""></span>
                    <div class="danger-right__card-info">
                        <span class="danger-right__card-label">日均车流量</span>
                        <div class="danger-right__card-value">
                            {{ flowCars }}<em>{{ flowCarsUnit }}</em>
                        </div>
                    </div>
                </div>
                <div class="danger-right__card">
                    <span class="danger-right__card-icon is-sky"><img :src="cargoBoxIcon" alt=""></span>
                    <div class="danger-right__card-info">
                        <span class="danger-right__card-label">日均货运量</span>
                        <div class="danger-right__card-value is-sky">
                            {{ flowTons }}<em>{{ flowTonsUnit }}</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="danger-right__pie">
                <div v-if="flowPie.length" class="danger-right__pie-wrap">
                    <Pie3DChart :data="flowPie" :distance="120" unit="" />
                    <div class="danger-right__pie-center">
                        <strong>100%</strong>
                        <span>合计</span>
                    </div>
                </div>
                <ul v-if="flowPie.length" class="danger-right__pie-legend">
                    <li v-for="item in flowPie" :key="item.name">
                        <i class="danger-right__dot" :style="{ backgroundColor: item.color }" />
                        <span class="danger-right__legend-name">{{ item.name }}</span>
                        <span class="danger-right__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </ScreenPanel>

        <!-- 融合分析：2 统计卡 + 四类一致率滑轨；点击整个模块打开融合分析弹窗 -->
        <ScreenPanel title="融合分析" fill class="danger-right__panel-link" @click.native="fusionDialogVisible = true">
            <div class="danger-right__cards">
                <div class="danger-right__card">
                    <span class="danger-right__card-icon danger-right__card-icon--img"><i class="el-icon-setting" /></span>
                    <div class="danger-right__card-info">
                        <span class="danger-right__card-label">四类数据平均一致率</span>
                        <div class="danger-right__card-value">
                            {{ fusionRate }}<em>{{ fusionRateUnit }}</em>
                        </div>
                    </div>
                </div>
                <div class="danger-right__card">
                    <span :class="['danger-right__card-icon', 'is-purple']"><i class="el-icon-s-management" /></span>
                    <div class="danger-right__card-info">
                        <span class="danger-right__card-label">参与校验数据项</span>
                        <div class="danger-right__card-value" style="color: #886DF6;">
                            {{ fusionItems }}<em>{{ fusionItemsUnit }}</em>
                        </div>
                    </div>
                </div>
            </div>
            <ul class="danger-right__con-list">
                <li
                    v-for="(item, index) in consistencyRows"
                    :key="item.label"
                    class="danger-right__con-row"
                >
                    <img class="danger-right__con-icon" :src="item.icon" alt="">
                    <span class="danger-right__con-name">{{ item.label }}</span>
                    <span class="danger-right__con-track">
                        <span
                            class="danger-right__con-fill"
                            :style="{ width: `${item.value}%`, background: item.gradient, transitionDelay: `${index * 0.08}s` }"
                        />
                        <span
                            class="danger-right__con-knob"
                            :style="{ left: `${item.value}%`, borderColor: item.color, transitionDelay: `${index * 0.08}s` }"
                        />
                    </span>
                    <strong class="danger-right__con-value">{{ item.value }}%</strong>
                </li>
            </ul>
        </ScreenPanel>

        <!-- 运行状态分析弹窗（货运分析 / 托运方统计 / 运单分析 / 一单四状态） -->
        <DangerOperationDialog :visible.sync="operationDialogVisible" />

        <!-- 流量流向分析弹窗（总览 / 市内 / 市外） -->
        <DangerFlowDialog :visible.sync="flowDialogVisible" />

        <!-- 融合分析弹窗（企业 / 从业人员 / 营运 / 运输状态） -->
        <DangerFusionDialog :visible.sync="fusionDialogVisible" />
    </div>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import CruiseTaxiAreaChart from '@/views/screen/pages/page-three/components/TopicDetail/components/CruiseTaxiAreaChart'
import DangerOperationDialog from './DangerOperationDialog'
import DangerFlowDialog from './DangerFlowDialog'
import DangerFusionDialog from './DangerFusionDialog'
import frame1 from '@/assets/page-two/frame1.png'
import frame2 from '@/assets/page-two/frame2.png'
import frame3 from '@/assets/page-two/frame3.png'
import frame4 from '@/assets/page-two/frame4.png'
import tripCalendarIcon from '@/assets/page-two/trip-calendar.png'
import hazmatDiamondIcon from '@/assets/page-two/hazmat-diamond.png'
import trafficCarsIcon from '@/assets/page-two/traffic-cars.png'
import cargoBoxIcon from '@/assets/page-two/cargo-box.png'
import { pickData } from '../../../utils'
import {
    getDangerOperationsOverview,
    getDangerFlowsOverview,
    getDangerFusionOverview
} from '@/api/screen/freight-danger'

// 数据全部由总览接口驱动（不做 mock 兜底）：接口失败 / NO_DATA 时统计卡显示 —、图表留空
// 环图配色按段顺序取用（接口 color 字段优先）
const FLOW_PIE_COLORS = ['#2D7CFF', '#9DC3FF']

// 四类一致率滑轨：配色 / 渐变 / 图标按行顺序取用，label/value 取接口 rates
const CONSISTENCY_ROWS = [
    {
        label: '企业基础数据一致率',
        value: 0,
        color: '#2D7CFF',
        gradient: 'linear-gradient(90deg, #cfe2ff 0%, #2d7cff 100%)',
        icon: frame1
    },
    {
        label: '从业人员基础数据一致率',
        value: 0,
        color: '#22C4A3',
        gradient: 'linear-gradient(90deg, #d2f3ea 0%, #22c4a3 100%)',
        icon: frame2
    },
    {
        label: '营运数据一致率',
        value: 0,
        color: '#8A5CF6',
        gradient: 'linear-gradient(90deg, #e6dcff 0%, #8a5cf6 100%)',
        icon: frame3
    },
    {
        label: '运输状态一致率',
        value: 0,
        color: '#FF8A3D',
        gradient: 'linear-gradient(90deg, #ffe4cf 0%, #ff8a3d 100%)',
        icon: frame4
    }
]

// 从 metrics 中按 label 定位指标项，未命中返回 null
const metricRow = (metrics, label) => (metrics || []).find(item => item && item.label === label) || null

// 占比文本：1 位小数、整数去尾（58 → '58'、37.3 → '37.3'）
const toPercent = (value, total) => {
    const num = Number(value)
    if (!total || Number.isNaN(num)) return '0'
    return String(Number(((num / total) * 100).toFixed(1)))
}

// 危险运输专题·右侧：运行状态 / 流量流向 / 融合分析 三个模块；
// 折线复用 page-three 客运车船在线的 CruiseTaxiAreaChart（甬路品质同款立体球折线），
// 环图复用 Pie3DChart；数据全部由三个总览接口驱动，mounted 时并行请求
export default {
    name: 'FreightDangerRight',
    components: { ScreenPanel, Pie3DChart, CruiseTaxiAreaChart, DangerOperationDialog, DangerFlowDialog, DangerFusionDialog },
    data() {
        return {
            // 运行状态分析弹窗显隐
            operationDialogVisible: false,
            // 流量流向分析弹窗显隐
            flowDialogVisible: false,
            // 融合分析弹窗显隐
            fusionDialogVisible: false,
            tripCalendarIcon,
            hazmatDiamondIcon,
            trafficCarsIcon,
            cargoBoxIcon,
            // 运行状态统计卡（label/value/unit 全部取接口，失败保持空态）
            operationTripsLabel: '',
            operationTrips: '—',
            operationTripsUnit: '万趟',
            hazmatKindsLabel: '',
            hazmatKinds: '—',
            hazmatKindsUnit: '类',
            trendYears: [],
            tripTrend: [],
            // 流量流向统计卡
            flowCars: '—',
            flowCarsUnit: '万辆',
            flowTons: '—',
            flowTonsUnit: '万吨',
            flowPie: [],
            // 融合分析统计卡
            fusionRate: '—',
            fusionRateUnit: '%',
            fusionItems: '—',
            fusionItemsUnit: '类',
            consistencyRows: []
        }
    },
    mounted() {
        // 三个总览接口独立请求，互不影响（失败各自保持空态）
        this.fetchOperations()
        this.fetchFlows()
        this.fetchFusion()
    },
    methods: {
        // 运行状态总览：统计卡 label/value/unit + 近5年趟次折线（失败 / NO_DATA 静默，保持空态）
        async fetchOperations() {
            try {
                const data = pickData(await getDangerOperationsOverview())
                if (!data) return
                // 趟次 label 含动态年份（2024年运输趟次），按关键字匹配而非全等
                const trips = (data.metrics || []).find(item => item && item.label && item.label.includes('运输趟次')) || null
                if (trips && trips.value !== null && trips.value !== undefined) {
                    this.operationTripsLabel = trips.label || '2024年运输趟次'
                    this.operationTrips = Number(trips.value).toLocaleString('en-US')
                    this.operationTripsUnit = trips.unit || this.operationTripsUnit
                }
                const kinds = metricRow(data.metrics, '危险品种类')
                if (kinds && kinds.value !== null && kinds.value !== undefined) {
                    this.hazmatKindsLabel = kinds.label || '危险品种类'
                    this.hazmatKinds = Number(kinds.value).toLocaleString('en-US')
                    this.hazmatKindsUnit = kinds.unit || this.hazmatKindsUnit
                }
                const chart = data.chart
                const seriesData = chart && chart.series && chart.series[0] && chart.series[0].data
                if (chart && Array.isArray(chart.x) && chart.x.length && Array.isArray(seriesData) && seriesData.length) {
                    this.trendYears = chart.x
                    this.tripTrend = seriesData
                }
            } catch (e) {
                // 接口失败静默：统计卡显示 —、折线留空
            }
        },
        // 流量流向总览：日均车流量 / 货运量 + 市域内外占比环图（失败 / NO_DATA 静默，保持空态）
        async fetchFlows() {
            try {
                const data = pickData(await getDangerFlowsOverview())
                if (!data) return
                const cars = metricRow(data.metrics, '日均车流量')
                if (cars && cars.value !== null && cars.value !== undefined) {
                    this.flowCars = Number(cars.value).toLocaleString('en-US')
                    this.flowCarsUnit = cars.unit || this.flowCarsUnit
                }
                const tons = metricRow(data.metrics, '日均货运量')
                if (tons && tons.value !== null && tons.value !== undefined) {
                    this.flowTons = Number(tons.value).toLocaleString('en-US')
                    this.flowTonsUnit = tons.unit || this.flowTonsUnit
                }
                const pieData = data.chart && Array.isArray(data.chart.data) ? data.chart.data : null
                if (pieData && pieData.length) {
                    const total = pieData.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
                    this.flowPie = pieData.map((item, index) => ({
                        name: item.name,
                        value: Number(item.value) || 0,
                        percent: toPercent(item.value, total),
                        color: item.color || FLOW_PIE_COLORS[index % FLOW_PIE_COLORS.length]
                    }))
                }
            } catch (e) {
                // 接口失败静默：统计卡显示 —、环图留空
            }
        },
        // 融合分析总览：平均一致率 / 参与校验项 + 四类一致率滑轨（失败 / NO_DATA 静默，保持空态）
        async fetchFusion() {
            try {
                const data = pickData(await getDangerFusionOverview())
                if (!data) return
                const rate = metricRow(data.metrics, '四类数据平均一致率')
                if (rate && rate.value !== null && rate.value !== undefined) {
                    this.fusionRate = Number(rate.value).toLocaleString('en-US')
                    this.fusionRateUnit = rate.unit || this.fusionRateUnit
                }
                const items = metricRow(data.metrics, '参与校验数据项')
                if (items && items.value !== null && items.value !== undefined) {
                    this.fusionItems = Number(items.value).toLocaleString('en-US')
                    this.fusionItemsUnit = items.unit || this.fusionItemsUnit
                }
                const rates = Array.isArray(data.rates) ? data.rates : []
                if (rates.length) {
                    // 四行滑轨：label/value 取接口，配色 / 渐变 / 图标沿用现有行规则
                    this.consistencyRows = rates.map((rateItem, index) => {
                        const base = CONSISTENCY_ROWS.find(row => row.label === rateItem.label) ||
                            CONSISTENCY_ROWS[index] ||
                            CONSISTENCY_ROWS[0]
                        const row = { ...base, label: rateItem.label }
                        if (rateItem.value !== null && rateItem.value !== undefined && rateItem.value !== '') {
                            row.value = Number(rateItem.value)
                        }
                        return row
                    })
                }
            } catch (e) {
                // 接口失败静默：统计卡显示 —、滑轨留空
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './dangerRight.scss';
</style>
