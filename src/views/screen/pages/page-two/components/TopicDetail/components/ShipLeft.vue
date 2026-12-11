<template>
    <div class="ship-left">
        <!-- 船舶企业：1 统计卡 + 区县柱状图（点击模块打开船运企业弹窗） -->
        <ScreenPanel
            class="is-drillable"
            title="航运企业"
            fill
            @click.native="openDrill('enterprise')"
        >
            <div class="ship-left__cards ship-left__cards--1">
                <div class="ship-left__card">
                    <span class="ship-left__card-icon"><img :src="shipCompanyIcon" alt=""></span>
                    <div class="ship-left__card-info">
                        <span class="ship-left__card-label">营运货运企业数</span>
                        <div class="ship-left__card-value">
                            {{ formatNumber(enterpriseTotal) }}<em>家</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="ship-left__subtitle">
                <i class="ship-left__subtitle-bullet" />按区县船舶企业分布
            </div>
            <EnterpriseCylinderBar
                class="ship-left__chart"
                :names="districtNames"
                :series="districtSeries"
                :max="districtAxis.max"
                :interval="districtAxis.step"
                :show-legend="false"
            />
        </ScreenPanel>

        <!-- 船舶结构：2 统计卡 + 风险品类进度条（点击模块打开船舶结构弹窗） -->
        <ScreenPanel
            class="is-drillable"
            title="船舶结构"
            fill
            @click.native="openDrill('vessel')"
        >
            <div class="ship-left__cards ship-left__cards--2">

                <div class="ship-left__card">
                    <span class="ship-left__card-icon"><img :src="shipFreightIcon" alt=""></span>
                    <div class="ship-left__card-info">
                        <span class="ship-left__card-label">货运船舶数</span>
                        <div class="ship-left__card-value">
                            {{ formatNumber(vehicleTotal) }}<em>艘</em>
                        </div>
                    </div>
                </div>
                <div class="ship-left__card">
                    <span class="ship-left__card-icon is-sky"><img :src="shipFreightIcon" alt=""></span>
                    <div class="ship-left__card-info">
                        <span class="ship-left__card-label">营运船舶数</span>
                        <div class="ship-left__card-value">
                            {{ formatNumber(tankVehicleCount) }}<em>艘</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="ship-left__pie">
                <div class="ship-left__pie-wrap">
                    <Pie3DChart :data="vesselPie" :distance="100" unit="" />
                    <div class="ship-left__pie-center">
                        <strong>{{ formatNumber(vesselTotal) }}</strong>
                        <span>合计</span>
                    </div>
                </div>
                <ul class="ship-left__pie-legend is-dense">
                    <li v-for="item in vesselPie" :key="item.name">
                        <i class="ship-left__dot" :style="{ backgroundColor: item.color }" />
                        <span class="ship-left__legend-name">{{ item.name }}</span>
                        <em>{{ formatNumber(item.rawValue) }}</em>
                        <span class="ship-left__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </ScreenPanel>

        <!-- 从业人员：单卡内 41段统计（线段分隔）+ 3D 环图（点击模块打开从业人员弹窗） -->
        <ScreenPanel
            class="is-drillable"
            title="从业人员"
            fill
            @click.native="openDrill('staff')"
        >
            <div class="ship-left__cards ship-left__cards--1">

                <div class="ship-left__card">
                    <span class="ship-left__card-icon"><img :src="shipPersonIcon" alt=""></span>
                    <div class="ship-left__card-info">
                        <span class="ship-left__card-label">船舶从业人员</span>
                        <div class="ship-left__card-value">
                            {{ formatNumber(staffTotal) }}<em>人</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="ship-left__pie">
                <div class="ship-left__pie-wrap">
                    <Pie3DChart :data="staffPie" :distance="100" unit="" />
                    <div class="ship-left__pie-center">
                        <strong>{{ formatNumber(staffPieTotal) }}</strong>
                        <span>合计</span>
                    </div>
                </div>
                <ul class="ship-left__pie-legend">
                    <li v-for="item in staffPie" :key="item.name">
                        <i class="ship-left__dot" :style="{ backgroundColor: item.color }" />
                        <span class="ship-left__legend-name">{{ item.name }}</span>
                        <em>{{ formatNumber(item.rawValue) }}</em>
                        <span class="ship-left__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </ScreenPanel>

        <!-- 模块明细弹窗：船运企业 / 船舶结构 / 从业人员 -->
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
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import NetworkDrill from './NetworkDrill'
import shipDrillData from './NetworkDrill/shipDrillData.json'
import {
    getShipEnterprises,
    getShipEnterprisesDetail,
    getShipPractitioners,
    getShipPractitionersDetail,
    getShipVessels,
    getShipVesselsDetail
} from '@/api/screen/ship'
import { pickData, toNum } from '../../../utils'
import shipCompanyIcon from '@/assets/page-two/ship-company.png'
import shipFreightIcon from '@/assets/page-two/ship-freight.png'
import shipPersonIcon from '@/assets/page-two/ship-person.png'

// 接口失败兜底 mock：区县船舶企业数（口径与 OpenAPI 示例一致）
const districtNames = ['海曙区', '江北区', '北仑区', '镇海区', '鄞州区', '奉化区', '象山县', '宁海县', '余姚市', '慈溪市']
const districtCounts = [9, 7, 24, 15, 11, 5, 4, 3, 9, 9]

