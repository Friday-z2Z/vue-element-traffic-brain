<template>
    <div class="port-right">
        <!-- 集卡供需运行：3 小统计 + 月度货运量面积折线（点击模块打开下钻弹窗） -->
        <ScreenPanel title="集卡供需运行" fill class="port-right__drill" @click.native="supplyDrillVisible = true">
            <template #extra>
                <span class="port-right__extra-title">各运输方式年度货运量对比</span>
            </template>
            <div class="port-right__cards port-right__cards--3">
                <div class="port-right__card">
                    <span class="port-right__card-icon"><i class="el-icon-coin" /></span>
                    <div class="port-right__card-info">
                        <span class="port-right__card-label">集卡运价指数</span>
                        <div class="port-right__card-value">
                            {{ supplyCards.priceIndex }}<em>点</em>
                        </div>
                    </div>
                </div>
                <div class="port-right__card">
                    <span class="port-right__card-icon"><img :src="cargoBoxIcon" alt=""></span>
                    <div class="port-right__card-info">
                        <span class="port-right__card-label">堆场空箱率</span>
                        <div class="port-right__card-value">
                            {{ supplyCards.emptyRate }}<em>%</em>
                        </div>
                    </div>
                </div>
                <div class="port-right__card">
                    <span class="port-right__card-icon is-sky"><img :src="waterPortIcon" alt=""></span>
                    <div class="port-right__card-info">
                        <span class="port-right__card-label">进出港趟次</span>
                        <div class="port-right__card-value is-sky">
                            {{ formatNumber(supplyCards.throughput) }}<em>趟</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="port-right__chart-head">
                <span class="port-right__chart-unit">点</span>
                <span class="port-right__chart-legend">{{ supplyChartTitle }}</span>
                <!-- chart.seriesFilter 检测到时渲染系列切换下拉（点击阻止冒泡，避免误触面板下钻） -->
                <el-select
                    v-if="supplyFilter"
                    v-model="supplyFilterValue"
                    size="mini"
                    class="port-right__filter"
                    @click.native.stop
                >
                    <el-option
                        v-for="opt in supplyFilter.options"
                        :key="optionLabel(opt)"
                        :label="optionLabel(opt)"
                        :value="optionLabel(opt)"
                    />
                </el-select>
            </div>
            <CruiseTaxiAreaChart
                class="port-right__chart"
                name="运价指数"
                :labels="monthLabels"
                :values="priceTrend"
                line-color="#2D7CFF"
                dark-color="#1B63D9"
                area-from="rgba(45, 124, 255, 0.28)"
                area-to="rgba(45, 124, 255, 0.02)"
                :show-label="false"
            />
        </ScreenPanel>

        <ScreenPanel title="提箱效率" fill class="port-right__drill" @click.native="pickupDrillVisible = true">
            <template #extra>
                <span class="port-right__extra-title">公路/水路年度周转量对比</span>
            </template>
            <div class="port-right__cards">
                <div class="port-right__card">
                    <span class="port-right__card-icon"><img :src="expressVolumeIcon" alt=""></span>
                    <div class="port-right__card-info">
                        <span class="port-right__card-label">今日提箱总量</span>
                        <div class="port-right__card-value">
                            {{ formatNumber(efficiencyCards.total) }}<em>单</em>
                        </div>
                    </div>
                </div>
                <div class="port-right__card">
                    <span class="port-right__card-icon is-sky"><img :src="tripCalendarIcon" alt=""></span>
                    <div class="port-right__card-info">
                        <span class="port-right__card-label">平均提箱时长</span>
                        <div class="port-right__card-value is-sky">
                            {{ efficiencyCards.avgDuration }}<em>小时</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="port-right__chart-head">
                <span class="port-right__chart-unit">单</span>
                <span class="port-right__chart-legend">入港预约→提箱时长分布（单）</span>
                <el-select
                    v-if="durationFilter"
                    v-model="durationFilterValue"
                    size="mini"
                    class="port-right__filter"
                    @click.native.stop
                >
                    <el-option
                        v-for="opt in durationFilter.options"
                        :key="optionLabel(opt)"
                        :label="optionLabel(opt)"
                        :value="optionLabel(opt)"
                    />
                </el-select>
            </div>
            <EnterpriseCylinderBar
                class="port-right__chart"
                :names="durationNames"
                :series="durationSeries"
                :max="durationAxis.max"
                :interval="durationAxis.step"
                :show-legend="false"
                :show-label="false"
            />
        </ScreenPanel>

        <ScreenPanel title="安全预警监测" fill class="port-right__drill" @click.native="safetyDrillVisible = true">
            <div class="port-right__alerts">
                <div class="port-right__alert is-blue">
                    <span class="port-right__alert-icon"><i class="el-icon-document-checked" /></span>
                    <div class="port-right__alert-info">
                        <span class="port-right__alert-label">经营资质预警</span>
                        <div class="port-right__alert-value">
                            {{ alertCards.qualification }}<em>条</em>
                        </div>
                    </div>
                </div>
                <div class="port-right__alert is-red">
                    <span class="port-right__alert-icon"><i class="el-icon-warning" /></span>
                    <div class="port-right__alert-info">
                        <span class="port-right__alert-label">违规营运行为预警</span>
                        <div class="port-right__alert-value">
                            {{ alertCards.violation }}<em>条</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="port-right__subtitle">
                <el-divider content-position="center">违规营运行为预警构成</el-divider>
                <el-select
                    v-if="safetyFilter"
                    v-model="safetyFilterValue"
                    size="mini"
                    class="port-right__filter port-right__filter--absolute"
                    @click.native.stop
                >
                    <el-option
                        v-for="opt in safetyFilter.options"
                        :key="optionLabel(opt)"
                        :label="optionLabel(opt)"
                        :value="optionLabel(opt)"
                    />
                </el-select>
            </div>
            <ul class="port-right__rank">
                <li
                    v-for="(item, index) in violationRows"
                    :key="item.label"
                    class="port-right__rank-row"
                >
                    <span :class="['port-right__rank-badge', `is-${item.tone}`]">
                        <i :class="item.icon" />
                    </span>
                    <span class="port-right__rank-name">{{ item.label }}</span>
                    <span class="port-right__rank-track">
                        <i :class="`is-${item.tone}`" :style="barGrowStyle(item.barWidth, index)" />
                    </span>
                    <strong class="port-right__rank-value">{{ item.value }}<em>条</em></strong>
                </li>
            </ul>
        </ScreenPanel>

        <PortSupplyDrill :visible.sync="supplyDrillVisible" :data-version="supplyDataVersion" />
        <PortPickupDrill :visible.sync="pickupDrillVisible" :data-version="pickupDataVersion" />
        <PortSafetyDrill :visible.sync="safetyDrillVisible" :data-version="safetyDataVersion" />
    </div>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import CruiseTaxiAreaChart from '@/views/screen/pages/page-three/components/TopicDetail/components/CruiseTaxiAreaChart'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import PortSupplyDrill from './PortDrill/PortSupplyDrill-miss'
