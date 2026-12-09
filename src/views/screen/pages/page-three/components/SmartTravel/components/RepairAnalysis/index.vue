<template>
    <ScreenModule title="机动车维修企业分析">
        <template #extra>
            <ScreenFilterBar class="repair-analysis__filters">
                <el-select v-model="city" size="mini" popper-class="screen-select-dropdown" class="repair-analysis__select">
                    <el-option v-for="item in cityOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <ScreenDatePicker v-model="year" type="year" :clearable="false" :editable="false" class="repair-analysis__select" />
            </ScreenFilterBar>
        </template>

        <div class="repair-analysis__data-tabs-row">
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
        </div>

        <div class="repair-analysis__summary">
            <div class="repair-analysis__total">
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
            <ScreenFilterBar class="repair-analysis__period-bar">
                <el-select v-model="period" size="mini" popper-class="screen-select-dropdown" class="repair-analysis__period">
                    <el-option label="月度" value="month" />
                    <el-option label="年度" value="year" />
                </el-select>
            </ScreenFilterBar>
        </div>

        <div v-if="chartType === 'trend'" class="repair-analysis__trend">
            <RepairTrendChart :values="trend" height="100%" />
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
    repairTotal,
    repairLevels,
    repairTrend,
    wasteTypes,
    repairVehicleTotal,
    repairVehicleLevels,
    repairVehicleTrend,
    repairVehicleTypes
} from './data'
import { getCurrentYear } from '@/views/screen/utils/date'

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
                total: repairTotal,
                levels: repairLevels,
                trend: repairTrend,
                pie: wasteTypes,
                pieUnit: '吨',
                chartOptions: [
                    { value: 'waste', label: '危废类型统计' },
                    { value: 'trend', label: '数量趋势图' }
                ]
            },
            vehicleData: {
                total: repairVehicleTotal,
                levels: repairVehicleLevels,
                trend: repairVehicleTrend,
                pie: repairVehicleTypes,
                pieUnit: '辆',
                chartOptions: [
                    { value: 'trend', label: '数量趋势图' },
                    { value: 'vehicleType', label: '维修车辆类型' }
                ]
            },
            chartType: 'trend',
            city: 'all',
            year: getCurrentYear(),
            period: 'month',
            cityOptions: [
                { label: '全大市', value: 'all' },
                { label: '海曙区', value: 'haishu' },
                { label: '江北区', value: 'jiangbei' }
            ]
        }
    },
    computed: {
        currentData() {
            return this.dataType === 'vehicle' ? this.vehicleData : this.enterpriseData
        },
        total() {
            return this.currentData.total
        },
        levels() {
            return this.currentData.levels
        },
        trend() {
            return this.currentData.trend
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
                percent: total ? `${((Number(item.value) || 0) / total * 100).toFixed(1)}%` : '0%'
            }))
        }
    },
    watch: {
        dataType() {
            this.chartType = 'trend'
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
