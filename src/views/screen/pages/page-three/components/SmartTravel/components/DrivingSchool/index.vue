<template>
    <ScreenModule title="驾培企业分析" gap="5px">
        <template #extra>
            <DrivingSchoolSelects />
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
                    <button
                        type="button"
                        class="driving-school__chart-collapse"
                        @click="viewMode = 'indicator'"
                    >收起图表<i class="el-icon-arrow-down" /></button>
                    <ScreenDatePicker
                        v-model="chartYear"
                        type="year"
                        :clearable="false"
                        :editable="false"
                        :width="84"
                        class="driving-school__chart-year"
                    />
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
import { ScreenModule, ScreenDatePicker } from '@/views/screen/components'
import DrivingSchoolSelects from './HeaderSelects'
import RegionBarChart from './RegionBarChart'
import RepairTrendChart from '../RepairTrendChart'
import coachIcon from '@/assets/page-three/icon-coach.png'
import carIcon from '@/assets/page-three/icon-coach-car.png'
import siteIcon from '@/assets/page-three/icon-coach-site.png'
import studentIcon from '@/assets/page-three/icon-student.png'
import { getCurrentYear } from '@/views/screen/utils/date'
import { loadDrivingSchool, loadDrivingStudentTrend } from '../../../../travel/query'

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

export default {
    name: 'DrivingSchool',
    components: { ScreenModule, DrivingSchoolSelects, ScreenDatePicker, RegionBarChart, RepairTrendChart },
    data() {
        return {
            // 图表展示 / 指标统计 两个视图，默认与设计稿一致展示指标统计
            viewMode: 'indicator',
            total: { label: '驾培企业总数', value: '-', unit: '家' },
            levels: [],
            indicators: indicatorMeta.map(item => ({ ...item, value: '-' })),
            // 图表展示视图：图表切换 / 年度 / 三类图表数据
            chartType: 'studentTrend',
            chartTypeOptions: CHART_TYPES,
            chartYear: getCurrentYear(),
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
        chartYear() {
            this.loadChartData()
        }
    },
    created() {
        this.load()
    },
    methods: {
        async load() {
            this.loadChartData()
            const data = await loadDrivingSchool(getCurrentYear()).catch(() => null)
            if (!data) return
            this.total = { ...this.total, value: data.total }
            this.levels = data.levels
            this.indicators = indicatorMeta.map(item => ({
                ...item,
                value: data.indicators[item.key]
            }))
        },
        // 图表数据与指标统计相互独立：年度切换只影响图表面板
        async loadChartData() {
            const year = this.chartYear
            const [trend, school] = await Promise.all([
                loadDrivingStudentTrend(year),
                loadDrivingSchool(year).catch(() => null)
            ])
            if (year !== this.chartYear) return
            this.studentTrend = trend.map(item => item.value)
            this.trendLabels = trend.map(item => `${item.year}`)
            this.regions = school ? school.regions : []
            this.regionStudents = school ? school.regionStudents : []
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
