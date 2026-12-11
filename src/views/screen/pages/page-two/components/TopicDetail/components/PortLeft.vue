<template>
    <div class="port-left">
        <!-- 涉港企业：3 统计卡 + 区县企业分布柱图（点击模块打开下钻弹窗） -->
        <ScreenPanel title="涉港企业" fill class="port-left__drill" @click.native="enterpriseDrillVisible = true">
            <div class="port-left__cards port-left__cards--3">
                <div class="port-left__card">
                    <span class="port-left__card-icon"><img :src="truckIcon" alt=""></span>
                    <div class="port-left__card-info">
                        <span class="port-left__card-label">集卡企业数</span>
                        <div class="port-left__card-value">
                            {{ formatNumber(enterpriseCards.truck) }}<em>家</em>
                        </div>
                    </div>
                </div>
                <div class="port-left__card">
                    <span class="port-left__card-icon"><img :src="enterpriseIcon" alt=""></span>
                    <div class="port-left__card-info">
                        <span class="port-left__card-label">货代企业数</span>
                        <div class="port-left__card-value">
                            {{ formatNumber(enterpriseCards.forwarder) }}<em>家</em>
                        </div>
                    </div>
                </div>
                <div class="port-left__card">
                    <span class="port-left__card-icon is-sky"><img :src="waterEnterpriseIcon" alt=""></span>
                    <div class="port-left__card-info">
                        <span class="port-left__card-label">船代企业数</span>
                        <div class="port-left__card-value is-sky">
                            {{ formatNumber(enterpriseCards.agent) }}<em>家</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="port-left__subtitle">
                <i class="port-left__subtitle-bullet" />区县企业分布
                <!-- chart.seriesFilter 检测到时渲染系列切换下拉（点击阻止冒泡，避免误触面板下钻） -->
                <el-select
                    v-if="enterpriseFilter"
                    v-model="enterpriseFilterValue"
                    size="mini"
                    class="port-left__filter"
                    @click.native.stop
                >
                    <el-option
                        v-for="opt in enterpriseFilter.options"
                        :key="optionLabel(opt)"
                        :label="optionLabel(opt)"
                        :value="optionLabel(opt)"
                    />
                </el-select>
            </div>
            <EnterpriseCylinderBar
                class="port-left__chart"
                :names="districtNames"
                :series="enterpriseSeries"
                :max="enterpriseAxis.max"
                :interval="enterpriseAxis.step"
                :show-legend="false"
            />
        </ScreenPanel>

        <!-- 集卡车辆：3 统计卡 + 区县车辆分布柱图（点击模块打开下钻弹窗） -->
        <ScreenPanel title="集卡车辆" fill class="port-left__drill" @click.native="vehicleDrillVisible = true">
            <div class="port-left__cards port-left__cards--3">
                <div class="port-left__card">
                    <span class="port-left__card-icon"><img :src="cargoTruckIcon" alt=""></span>
                    <div class="port-left__card-info">
                        <span class="port-left__card-label">在册集卡数</span>
                        <div class="port-left__card-value">
                            {{ formatNumber(vehicleCards.registered) }}<em>辆</em>
                        </div>
                    </div>
                </div>
                <div class="port-left__card">
                    <span class="port-left__card-icon"><img :src="freightTruckIcon" alt=""></span>
                    <div class="port-left__card-info">
                        <span class="port-left__card-label">营运车数</span>
                        <div class="port-left__card-value">
                            {{ formatNumber(vehicleCards.operating) }}<em>辆</em>
                        </div>
                    </div>
                </div>
                <div class="port-left__card">
                    <span class="port-left__card-icon is-sky"><img :src="trafficCarsIcon" alt=""></span>
                    <div class="port-left__card-info">
                        <span class="port-left__card-label">新能源数</span>
                        <div class="port-left__card-value is-sky">
                            {{ formatNumber(vehicleCards.energy) }}<em>辆</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="port-left__subtitle">
                <i class="port-left__subtitle-bullet" />区县车辆分布
                <el-select
                    v-if="vehicleFilter"
                    v-model="vehicleFilterValue"
                    size="mini"
                    class="port-left__filter"
                    @click.native.stop
                >
                    <el-option
                        v-for="opt in vehicleFilter.options"
                        :key="optionLabel(opt)"
                        :label="optionLabel(opt)"
                        :value="optionLabel(opt)"
                    />
                </el-select>
            </div>
            <EnterpriseCylinderBar
                class="port-left__chart"
                :names="districtNames"
                :series="vehicleSeries"
                :max="vehicleAxis.max"
                :interval="vehicleAxis.step"
                :show-legend="false"
            />
        </ScreenPanel>

        <!-- 从业人员：3 统计卡 + 3D 环图（点击模块打开下钻弹窗） -->
        <ScreenPanel title="从业人员" fill class="port-left__drill" @click.native="staffDrillVisible = true">
            <div class="port-left__cards port-left__cards--3">
                <div class="port-left__card">
                    <span class="port-left__card-icon"><i class="el-icon-user" /></span>
                    <div class="port-left__card-info">
                        <span class="port-left__card-label">从业人员</span>
                        <div class="port-left__card-value">
                            {{ formatNumber(staffCards.total) }}<em>人</em>
                        </div>
                    </div>
                </div>
                <div class="port-left__card">
                    <span class="port-left__card-icon"><i class="el-icon-s-custom" /></span>
                    <div class="port-left__card-info">
                        <span class="port-left__card-label">集卡驾驶员</span>
                        <div class="port-left__card-value">
                            {{ formatNumber(staffCards.driver) }}<em>人</em>
                        </div>
                    </div>
                </div>
                <div class="port-left__card">
                    <span class="port-left__card-icon is-sky"><i class="el-icon-house" /></span>
                    <div class="port-left__card-info">
                        <span class="port-left__card-label">场地作业人员</span>
                        <div class="port-left__card-value is-sky">
                            {{ formatNumber(staffCards.field) }}<em>人</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="port-left__pie">
                <div class="port-left__pie-wrap">
                    <Pie3DChart :data="staffPie" :distance="100" unit="" />
                    <div class="port-left__pie-center">
                        <strong>{{ formatNumber(staffCards.total) }}</strong>
                        <span>合计</span>
                    </div>
                </div>
                <ul class="port-left__pie-legend">
                    <li v-for="item in staffPie" :key="item.name">
                        <i class="port-left__dot" :style="{ backgroundColor: item.color }" />
                        <span class="port-left__legend-name">{{ item.name }}</span>
                        <em>{{ formatNumber(item.rawValue) }}人</em>
                        <span class="port-left__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </ScreenPanel>

        <!-- 模块一级下钻弹窗：点击对应模块打开，dataVersion 用于详情接口连续下钻 -->
        <PortEnterpriseDrill :visible.sync="enterpriseDrillVisible" :data-version="enterpriseDataVersion" />
        <PortVehicleDrill :visible.sync="vehicleDrillVisible" :data-version="vehicleDataVersion" />
        <PortStaffDrill :visible.sync="staffDrillVisible" :data-version="staffDataVersion" />
    </div>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import PortEnterpriseDrill from './PortDrill/PortEnterpriseDrill-miss'