import PortPickupDrill from './PortDrill/PortPickupDrill-miss'
import PortSafetyDrill from './PortDrill/PortSafetyDrill-miss'
import { getContainerSupplyOverview, getContainerPickupOverview, getContainerSafetyOverview } from '@/api/screen/port-container-miss'
import { detectSeriesFilter, optionLabel, filterChartSeries } from './PortDrill/shared-miss'
import { toNum } from '@/views/screen/pages/page-two/utils'
import cargoBoxIcon from '@/assets/page-two/cargo-box.png'
import waterPortIcon from '@/assets/page-two/water-port.png'
import expressVolumeIcon from '@/assets/page-two/express-volume.png'
import tripCalendarIcon from '@/assets/page-two/trip-calendar.png'

// 违规构成排名行附加样式：色调/图标按序取用（接口只提供名称与数值）
const RANK_META = [
    { tone: 'red', icon: 'el-icon-odometer' },
    { tone: 'orange', icon: 'el-icon-timer' },
    { tone: 'purple', icon: 'el-icon-position' },
    { tone: 'blue', icon: 'el-icon-link' }
]

export default {
    name: 'FreightPortRight',
    components: { ScreenPanel, CruiseTaxiAreaChart, EnterpriseCylinderBar, PortSupplyDrill, PortPickupDrill, PortSafetyDrill },
    mixins: [BarGrowInMixin],
    data() {
        return {
            cargoBoxIcon,
            waterPortIcon,
            expressVolumeIcon,
            tripCalendarIcon,
            monthLabels: [],
            supplyChartTitle: '近12个月集卡运价指数（2024年=100）',
            supplyCards: { priceIndex: 0, emptyRate: 0, throughput: 0 },
            efficiencyCards: { total: 0, avgDuration: 0 },
            durationNames: [],
            // 图表完整系列 + seriesFilter（检测到才渲染下拉，选中项无对应系列显示空态）
            supplySeriesList: [],
            supplyFilter: null,
            supplyFilterValue: '',
            durationSeriesList: [],
            durationFilter: null,
            durationFilterValue: '',
            violationNames: [],
            safetySeriesList: [],
            safetyFilter: null,
            safetyFilterValue: '',
            alertCards: { qualification: 0, violation: 0 },
            // 各模块总览 meta.dataVersion（连续下钻时原样回传给详情接口）
            supplyDataVersion: '',
            pickupDataVersion: '',
            safetyDataVersion: '',
            // 模块一级下钻弹窗显隐
            supplyDrillVisible: false,
            pickupDrillVisible: false,
            safetyDrillVisible: false
        }
    },
    computed: {
        // 近12个月运价指数折线：seriesFilter 选中项命中同名系列，无命中显示空态
        priceTrend() {
            return filterChartSeries(this.supplySeriesList, this.supplyFilter, this.supplyFilterValue).data
        },
        // 提箱时长分布柱图系列
        durationSeries() {
            const active = filterChartSeries(this.durationSeriesList, this.durationFilter, this.durationFilterValue)
            return [{ name: active.name || '提箱量', data: active.data, color: '#2D87FF' }]
        },
        // 柱图纵轴按数据自适应：4 等分向上取整
        durationAxis() {
            const counts = this.durationSeries[0].data
            const step = Math.max(Math.ceil(Math.max(...(counts.length ? counts : [0])) / 4), 1)
            return { step, max: step * 4 }
        },
        // 违规构成列表：seriesFilter 选中项命中同名系列，无命中显示空态（色调/图标按序取用）
        violationList() {
            const counts = filterChartSeries(this.safetySeriesList, this.safetyFilter, this.safetyFilterValue).data
            return this.violationNames.map((name, index) => ({
                label: name,
                value: toNum(counts[index], 0),
                tone: RANK_META[index % RANK_META.length].tone,
                icon: RANK_META[index % RANK_META.length].icon
            }))
        },
        // 进度条宽度按数值占比
        violationRows() {
            const max = this.violationList.length ? Math.max(...this.violationList.map(item => item.value)) : 0
            return this.violationList.map(item => ({
                ...item,
                barWidth: max ? Math.round((item.value / max) * 100) : 0
            }))
        }
    },
    mounted() {
        this.loadSupplyOverview()
        this.loadPickupOverview()
        this.loadSafetyOverview()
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
        // 集卡供需运行总览：3 统计卡 + 近12个月集卡运价指数折线
        loadSupplyOverview() {
            getContainerSupplyOverview().then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.supplyCards = { priceIndex: 0, emptyRate: 0, throughput: 0 }
                    this.supplySeriesList = []
                    this.supplyFilter = null
                    this.supplyFilterValue = ''
                    return
                }
                const data = (res && res.data) || {}
                this.supplyDataVersion = (res.meta && res.meta.dataVersion) || ''
                const metrics = data.metrics || data.kv || []
                this.supplyCards = {
                    priceIndex: toNum(this.findMetric(metrics, '集卡运价指数'), 0),
                    emptyRate: toNum(this.findMetric(metrics, '堆场空箱率'), 0),
                    throughput: toNum(this.findMetric(metrics, '进出港趟次'), 0)
                }
                // 运价指数折线：chart.x → 横轴、series + seriesFilter → 系列下拉切换
                const chart = data.chart || {}
                this.supplyFilter = detectSeriesFilter(chart)
                this.supplyFilterValue = this.supplyFilter ? optionLabel(this.supplyFilter.options[0]) : ''
                if (Array.isArray(chart.x) && chart.x.length) this.monthLabels = chart.x
                this.supplySeriesList = Array.isArray(chart.series) ? chart.series : []
            }).catch(() => {}) // 失败静默显示空态
        },
        // 提箱效率总览：2 统计卡 + 提箱时长分布柱图
        loadPickupOverview() {
            getContainerPickupOverview().then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.efficiencyCards = { total: 0, avgDuration: 0 }
                    this.durationSeriesList = []
                    this.durationFilter = null
                    this.durationFilterValue = ''
                    return
                }
                const data = (res && res.data) || {}
                this.pickupDataVersion = (res.meta && res.meta.dataVersion) || ''
                const metrics = data.metrics || data.kv || []
                this.efficiencyCards = {
                    total: toNum(this.findMetric(metrics, '今日提箱单量'), 0),
                    avgDuration: toNum(this.findMetric(metrics, '平均提箱时长'), 0)
                }
                // 提箱时长分布：chart.x → 横轴、series + seriesFilter → 系列下拉切换
                const chart = data.chart || {}
                this.durationFilter = detectSeriesFilter(chart)
                this.durationFilterValue = this.durationFilter ? optionLabel(this.durationFilter.options[0]) : ''
                if (Array.isArray(chart.x) && chart.x.length) this.durationNames = chart.x
                this.durationSeriesList = Array.isArray(chart.series) ? chart.series : []
            }).catch(() => {}) // 失败静默显示空态
        },
        // 安全预警监测总览：2 预警卡 + 违规营运行为预警构成排名
        loadSafetyOverview() {
            getContainerSafetyOverview().then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.alertCards = { qualification: 0, violation: 0 }
                    this.violationNames = []
                    this.safetySeriesList = []
                    this.safetyFilter = null
                    this.safetyFilterValue = ''
                    return
                }
                const data = (res && res.data) || {}
                this.safetyDataVersion = (res.meta && res.meta.dataVersion) || ''
                const metrics = data.metrics || data.kv || []
                this.alertCards = {
                    qualification: toNum(this.findMetric(metrics, '经营资质预警'), 0),
                    violation: toNum(this.findMetric(metrics, '违规营运行为预警'), 0)
                }
                // 违规构成排名：chart.x → 名称、series + seriesFilter → 系列下拉切换，色调/图标按序取用
                const chart = data.chart || {}
                this.safetyFilter = detectSeriesFilter(chart)
                this.safetyFilterValue = this.safetyFilter ? optionLabel(this.safetyFilter.options[0]) : ''
                if (Array.isArray(chart.x)) this.violationNames = chart.x
                this.safetySeriesList = Array.isArray(chart.series) ? chart.series : []
            }).catch(() => {}) // 失败静默显示空态
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portRight.scss';
</style>
