<template>
    <div class="danger-left">
        <!-- 危险运输企业：2 统计卡 + 区县柱状图；点击整个模块打开企业分析弹窗 -->
        <ScreenPanel fill class="danger-left__panel-link" @click.native="dialogVisible = true">
            <template #title>危险运输企业</template>
            <div class="danger-left__cards danger-left__cards--2">
                <div class="danger-left__card">
                    <span class="danger-left__card-icon"><img :src="enterpriseIcon" alt=""></span>
                    <div class="danger-left__card-info">
                        <span class="danger-left__card-label">危险运输企业总数</span>
                        <div class="danger-left__card-value">
                            {{ formatNumber(enterpriseTotal) }}<em>家</em>
                        </div>
                    </div>
                </div>
                <div class="danger-left__card">
                    <span class="danger-left__card-icon is-sky"><img :src="regionIcon" alt=""></span>
                    <div class="danger-left__card-info">
                        <span class="danger-left__card-label">分布区县</span>
                        <div class="danger-left__card-value is-sky">
                            {{ districtNames.length }}<em>个</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="danger-left__subtitle">
                <i class="danger-left__subtitle-bullet" />按区县总危险运输企业分布
            </div>
            <EnterpriseCylinderBar
                class="danger-left__chart"
                :names="districtNames"
                :series="districtSeries"
                :max="districtAxis.max"
                :interval="districtAxis.step"
                :show-legend="false"
            />
        </ScreenPanel>

        <!-- 危险运输车辆：3 统计卡 + 风险品类进度条；点击整个模块打开车辆分析弹窗 -->
        <ScreenPanel title="危险运输车辆" fill class="danger-left__panel-link" @click.native="vehicleDialogVisible = true">
            <div class="danger-left__cards danger-left__cards--3">
                <div class="danger-left__card">
                    <div class="danger-left__card-info">
                        <span class="danger-left__card-label">危险运输车辆总数</span>
                        <div class="danger-left__card-value">
                            {{ formatNumber(vehicleTotal) }}<em>辆</em>
                        </div>
                    </div>
                </div>
                <div class="danger-left__card">
                    <div class="danger-left__card-info">
                        <span class="danger-left__card-label">罐式车辆</span>
                        <div class="danger-left__card-value">
                            {{ formatNumber(tankVehicleCount) }}<em>辆</em>
                        </div>
                    </div>
                </div>
                <div class="danger-left__card">
                    <div class="danger-left__card-info">
                        <span class="danger-left__card-label">厢式车辆</span>
                        <div class="danger-left__card-value">
                            {{ formatNumber(boxVehicleCount) }}<em>辆</em>
                        </div>
                    </div>
                </div>
            </div>
            <ul class="danger-left__rank">
                <li
                    v-for="(item, index) in vehicleRanksWithWidth"
                    :key="item.label"
                    class="danger-left__rank-row"
                >
                    <span :class="['danger-left__rank-num', `is-${item.tone}`]">{{ index + 1 }}</span>
                    <span class="danger-left__rank-name">{{ item.label }}</span>
                    <span class="danger-left__rank-track">
                        <i :class="`is-${item.tone}`" :style="barGrowStyle(item.barWidth, index)" />
                    </span>
                    <strong class="danger-left__rank-value">{{ item.value }}</strong>
                </li>
            </ul>
        </ScreenPanel>

        <!-- 从业人员：单卡内 4 段统计（线段分隔）+ 3D 环图；点击整个模块打开人员分析弹窗 -->
        <ScreenPanel title="从业人员" fill class="danger-left__panel-link" @click.native="staffDialogVisible = true">
            <div class="danger-left__card danger-left__card--merged">
                <div
                    v-for="item in staffCards"
                    :key="item.label"
                    class="danger-left__card-seg"
                >
                    <span class="danger-left__card-label">{{ item.label }}</span>
                    <div :class="['danger-left__card-value', `is-${item.tone}`]">
                        {{ item.value }}<em>{{ item.unit }}</em>
                    </div>
                </div>
            </div>
            <div class="danger-left__pie">
                <div class="danger-left__pie-wrap">
                    <Pie3DChart :data="staffPie" :distance="120" unit="" />
                    <div class="danger-left__pie-center">
                        <strong>{{ formatNumber(staffTotal) }}</strong>
                        <span>从业人员</span>
                    </div>
                </div>
                <ul class="danger-left__pie-legend">
                    <li v-for="item in staffPie" :key="item.name">
                        <i class="danger-left__dot" :style="{ backgroundColor: item.color }" />
                        <span class="danger-left__legend-name">{{ item.name }}</span>
                        <em>{{ formatNumber(item.rawValue) }}人</em>
                        <span class="danger-left__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </ScreenPanel>

        <!-- 危险运输企业分析弹窗（月度/年度变化量、区域占比、Top10 运力、明细与清单） -->
        <DangerEnterpriseDialog :visible.sync="dialogVisible" />

        <!-- 危险运输车辆分析弹窗（车辆状态 / 运力使用统计 两个页签） -->
        <DangerVehicleDialog :visible.sync="vehicleDialogVisible" />

        <!-- 从业人员分析弹窗（年龄结构 / 籍贯 / 申诉处理率） -->
        <DangerStaffDialog :visible.sync="staffDialogVisible" />
    </div>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import DangerEnterpriseDialog from './DangerEnterpriseDialog'
