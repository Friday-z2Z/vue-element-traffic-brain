<template>
    <ScreenModule title="驾培企业分析" gap="5px">
        <template #extra>
            <DrivingSchoolSelects @change="onHeaderChange" />
        </template>
        <div class="driving-school__body">
            <div class="driving-school__summary">
                <div class="driving-school__total is-clickable" @click="$emit('open-list')">
                    <span class="driving-school__label">{{ total.label }}</span>
                    <div class="driving-school__total-value">
                        {{ total.value }}<em>{{ total.unit }}</em>
                    </div>
                </div>

                <div class="driving-school__levels">
                    <div class="driving-school__bar">
                        <i
                            v-for="item in levels"
                            :key="item.key"
                            :style="{ flex: item.value, backgroundColor: item.color }"
                        />
                    </div>
                    <ul class="driving-school__legend">
                        <li v-for="item in levels" :key="item.key">
                            <span class="driving-school__legend-label">
                                <i class="driving-school__dot" :style="{ backgroundColor: item.color }" />
                                {{ item.label }}
                            </span>
                            <em>{{ item.value }}<small>家</small></em>
                        </li>
                    </ul>
                </div>
            </div>

            <div class="driving-school__subhead">
                <button
                    type="button"
                    class="driving-school__view-toggle"
                    :class="{ 'is-active': viewMode === 'chart' }"
                    @click="viewMode = 'chart'"
                >
                    <i class="el-icon-data-analysis" />图表展示
                </button>
                <button
                    type="button"
                    class="driving-school__view-toggle"
                    :class="{ 'is-active': viewMode === 'indicator' }"
                    @click="viewMode = 'indicator'"
                >指标统计</button>
            </div>

            <div v-if="viewMode === 'chart'" class="driving-school__chart">
                <div class="driving-school__chart-bar">
                    <el-select
                        v-if="chartType === 'studentTrend'"
                        v-model="chartPeriod"
                        size="mini"
                        popper-class="screen-select-dropdown"
                        class="driving-school__chart-period"
                    >
                        <el-option v-for="item in chartPeriodOptions" :key="item.value" :label="item.label" :value="item.value" />
                    </el-select>
                    <el-select
                        v-model="chartType"
                        size="mini"
                        popper-class="screen-select-dropdown"
                        class="driving-school__chart-type"
                    >
                        <el-option v-for="item in chartTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
                    </el-select>
                </div>
                <div class="driving-school__chart-body">
                    <RepairTrendChart
                        v-if="chartType === 'studentTrend' && trendLabels.length"
                        :values="studentTrend"
                        :months="trendLabels"
                        height="100%"
                        fit-axis
                    />
                    <RegionBarChart
                        v-else-if="chartType !== 'studentTrend' && regionData.length"
                        :data="regionData"
                        height="100%"
                        :label="regionLabel"
                        :unit="regionUnit"
                    />
                    <div v-else class="driving-school__chart-empty">暂无统计数据</div>
                </div>
            </div>
            <div v-else class="driving-school__grid">
                <div v-for="item in indicators" :key="item.key" class="driving-school__item">
                    <span class="driving-school__icon" :style="{ backgroundImage: `url('${item.icon}')` }" />
                    <div class="driving-school__info">
                        <span class="driving-school__label">{{ item.label }}</span>
                        <div class="driving-school__value">
                            {{ item.value }}<em>{{ item.unit }}</em>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import DrivingSchoolSelects from './HeaderSelects'
import RegionBarChart from './RegionBarChart'
import RepairTrendChart from '../RepairTrendChart'
import coachIcon from '@/assets/page-three/icon-coach.png'
import carIcon from '@/assets/page-three/icon-coach-car.png'
import siteIcon from '@/assets/page-three/icon-coach-site.png'
import studentIcon from '@/assets/page-three/icon-student.png'
import { getCurrentYear } from '@/views/screen/utils/date'
import {
    loadDrivingSchool,
    loadDrivingStudentTrend,
    loadDrivingStudentMonthly
} from '../../../../travel/query'

