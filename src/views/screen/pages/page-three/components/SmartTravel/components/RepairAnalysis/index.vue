<template>
    <ScreenModule title="机动车维修企业分析">
        <template #extra>
            <ScreenFilterBar class="repair-analysis__filters">
                <el-select v-model="city" size="mini" popper-class="screen-select-dropdown" class="repair-analysis__select">
                    <el-option v-for="item in cityOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <ScreenSegmenter
                    v-model="dataType"
                    :options="dataTypeOptions"
                    variant="flat"
                    track-bg="#fff"
                    track-border="1px solid #BCDAFF"
                    track-radius="4px"
                    track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                    class="repair-analysis__data-tabs"
                />
            </ScreenFilterBar>
        </template>

        <div class="repair-analysis__summary">
            <div class="repair-analysis__total is-clickable" @click="$emit('open-list')">
                <span class="repair-analysis__label">{{ total.label }}</span>
                <div class="repair-analysis__total-value">
                    {{ total.value }}<em>{{ total.unit }}</em>
                </div>
                <span class="repair-analysis__sample">{{ total.sampleLabel }} <b>{{ total.sampleValue }}</b>{{ total.sampleUnit }}</span>
            </div>

            <div class="repair-analysis__levels">
                <div class="repair-analysis__bar">
                    <i
                        v-for="item in levels"
                        :key="item.key"
                        :style="{ flex: item.value, backgroundColor: item.color }"
                    />
                </div>
                <ul class="repair-analysis__legend">
                    <li v-for="item in levels" :key="item.key">
                        <span class="repair-analysis__legend-label">
                            <i class="repair-analysis__dot" :style="{ backgroundColor: item.color }" />
                            {{ item.label }}
                        </span>
                        <em>{{ item.value }}<small>家</small></em>
                    </li>
                </ul>
            </div>
        </div>

        <div class="repair-analysis__subhead">
            <ScreenSegmenter
                v-model="chartType"
                :options="chartOptions"
                variant="flat"
                track-bg="#fff"
                track-border="1px solid #BCDAFF"
                track-radius="4px"
                track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                class="repair-analysis__chart-tabs"
            />
            <ScreenFilterBar
                v-if="chartType === 'trend' || (dataType === 'vehicle' && chartType === 'vehicleType')"
                class="repair-analysis__period-bar"
            >
                <ScreenDatePicker
                    v-if="dataType === 'vehicle' && chartType === 'vehicleType'"
                    v-model="vehicleMonth"
                    type="month"
                    format="yyyy年M月"
                    :clearable="false"
                    :editable="false"
                    class="repair-analysis__month"
                />
                <!-- 仅数量趋势图提供「月度/年度」下拉；危废类型统计为构成饼图，不随周期切换 -->
                <el-select v-else v-model="period" size="mini" popper-class="screen-select-dropdown" class="repair-analysis__period">
                    <el-option label="月度" value="month" />
                    <el-option label="年度" value="year" />
                </el-select>
            </ScreenFilterBar>
        </div>

        <div v-if="chartType === 'trend'" class="repair-analysis__trend">
            <RepairTrendChart :values="trend" :months="trendLabels" fit-axis :show-label="false" height="100%" />
        </div>
        <div v-else class="repair-analysis__waste">
            <div class="repair-analysis__waste-chart">
                <Pie3DChart :data="pieData" :distance="120" :unit="pieUnit" />
            </div>
            <ul class="repair-analysis__waste-legend">
                <li v-for="item in pieLegend" :key="item.name">
                    <i class="repair-analysis__waste-dot" :style="{ backgroundColor: item.color }" />
                    <span class="repair-analysis__waste-name">{{ item.name }}</span>
                    <em>{{ item.value }}<small>{{ item.unit }}</small></em>
                    <span class="repair-analysis__waste-percent">{{ item.percent }}</span>
                </li>
            </ul>
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenFilterBar, ScreenModule, ScreenSegmenter, ScreenDatePicker } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import RepairTrendChart from '../RepairTrendChart'
import {
    repairVehicleTypes
} from './data'
import { getCurrentMonth, getCurrentYear } from '@/views/screen/utils/date'
import {
    loadRepairEnterprises,
    loadRepairEnterpriseTrend,
    loadRepairVehicleTrend,
    loadRepairVehicleTypes
} from '../../../../travel/query'