import PortVehicleDrill from './PortDrill/PortVehicleDrill-miss'
import PortStaffDrill from './PortDrill/PortStaffDrill-miss'
import { getContainerEnterpriseOverview, getContainerVehicleOverview, getContainerPractitionerOverview } from '@/api/screen/port-container-miss'
import { detectSeriesFilter, optionLabel, filterChartSeries } from './PortDrill/shared-miss'
import { toNum } from '@/views/screen/pages/page-two/utils'
import truckIcon from '@/assets/page-two/icon-truck.png'
import enterpriseIcon from '@/assets/page-two/enterprise-building.png'
import waterEnterpriseIcon from '@/assets/page-two/water-enterprise.png'
import cargoTruckIcon from '@/assets/page-two/cargo-truck.png'
import freightTruckIcon from '@/assets/page-two/freight-truck.png'
import trafficCarsIcon from '@/assets/page-two/traffic-cars.png'

// 3D 环图配色：接口饼图数据按顺序取色
const PIE_COLORS = ['#2D7CFF', '#FF8A3D', '#1B63D9', '#17C0BC', '#8B72E8', '#5AA0FF']

// 涉港集卡专题·左侧：涉港企业 / 集卡车辆 / 从业人员 三个模块；
// 图表复用危险运输专题同款（EnterpriseCylinderBar 柱图 / Pie3DChart 3D 环图）；
// 总览接口对接：接口成功后填充，无数据/请求失败显示 0/空态（无假数据兜底）
export default {
    name: 'FreightPortLeft',
    components: { ScreenPanel, Pie3DChart, EnterpriseCylinderBar, PortEnterpriseDrill, PortVehicleDrill, PortStaffDrill },
    data() {
        return {
            truckIcon,
            enterpriseIcon,
            waterEnterpriseIcon,
            cargoTruckIcon,
            freightTruckIcon,
            trafficCarsIcon,
            districtNames: [],
            enterpriseCards: { truck: 0, forwarder: 0, agent: 0 },
            vehicleCards: { registered: 0, operating: 0, energy: 0 },
            staffCards: { total: 0, driver: 0, field: 0 },
            // 区县柱图完整系列 + seriesFilter（检测到才渲染下拉，选中项无对应系列显示空态）
            enterpriseSeriesList: [],
            enterpriseFilter: null,
            enterpriseFilterValue: '',
            vehicleSeriesList: [],
            vehicleFilter: null,
            vehicleFilterValue: '',
            staffGroups: [],
            // 各模块总览 meta.dataVersion（连续下钻时原样回传给详情接口）
            enterpriseDataVersion: '',
            vehicleDataVersion: '',
            staffDataVersion: '',
            // 模块一级下钻弹窗显隐
            enterpriseDrillVisible: false,
            vehicleDrillVisible: false,
            staffDrillVisible: false
        }
    },
    computed: {
        // 区县柱图系列：seriesFilter 选中项命中同名系列，无命中显示空态
        enterpriseSeries() {
            const active = filterChartSeries(this.enterpriseSeriesList, this.enterpriseFilter, this.enterpriseFilterValue)
            return [{ name: active.name || '企业数', data: active.data, color: '#2D87FF' }]
        },
        vehicleSeries() {
            const active = filterChartSeries(this.vehicleSeriesList, this.vehicleFilter, this.vehicleFilterValue)
            return [{ name: active.name || '车辆数', data: active.data, color: '#2D87FF' }]
        },
        // 柱图纵轴按数据自适应：4 等分向上取整
        enterpriseAxis() {
            const counts = this.enterpriseSeries[0].data
            const step = Math.max(Math.ceil(Math.max(...(counts.length ? counts : [0])) / 4), 1)
            return { step, max: step * 4 }
        },
        vehicleAxis() {
            const counts = this.vehicleSeries[0].data
            const step = Math.max(Math.ceil(Math.max(...(counts.length ? counts : [0])) / 4), 1)
            return { step, max: step * 4 }
        },
        // 3D 环图数据 + 图例百分比（合计按构成求和）
        staffPie() {
            const total = this.staffGroups.reduce((sum, item) => sum + item.value, 0)
            return this.staffGroups.map((item, index) => ({
                name: item.name,
                value: item.value,
                rawValue: item.value,
                percent: total ? (item.value / total * 100).toFixed(1) : '0.0',
                color: item.color || PIE_COLORS[index % PIE_COLORS.length]
            }))
        }
    },
    mounted() {
        this.loadEnterpriseOverview()
        this.loadVehicleOverview()
        this.loadStaffOverview()
    },
    methods: {
        // 模板内使用的共享工具（Vue2 模板需 methods 显式注册）
        optionLabel,
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        },
        // 按显示名称取指标值（缺失 → null）
        findMetric(metrics, label) {
            const hit = (metrics || []).find(item => item.label === label)
            return hit ? hit.value : null
        },
        // 区县分布柱图数据覆盖：chart.x → 横轴、series + seriesFilter → 系列下拉切换（缺失不覆盖）
        applyDistrictChart(chart, key) {
            const safe = chart || {}
            if (Array.isArray(safe.x) && safe.x.length) this.districtNames = safe.x
            const filter = detectSeriesFilter(safe)
            const series = Array.isArray(safe.series) ? safe.series : []
            if (key === 'enterprise') {
                this.enterpriseFilter = filter
                this.enterpriseFilterValue = filter ? optionLabel(filter.options[0]) : ''
                this.enterpriseSeriesList = series
            } else if (key === 'vehicle') {
                this.vehicleFilter = filter
                this.vehicleFilterValue = filter ? optionLabel(filter.options[0]) : ''
                this.vehicleSeriesList = series
            }
        },
        // 涉港企业总览：3 统计卡 + 区县企业分布柱图
        loadEnterpriseOverview() {
            getContainerEnterpriseOverview().then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    // 无数据：统计卡显示 0，图表置空
                    this.enterpriseCards = { truck: 0, forwarder: 0, agent: 0 }
                    this.enterpriseSeriesList = []
                    this.enterpriseFilter = null
                    this.enterpriseFilterValue = ''
                    return
                }
                const data = (res && res.data) || {}
                this.enterpriseDataVersion = (res.meta && res.meta.dataVersion) || ''
                const metrics = data.metrics || data.kv || []
                this.enterpriseCards = {
                    truck: toNum(this.findMetric(metrics, '集卡企业数'), 0),
                    forwarder: toNum(this.findMetric(metrics, '货代企业数'), 0),
                    agent: toNum(this.findMetric(metrics, '船代企业数'), 0)
                }
                this.applyDistrictChart(data.chart, 'enterprise')
            }).catch(() => {}) // 失败静默显示空态
        },
        // 集卡车辆总览：3 统计卡 + 区县集卡分布柱图
        loadVehicleOverview() {
            getContainerVehicleOverview().then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.vehicleCards = { registered: 0, operating: 0, energy: 0 }
                    this.vehicleSeriesList = []
                    this.vehicleFilter = null
                    this.vehicleFilterValue = ''
                    return
                }
                const data = (res && res.data) || {}
                this.vehicleDataVersion = (res.meta && res.meta.dataVersion) || ''
                const metrics = data.metrics || data.kv || []
                this.vehicleCards = {
                    registered: toNum(this.findMetric(metrics, '涉港集卡数'), 0),
                    operating: toNum(this.findMetric(metrics, '油车数'), 0),
                    energy: toNum(this.findMetric(metrics, '新能源数'), 0)
                }
                this.applyDistrictChart(data.chart, 'vehicle')
            }).catch(() => {}) // 失败静默显示空态
        },
        // 从业人员总览：3 统计卡 + 从业人员构成 3D 环图
        loadStaffOverview() {
            getContainerPractitionerOverview().then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.staffCards = { total: 0, driver: 0, field: 0 }
                    this.staffGroups = []
                    return
                }
                const data = (res && res.data) || {}
                this.staffDataVersion = (res.meta && res.meta.dataVersion) || ''
                const metrics = data.metrics || data.kv || []
                this.staffCards = {
                    total: toNum(this.findMetric(metrics, '从业人员数'), 0),
                    driver: toNum(this.findMetric(metrics, '集卡驾驶员'), 0),
                    field: toNum(this.findMetric(metrics, '堆场作业人员'), 0)
                }
                // 从业人员构成：接口 data [{name, value}] 按顺序取配色（单系列结构，不接入 seriesFilter 切换）
                const chart = data.chart || {}
                if (Array.isArray(chart.data) && chart.data.length) {
                    this.staffGroups = chart.data.map((item, index) => ({
                        name: item.name,
                        value: toNum(item.value, 0),
                        color: PIE_COLORS[index % PIE_COLORS.length]
                    }))
                }
            }).catch(() => {}) // 失败静默显示空态
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portLeft.scss';
</style>