import DangerVehicleDialog from './DangerVehicleDialog'
import DangerStaffDialog from './DangerStaffDialog'
import enterpriseIcon from '@/assets/page-two/enterprise-building.png'
import regionIcon from '@/assets/page-two/region-location.png'
import { pickData } from '../../../utils'
import {
    getDangerEnterpriseOverview,
    getDangerVehiclesOverview,
    getDangerPractitionersOverview
} from '@/api/screen/freight-danger'

// 横轴区县与分布数量 mock（接口成功时覆盖，失败 / NO_DATA 保留兜底）
const districtNames = ['海曙区', '鄞州区', '镇海区', '江北区', '北仑区', '奉化区', '余姚市', '慈溪市', '宁海县', '象山县']
const districtCounts = [12, 8, 43, 20, 28, 14, 10, 16, 9, 18]

// 危险品品类排行 mock：进度条宽度按数值占比，色调 1/2 红、3 橙、4/5 蓝（接口成功时覆盖）
const vehicleRanks = [
    { label: '易燃液体', value: 1.9, tone: 'red' },
    { label: '易燃气体', value: 0.92, tone: 'red' },
    { label: '腐蚀性物质', value: 0.78, tone: 'orange' },
    { label: '毒性物质', value: 0.36, tone: 'blue' },
    { label: '氧化性物质', value: 0.28, tone: 'blue' }
]
// 排行色调按 x 顺序映射：第 1/2 红、第 3 橙、第 4/5 蓝
const RANK_TONES = ['red', 'red', 'orange', 'blue', 'blue']

// 从业人员 mock：环图数值与统计卡同源（接口成功时覆盖）
const staffCards = [
    { label: '危险运输从业人员总数', value: '9,860', unit: '人', tone: 'red' },
    { label: '押运员', value: '3,680', unit: '人', tone: 'orange' },
    { label: '驾驶员', value: '5,420', unit: '人', tone: 'blue' },
    { label: '安全驾驶达标率', value: '92.6', unit: '%', tone: 'blue' }
]
const staffTotal = 9860
const staffGroups = [
    { name: '驾驶员', value: 5420, percent: '55.0', color: '#2D87FF' },
    { name: '押运员', value: 3680, percent: '37.3', color: '#00B578' },
    { name: '装卸管理', value: 760, percent: '7.7', color: '#FF8A3D' }
]
// 持证类型环图配色沿用现有三段
const STAFF_GROUP_COLORS = ['#2D87FF', '#00B578', '#FF8A3D']

// 从 metrics 中按 label 定位指标项，未命中返回 null
const metricRow = (metrics, label) => (metrics || []).find(item => item && item.label === label) || null

// 占比文本：1 位小数、整数去尾（58 → '58'、37.3 → '37.3'）
const toPercent = (value, total) => {
    const num = Number(value)
    if (!total || Number.isNaN(num)) return '0'
    return String(Number(((num / total) * 100).toFixed(1)))
}