export default {
    name: 'RepairAnalysis',
    components: { ScreenFilterBar, ScreenModule, ScreenSegmenter, ScreenDatePicker, Pie3DChart, RepairTrendChart },
    data() {
        return {
            dataType: 'enterprise',
            dataTypeOptions: [
                { value: 'enterprise', label: '汽修企业数' },
                { value: 'vehicle', label: '维修车辆数' }
            ],
            enterpriseData: {
                total: { label: '维修企业总数', value: '-', unit: '家', sampleLabel: '样板店', sampleValue: '-', sampleUnit: '家' },
                levels: [],
                trend: [],
                trendLabels: [],
                pie: [],
                pieUnit: '吨',
                chartOptions: [
                    { value: 'waste', label: '危废类型统计' },
                    { value: 'trend', label: '数量趋势图' }
                ]
            },
            vehicleData: {
                trend: [],
                trendLabels: [],
                pie: repairVehicleTypes,
                pieUnit: '辆次',
                chartOptions: [
                    { value: 'trend', label: '数量趋势图' },
                    { value: 'vehicleType', label: '维修车辆类型' }
                ]
            },
            chartType: 'trend',
            city: 'all',
            vehicleMonth: getCurrentMonth(),
            vehicleMonthAligning: false,
            vehicleMonthAligned: false,
            period: 'month',
            trendRequestId: 0,
            cityOptions: [
                { label: '全大市', value: 'all' },
                { label: '海曙区', value: 'haishu' },
                { label: '江北区', value: 'jiangbei' }
            ]
        }
    },
    computed: {
        // 页签、图表类型与周期任一变化都视为一次趋势查询口径切换
        trendQuery() {
            return `${this.dataType}|${this.chartType}|${this.period}`
        },
        currentData() {
            return this.dataType === 'vehicle' ? this.vehicleData : this.enterpriseData
        },
        total() {
            // 汇总行固定为维修企业口径（含样板店数），不随「汽修企业数/维修车辆数」页签切换
            return this.enterpriseData.total
        },
        levels() {
            return this.enterpriseData.levels
        },
        trend() {
            return this.currentData.trend
        },
        trendLabels() {
            const labels = this.currentData.trendLabels
            const list = labels && labels.length ? labels : ['1月', '2月', '3月', '4月', '5月', '6月', '7月']
            // 仿照从业人员月度趋势：批次月份 2026-11 显示为 11月
            return list.map(label => {
                const matched = String(label || '').match(/(?:^|-)(0?[1-9]|1[0-2])$/)
                return matched ? `${Number(matched[1])}月` : String(label)
            })
        },
        pieData() {
            return this.currentData.pie
        },
        pieUnit() {
            return this.currentData.pieUnit
        },
        chartOptions() {
            return this.currentData.chartOptions
        },
        pieLegend() {
            const total = this.pieData.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
            return this.pieData.map(item => ({
                ...item,
                percent: item.share || (total ? `${((Number(item.value) || 0) / total * 100).toFixed(1)}%` : '-')
            }))
        }
    },
    watch: {
        dataType(value) {
            this.chartType = 'trend'
            if (value === 'vehicle') this.loadVehiclePie()
        },
        chartType(value) {
            // 维修车辆数-维修车辆类型：联动日期组件为月份选择器，切到该视图时按当前月份加载
            if (this.dataType === 'vehicle' && value === 'vehicleType') this.loadVehiclePie()
        },
        // 仅数量趋势图随「月度/年度」下拉联动；危废类型统计等饼图不随周期切换
        trendQuery() {
            if (this.chartType === 'trend') this.loadTrend()
        },
        vehicleMonth() {
            // 程序自动对齐到数据批次月份时不再触发重复请求
            if (this.vehicleMonthAligning) return
            this.loadVehiclePie()
        }
    },
    created() {
        this.load()
    },
    methods: {
        async load() {
            const data = await loadRepairEnterprises(getCurrentYear(), this.period).catch(() => null)
            const total = {
                label: '维修企业总数',
                value: data ? data.total : '-',
                unit: '家',
                sampleLabel: '样板店',
                sampleValue: data ? data.sample : '-',
                sampleUnit: '家'
            }
            this.enterpriseData = {
                ...this.enterpriseData,
                total,
                levels: data ? data.levels : [],
                trend: data ? data.trend : [],
                trendLabels: data ? data.trendLabels : [],
                pie: data ? data.wasteTypes : []
            }
        },
        // 数量趋势图单独刷新：月度返回所选年度近几个月，年度返回逐年企业数/维修辆次
        async loadTrend() {
            const id = ++this.trendRequestId
            const loader = this.dataType === 'vehicle' ? loadRepairVehicleTrend : loadRepairEnterpriseTrend
            const result = await loader(getCurrentYear(), this.period).catch(() => null)
            if (!result || id !== this.trendRequestId) return
            const patch = { trend: result.trend, trendLabels: result.trendLabels }
            if (this.dataType === 'vehicle') {
                this.vehicleData = { ...this.vehicleData, ...patch }
            } else {
                this.enterpriseData = { ...this.enterpriseData, ...patch }
            }
        },
        async loadVehiclePie() {
            const result = await loadRepairVehicleTypes(this.vehicleMonth).catch(() => null)
            if (!result) return
            // 首次进入时默认月份可能没有快照批次，对齐到年内最新有数据的月份
            // （与学时阶段申报口径一致）；之后用户自选空月份则正常留白。
            if (!this.vehicleMonthAligned && !result.types.length && result.latest && result.latest !== this.vehicleMonth) {
                this.vehicleMonthAligned = true
                this.vehicleMonthAligning = true
                this.vehicleMonth = result.latest
                this.$nextTick(() => {
                    this.vehicleMonthAligning = false
                })
                return
            }
            this.vehicleMonthAligned = true
            this.vehicleData = {
                ...this.vehicleData,
                pie: result.types
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