const indicatorMeta = [
    { key: 'coach', label: '教练员总数', unit: '人', icon: coachIcon },
    { key: 'car', label: '备案教练车', unit: '辆', icon: carIcon },
    { key: 'site', label: '教练场地数', unit: '块', icon: siteIcon },
    { key: 'student', label: '学员总数', unit: '人', icon: studentIcon }
]

const CHART_TYPES = [
    { value: 'studentTrend', label: '学员变化趋势' },
    { value: 'enterpriseRegion', label: '企业数区县分布' },
    { value: 'studentRegion', label: '学员区县分布' }
]

// 学员变化趋势的统计口径：月度（当年 1~12 月）/ 年度（近七年年度序列）
const CHART_PERIODS = [
    { value: 'month', label: '月度' },
    { value: 'year', label: '年度' }
]

export default {
    name: 'DrivingSchool',
    components: { ScreenModule, DrivingSchoolSelects, RegionBarChart, RepairTrendChart },
    data() {
        return {
            // 图表展示 / 指标统计 两个视图，默认与设计稿一致展示指标统计
            viewMode: 'indicator',
            total: { label: '驾培企业总数', value: '-', unit: '家' },
            levels: [],
            indicators: indicatorMeta.map(item => ({ ...item, value: '-' })),
            // 模块年份由头部选择器决定，驱动汇总卡片与图表面板
            headerYear: getCurrentYear(),
            // 图表展示视图：图表切换 / 统计口径 / 图表数据
            chartType: 'studentTrend',
            chartTypeOptions: CHART_TYPES,
            chartPeriod: 'month',
            chartPeriodOptions: CHART_PERIODS,
            studentTrend: [],
            trendLabels: [],
            regions: [],
            regionStudents: []
        }
    },
    computed: {
        regionData() {
            return this.chartType === 'studentRegion' ? this.regionStudents : this.regions
        },
        regionLabel() {
            return this.chartType === 'studentRegion' ? '学员数' : '企业数'
        },
        regionUnit() {
            return this.chartType === 'studentRegion' ? '人' : '家'
        }
    },
    watch: {
        headerYear() {
            this.load()
        },
        chartPeriod() {
            this.loadTrend()
        }
    },
    created() {
        this.load()
    },
    methods: {
        // 头部选择器切换年份：汇总卡片与图表面板一起刷新
        onHeaderChange({ year }) {
            this.headerYear = year
        },
        async load() {
            const year = this.headerYear
            const period = this.chartPeriod
            const [data, trend] = await Promise.all([
                loadDrivingSchool(year).catch(() => null),
                this.fetchTrend(year)
            ])
            if (year !== this.headerYear) return
            if (data) {
                this.total = { ...this.total, value: data.total }
                this.levels = data.levels
                this.indicators = indicatorMeta.map(item => ({
                    ...item,
                    value: data.indicators[item.key]
                }))
                this.regions = data.regions
                this.regionStudents = data.regionStudents
            }
            // 请求期间口径被切换时，趋势序列以 loadTrend 的最新结果为准
            if (period === this.chartPeriod) {
                this.studentTrend = trend.map(item => item.value)
                this.trendLabels = trend.map(item => item.label)
            }
        },
        // 月度/年度口径切换只重查趋势序列，区县分布与汇总卡片不受影响
        async loadTrend() {
            const year = this.headerYear
            const trend = await this.fetchTrend(year)
            if (year !== this.headerYear) return
            this.studentTrend = trend.map(item => item.value)
            this.trendLabels = trend.map(item => item.label)
        },
        // 月度：当年 1~12 月学员数（年度批次插值）；年度：近七年学员总数序列
        async fetchTrend(year) {
            if (this.chartPeriod === 'month') {
                const monthly = await loadDrivingStudentMonthly(year)
                return monthly.map(item => ({ label: item.month, value: item.value }))
            }
            const yearly = await loadDrivingStudentTrend(year)
            return yearly.map(item => ({ label: `${item.year}`, value: item.value }))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