// 接口失败兜底 mock：按船型统计货运船舶数
const vesselGroups = [
    { name: '散货船', value: 152, color: '#2D87FF' },
    { name: '杂货船', value: 92, color: '#00B578' },
    { name: '集装箱船', value: 86, color: '#8A5CF6' },
    { name: '油船', value: 64, color: '#FF8A3D' },
    { name: '化学品船', value: 38, color: '#22C4A3' },
    { name: '其他', value: 80, color: '#9DC3FF' }
]

// 接口失败兜底 mock：从业人员统计卡与船员等级环图
const staffTotal = 7600
const staffGroups = [
    { name: '高级船员(管理级)', value: 1240, color: '#2D87FF' },
    { name: '普通船员(操作级)', value: 5740, color: '#00B578' }
]

const PIE_COLORS = ['#2B6CF6', '#46A8F5', '#16C1A3', '#8A5CF6', '#18B96D', '#F5A623', '#F7C33F', '#F2647E', '#8FA8C8', '#4DC9E6']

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

// 船舶运输专题·左侧：船运企业 / 船舶结构 / 从业人员 三个模块；
// 三个模块均接 OpenAPI 卡片接口（overview 供面板统计卡与图表，detail 供下探弹窗），
// 接口失败或字段缺失时回落到本地 mock
export default {
    name: 'FreightDangerLeft',
    components: { ScreenPanel, Pie3DChart, EnterpriseCylinderBar, NetworkDrill },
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
            shipCompanyIcon,
            shipFreightIcon,
            shipPersonIcon,
            districtNames,
            districtSeries: [{ name: '企业数', data: districtCounts, color: '#2D87FF' }],
            enterpriseTotal: 96,
            vehicleTotal: 512,
            tankVehicleCount: 468,
            vesselGroups,
            staffTotal,
            staffGroups
        }
    },
    computed: {
        // 柱图纵轴按接口数据自适应
        districtAxis() {
            const values = []
            this.districtSeries.forEach(item => values.push(...(item.data || [])))
            return createValueAxis(values)
        },
        // 船型环图：占比按船舶总数计算
        vesselPie() {
            const total = this.vesselTotal
            return this.vesselGroups.map(item => ({
                ...item,
                rawValue: item.value,
                percent: ((item.value / total) * 100).toFixed(1)
            }))
        },
        vesselTotal() {
            return this.vesselGroups.reduce((sum, item) => sum + toNum(item.value), 0)
        },
        // 从业人员环图：占比按环图合计计算（口径与统计卡可能不同）
        staffPie() {
            const total = this.staffPieTotal
            return this.staffGroups.map(item => ({
                ...item,
                rawValue: item.value,
                percent: ((item.value / total) * 100).toFixed(1)
            }))
        },
        // 环图中心合计：随接口船员等级数据变化
        staffPieTotal() {
            return this.staffGroups.reduce((sum, item) => sum + toNum(item.value), 0)
        }
    },
    mounted() {
        this.loadEnterprises()
        this.loadVessels()
        this.loadPractitioners()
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
        // 船运企业总览：metrics → 统计卡，chart.x/series → 区县柱图
        async loadEnterprises() {
            try {
                const res = await getShipEnterprises(this.apiParams())
                this.syncDataVersion(res)
                const data = pickData(res)
                if (data) this.applyEnterprises(data)
            } catch (err) {
                // 请求失败保持 mock 兜底，不阻塞面板渲染
                console.warn('[货运船舶] 船运企业总览接口请求失败', err)
            }
        },
        applyEnterprises(card) {
            const total = this.cardMetric(card, '船舶货运企业数')
            if (total !== null) this.enterpriseTotal = total
            const chart = (card && card.chart) || {}
            const names = Array.isArray(chart.x) ? chart.x : []
            const series = (chart.series || [])[0]
            if (!names.length || !series) return
            this.districtNames = names
            this.districtSeries = [{
                name: series.name || '企业数',
                data: (series.data || []).map(value => toNum(value)),
                color: '#2D87FF'
            }]
        },
        // 船舶结构总览：两张统计卡 + 船型环图
        async loadVessels() {
            try {
                const res = await getShipVessels(this.apiParams())
                this.syncDataVersion(res)
                const data = pickData(res)
                if (data) this.applyVessels(data)
            } catch (err) {
                console.warn('[货运船舶] 船舶结构总览接口请求失败', err)
            }
        },
        applyVessels(card) {
            const total = this.cardMetric(card, '货运船舶数')
            if (total !== null) this.vehicleTotal = total
            const running = this.cardMetric(card, '营运船舶数')
            if (running !== null) this.tankVehicleCount = running
            const groups = this.cardGroups(card)
            if (groups) this.vesselGroups = groups
        },
        // 从业人员总览：一张统计卡 + 船员等级环图
        async loadPractitioners() {
            try {
                const res = await getShipPractitioners(this.apiParams())
                this.syncDataVersion(res)
                const data = pickData(res)
                if (data) this.applyPractitioners(data)
            } catch (err) {
                console.warn('[货运船舶] 从业人员总览接口请求失败', err)
            }
        },
        applyPractitioners(card) {
            const total = this.cardMetric(card, '船舶从业人员')
            if (total !== null) this.staffTotal = total
            const groups = this.cardGroups(card)
            if (groups) this.staffGroups = groups
        },
        // 明细弹窗：先取 main 页签结构，再并行拉取各页签（s1/s2）明细
        async loadDrill(topic) {
            const fetcher = {
                enterprise: getShipEnterprisesDetail,
                vessel: getShipVesselsDetail,
                staff: getShipPractitionersDetail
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
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './shipLeft.scss';
</style>