// 危险运输专题·左侧：危险运输企业 / 危险运输车辆 / 从业人员 三个模块；
// 图表复用 page-three 客运车船在线同款（EnterpriseCylinderBar 柱图 / Pie3DChart 3D 环图）；
// mock 数据作为兜底，mounted 时并行接入三个总览接口，成功后覆盖对应字段
export default {
    name: 'FreightDangerLeft',
    components: { ScreenPanel, Pie3DChart, EnterpriseCylinderBar, DangerEnterpriseDialog, DangerVehicleDialog, DangerStaffDialog },
    mixins: [BarGrowInMixin],
    data() {
        return {
            enterpriseIcon,
            regionIcon,
            // 危险运输企业分析弹窗显隐
            dialogVisible: false,
            // 危险运输车辆分析弹窗显隐
            vehicleDialogVisible: false,
            // 从业人员分析弹窗显隐
            staffDialogVisible: false,
            districtNames,
            districtSeries: [{ name: '企业数', data: districtCounts, color: '#2D87FF' }],
            enterpriseTotal: 186,
            vehicleTotal: 21380,
            tankVehicleCount: 2380,
            boxVehicleCount: 1245,
            vehicleRanks,
            staffCards,
            staffTotal,
            staffGroups
        }
    },
    computed: {
        // 柱图纵轴按数据自适应：4 等分向上取整
        districtAxis() {
            const counts = (this.districtSeries[0] || {}).data || []
            const step = Math.max(Math.ceil(Math.max(...counts) / 4), 1)
            return { step, max: step * 4 }
        },
        vehicleRanksWithWidth() {
            const max = Math.max(...this.vehicleRanks.map(item => item.value))
            return this.vehicleRanks.map(item => ({
                ...item,
                barWidth: Math.round((item.value / max) * 100)
            }))
        },
        staffPie() {
            return this.staffGroups.map(item => ({
                name: item.name,
                value: item.value,
                rawValue: item.value,
                percent: item.percent,
                color: item.color
            }))
        }
    },
    mounted() {
        // 三个总览接口独立请求，互不影响（失败各自保留 mock 兜底）
        this.fetchEnterprise()
        this.fetchVehicles()
        this.fetchPractitioners()
    },
    methods: {
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        },
        // 企业总览：危险运输企业总数 + 按区县分布柱图（失败 / NO_DATA / 字段缺失保留 mock）
        async fetchEnterprise() {
            try {
                const data = pickData(await getDangerEnterpriseOverview())
                if (!data) return
                const metric = metricRow(data.metrics, '危险运输企业总数')
                if (metric && metric.value !== null && metric.value !== undefined) {
                    this.enterpriseTotal = metric.value
                }
                const chart = data.chart
                const seriesData = chart && chart.series && chart.series[0] && chart.series[0].data
                if (chart && Array.isArray(chart.x) && chart.x.length && Array.isArray(seriesData) && seriesData.length) {
                    this.districtNames = chart.x
                    this.districtSeries = [{
                        name: chart.series[0].name || '企业数',
                        data: seriesData,
                        color: '#2D87FF'
                    }]
                }
            } catch (e) {
                // 接口失败静默：保留 mock 兜底
            }
        },
        // 车辆总览：总数/罐式/厢式 + 危险品品类趟次排行（失败 / NO_DATA / 字段缺失保留 mock）
        async fetchVehicles() {
            try {
                const data = pickData(await getDangerVehiclesOverview())
                if (!data) return
                const total = metricRow(data.metrics, '危险运输车辆总数')
                const tank = metricRow(data.metrics, '罐式车辆')
                const box = metricRow(data.metrics, '厢式车辆')
                if (total && total.value !== null && total.value !== undefined) this.vehicleTotal = total.value
                if (tank && tank.value !== null && tank.value !== undefined) this.tankVehicleCount = tank.value
                if (box && box.value !== null && box.value !== undefined) this.boxVehicleCount = box.value
                const chart = data.chart
                const seriesData = chart && chart.series && chart.series[0] && chart.series[0].data
                if (chart && Array.isArray(chart.x) && chart.x.length && Array.isArray(seriesData)) {
                    // 排行按 x 顺序映射色调：第 1/2 红、第 3 橙、第 4/5 蓝
                    this.vehicleRanks = chart.x.map((label, index) => ({
                        label,
                        value: seriesData[index] == null ? 0 : seriesData[index],
                        tone: RANK_TONES[index] || 'blue'
                    }))
                }
            } catch (e) {
                // 接口失败静默：保留 mock 兜底
            }
        },
        // 从业人员总览：人数/押运员/驾驶员/绿码率 + 持证类型占比环图（失败 / NO_DATA / 字段缺失保留 mock）
        async fetchPractitioners() {
            try {
                const data = pickData(await getDangerPractitionersOverview())
                if (!data) return
                const metrics = data.metrics || []
                const cards = this.staffCards.map(item => ({ ...item }))
                // 前三段统计卡：label 沿用 mock 文案，value/unit 取接口
                const applyCard = (index, metric) => {
                    if (!metric || metric.value === null || metric.value === undefined) return
                    cards[index] = {
                        ...cards[index],
                        value: Number(metric.value).toLocaleString('en-US'),
                        unit: metric.unit || cards[index].unit
                    }
                }
                applyCard(0, metricRow(metrics, '危险运输从业人数'))
                applyCard(1, metricRow(metrics, '押运员'))
                applyCard(2, metricRow(metrics, '驾驶员'))
                // 第四段安全码绿码率：label/value/unit 全部取接口
                const rate = metricRow(metrics, '安全码绿码率')
                if (rate && rate.value !== null && rate.value !== undefined) {
                    cards[3] = {
                        ...cards[3],
                        label: rate.label || cards[3].label,
                        value: Number(rate.value).toLocaleString('en-US'),
                        unit: rate.unit || '%'
                    }
                }
                this.staffCards = cards
                const staffMetric = metricRow(metrics, '危险运输从业人数')
                if (staffMetric && staffMetric.value !== null && staffMetric.value !== undefined) {
                    this.staffTotal = staffMetric.value
                }
                // 持证类型环图：name/value 取接口，percent 按 value/total 计算，颜色沿用现有三段
                const pieData = data.chart && Array.isArray(data.chart.data) ? data.chart.data : null
                if (pieData && pieData.length) {
                    const total = pieData.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
                    this.staffGroups = pieData.map((item, index) => ({
                        name: item.name,
                        value: Number(item.value) || 0,
                        percent: toPercent(item.value, total),
                        color: STAFF_GROUP_COLORS[index % STAFF_GROUP_COLORS.length]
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
@import './dangerLeft.scss';
</style>
