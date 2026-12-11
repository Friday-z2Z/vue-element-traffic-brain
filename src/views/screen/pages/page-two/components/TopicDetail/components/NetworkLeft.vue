<template>
    <div class="network-left">
        <!-- 网络运输企业：2 统计卡 + 区县柱状图（点击模块打开企业数据分析弹窗） -->
        <ScreenPanel
            class="is-drillable"
            title="网络运输企业"
            fill
            @click.native="openDrill('enterprise')"
        >
            <div class="network-left__cards network-left__cards--2">
                <div class="network-left__card">
                    <span class="network-left__card-icon"><img :src="OnlineFreightIcon" alt=""></span>
                    <div class="network-left__card-info">
                        <span class="network-left__card-label">网络货运平台数</span>
                        <div class="network-left__card-value">
                            {{ formatNumber(enterpriseTotal) }}<em>家</em>
                        </div>
                    </div>
                </div>
                <div class="network-left__card">
                    <span class="network-left__card-icon is-sky"><img :src="InternetVehicle" alt=""></span>
                    <div class="network-left__card-info">
                        <span class="network-left__card-label">网络货运企业</span>
                        <div class="network-left__card-value is-sky">
                            {{ formatNumber(enterpriseCount) }}<em>家</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="network-left__subtitle">
                <i class="network-left__subtitle-bullet" />网络货运企业各区县占比
            </div>
            <div class="network-left__pie">
                <div class="network-left__pie-wrap">
                    <Pie3DChart :data="staffPie" :distance="100" unit="" />
                    <div class="network-left__pie-center">
                        <strong>{{ formatNumber(districtPieTotal) }}</strong>
                        <span>合集</span>
                    </div>
                </div>
                <ul class="network-left__pie-legend network-left__pie-legend--two-col">
                    <li v-for="item in staffPie" :key="item.name">
                        <i class="network-left__dot" :style="{ backgroundColor: item.color }" />
                        <span class="network-left__legend-name">{{ item.name }}</span>
                        <!-- <em>{{ formatNumber(item.rawValue) }}家</em> -->
                        <span class="network-left__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </ScreenPanel>

        <!-- 网络运输车辆：3 统计卡 + 风险品类进度条（点击模块打开车辆数据分析弹窗） -->
        <ScreenPanel
            class="is-drillable"
            title="车辆数据分析"
            fill
            @click.native="openDrill('vehicle')"
        >
            <div class="network-left__cards network-left__cards--3">
                <div class="network-left__card">
                    <div class="network-left__card-info">
                        <span class="network-left__card-label">平台车辆数</span>
                        <div class="network-left__card-value">
                            {{ formatNumber(vehicleTotal) }}<em>辆</em>
                        </div>
                    </div>
                </div>
                <div class="network-left__card">
                    <div class="network-left__card-info">
                        <span class="network-left__card-label">宁波籍车辆数</span>
                        <div class="network-left__card-value">
                            {{ formatNumber(tankVehicleCount) }}<em>辆</em>
                        </div>
                    </div>
                </div>
                <div class="network-left__card">
                    <div class="network-left__card-info">
                        <span class="network-left__card-label">市外车辆数</span>
                        <div class="network-left__card-value">
                            {{ formatNumber(boxVehicleCount) }}<em>辆</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="network-left__pie">
                <div class="network-left__pie-wrap">
                    <Pie3DChart :data="carPie" :distance="100" unit="" />
                    <div class="network-left__pie-center">
                        <strong>{{ formatNumber(carPieTotal) }}</strong>
                        <span>合计</span>
                    </div>
                </div>
                <ul class="network-left__pie-legend">
                    <li v-for="item in carPie" :key="item.name">
                        <i class="network-left__dot" :style="{ backgroundColor: item.color }" />
                        <span class="network-left__legend-name">{{ item.name }}</span>
                        <em>{{ formatNumber(item.rawValue) }}</em>
                        <span class="network-left__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </ScreenPanel>

        <!-- 驾驶员数据分析：单卡内 1 段统计（线段分隔）+ 3D 环图（点击模块打开驾驶员数据分析弹窗） -->
        <ScreenPanel
            class="is-drillable"
            title="驾驶员数据分析"
            fill
            @click.native="openDrill('driver')"
        >
            <div class="network-left__cards network-left__cards--1">
                <div class="network-left__card">
                    <span class="network-left__card-icon"><img :src="DriverTotal" alt=""></span>
                    <div class="network-left__card-info">
                        <span class="network-left__card-label">平台实际驾驶员人数</span>
                        <div class="network-left__card-value">
                            {{ formatNumber(driverTotal) }}<em>人</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="network-left__pie">
                <div class="network-left__pie-wrap">
                    <Pie3DChart :data="driverPie" :distance="100" unit="" />
                    <div class="network-left__pie-center">
                        <strong>{{ formatNumber(driverPieTotal) }}</strong>
                        <span>驾驶员</span>
                    </div>
                </div>
                <ul class="network-left__pie-legend">
                    <li v-for="item in driverGroups" :key="item.name">
                        <i class="network-left__dot" :style="{ backgroundColor: item.color }" />
                        <span class="network-left__legend-name">{{ item.name }}</span>
                        <em>{{ formatNumber(item.value) }}</em>
                        <span class="network-left__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </ScreenPanel>

        <!-- 模块明细弹窗：企业 / 车辆 / 驾驶员数据分析 -->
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
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import NetworkDrill from './NetworkDrill'
import OnlineFreightIcon from '@/assets/page-two/online-freight.png'
import InternetVehicle from '@/assets/page-two/internet-company.png'
import DriverTotal from '@/assets/page-two/driver-total.png'
import {
    getNetworkDrivers,
    getNetworkDriversDetail,
    getNetworkEnterprises,
    getNetworkEnterprisesDetail,
    getNetworkVehicles,
    getNetworkVehiclesDetail
} from '@/api/screen/network'
import { pickData, toNum } from '../../../utils'

// 接口失败兜底 mock：区县企业数 / 车辆类型 / 驾驶员年龄段
const districtNames = ['海曙区', '鄞州区', '镇海区', '江北区', '北仑区', '奉化区', '余姚市', '慈溪市', '宁海县', '象山县']
const districtCounts = [12, 8, 43, 20, 28, 14, 10, 16, 9, 18]
const carNames = ['厢式货车', '重型货车', '轻型货车', '牵引车', '冷藏车']
const carCounts = [120, 80, 430, 200, 280]
const driverNames = ['25岁以下', '25-35岁', '35-45岁', '45-55岁', '55岁以上']
const driverCounts = [4700, 3500, 1050, 200, 100]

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

const districtGroups = createPieGroups(districtNames, districtCounts)
const carGroups = createPieGroups(carNames, carCounts)
const driverGroups = createPieGroups(driverNames, driverCounts)
const districtTotal = districtGroups.reduce((sum, item) => sum + item.value, 0)
const driverTotal = driverGroups.reduce((sum, item) => sum + item.value, 0)
// 网络运输专题·左侧：网络运输企业 / 车辆数据分析 / 驾驶员数据分析 三个模块；
// 三个模块均接 OpenAPI 卡片接口（overview 供面板统计卡与环图，detail 供下探弹窗），
// 接口失败或字段缺失时回落到本地 mock
export default {
    name: 'FreightNetworkLeft',
    components: { ScreenPanel, Pie3DChart, NetworkDrill },
    data() {
        return {
            OnlineFreightIcon,
            InternetVehicle,
            DriverTotal,
            // 模块明细弹窗：当前打开的模块 key + 接口明细数据
            drillVisible: false,
            drillTopic: '',
            drillSection: null,
            drillTabSections: {},
            // 接口批次版本：首次请求不带，之后沿用响应 meta.dataVersion 保证同屏同批次
            dataVersion: '',
            enterpriseTotal: districtTotal,
            enterpriseCount: districtNames.length,
            vehicleTotal: 21380,
            tankVehicleCount: 2380,
            boxVehicleCount: 1245,
            districtGroups,
            carGroups,
            driverTotal,
            driverGroups
        }
    },
    computed: {
        staffPie() {
            return this.districtGroups.map(item => ({
                name: item.name,
                value: item.value,
                rawValue: item.value,
                percent: item.percent,
                color: item.color
            }))
        },
        // 环图中心合计：随接口区县数据变化
        districtPieTotal() {
            return this.districtGroups.reduce((sum, item) => sum + toNum(item.value), 0)
        },
        carPie() {
            return this.carGroups.map(item => ({
                name: item.name,
                value: item.value,
                rawValue: item.value,
                percent: item.percent,
                color: item.color
            }))
        },
        // 环图中心合计：随接口车辆类型数据变化
        carPieTotal() {
            return this.carGroups.reduce((sum, item) => sum + toNum(item.value), 0)
        },
        driverPie() {
            return this.driverGroups.map(item => ({
                name: item.name,
                value: item.value,
                rawValue: item.value,
                percent: item.percent,
                color: item.color
            }))
        },
        // 环图中心合计：随接口驾驶员年龄段数据变化
        driverPieTotal() {
            return this.driverGroups.reduce((sum, item) => sum + toNum(item.value), 0)
        }
    },
    mounted() {
        this.loadEnterprises()
        this.loadVehicles()
        this.loadDrivers()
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
        // 网络货运企业总览：metrics → 两张统计卡，chart.data → 区县环图
        async loadEnterprises() {
            try {
                const res = await getNetworkEnterprises(this.apiParams())
                this.syncDataVersion(res)
                const data = pickData(res)
                if (data) this.applyEnterprises(data)
            } catch (err) {
                // 请求失败保持 mock 兜底，不阻塞面板渲染
                console.warn('[物畅其流] 网络货运企业总览接口请求失败', err)
            }
        },
        applyEnterprises(card) {
            const platform = this.cardMetric(card, '网络货运平台数')
            if (platform !== null) this.enterpriseTotal = platform
            const enterprises = this.cardMetric(card, '网络货运企业')
            if (enterprises !== null) this.enterpriseCount = enterprises
            const groups = this.cardGroups(card)
            if (groups) this.districtGroups = groups
        },
        // 车辆数据分析总览：三张统计卡 + 车辆类型环图
        async loadVehicles() {
            try {
                const res = await getNetworkVehicles(this.apiParams())
                this.syncDataVersion(res)
                const data = pickData(res)
                if (data) this.applyVehicles(data)
            } catch (err) {
                console.warn('[物畅其流] 网络货运车辆总览接口请求失败', err)
            }
        },
        applyVehicles(card) {
            const total = this.cardMetric(card, '平台车辆数')
            if (total !== null) this.vehicleTotal = total
            const inside = this.cardMetric(card, '宁波籍车辆数')
            if (inside !== null) this.tankVehicleCount = inside
            const outside = this.cardMetric(card, '市外车辆数')
            if (outside !== null) this.boxVehicleCount = outside
            const groups = this.cardGroups(card)
            if (groups) this.carGroups = groups
        },
        // 驾驶员数据分析总览：一张统计卡 + 年龄段环图
        async loadDrivers() {
            try {
                const res = await getNetworkDrivers(this.apiParams())
                this.syncDataVersion(res)
                const data = pickData(res)
                if (data) this.applyDrivers(data)
            } catch (err) {
                console.warn('[物畅其流] 网络货运驾驶员总览接口请求失败', err)
            }
        },
        applyDrivers(card) {
            const total = this.cardMetric(card, '平台实际承运人数')
            if (total !== null) this.driverTotal = total
            const groups = this.cardGroups(card)
            if (groups) this.driverGroups = groups
        },
        // 明细弹窗：先取 main 页签结构，再并行拉取各页签（s1/s2）明细
        async loadDrill(topic) {
            const fetcher = {
                enterprise: getNetworkEnterprisesDetail,
                vehicle: getNetworkVehiclesDetail,
                driver: getNetworkDriversDetail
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
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './networkLeft.scss';
</style>
