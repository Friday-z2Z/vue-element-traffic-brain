<template>
    <div class="passenger-perspective-page">
        <ScreenDualColumn :panel-gap="12">
            <template #left>
                <TopicDetail
                    v-if="activeTopic"
                    side="left"
                    :topic-key="activeTopic"
                    @back="resetTopic"
                />
                <ScreenPanel v-if="!activeTopic" title="客运量总览" fill>
                    <template #extra>
                        <div class="passenger-perspective-page__filters">
                            <!-- 复用工程在线·区域占比的饼图/柱状图切换组件（OverviewSegmenter，flat 皮肤） -->
                            <OverviewSegmenter
                                v-model="period"
                                :options="periodOptions"
                                :block="false"
                                variant="flat"
                                track-bg="#fff"
                                track-border="1px solid #BCDAFF"
                                track-radius="4px"
                                track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                            />
                            <ScreenDatePicker
                                v-model="selectedDate"
                                :type="period === 'year' ? 'year' : 'month'"
                                :clearable="false"
                                :editable="false"
                                class="passenger-perspective-page__value"
                            />
                        </div>
                    </template>

                    <PassengerOverview :data="overviewData" />
                </ScreenPanel>

                <ScreenPanel v-if="!activeTopic" title="客运量趋势" fill>
                    <template #extra>
                        <ScreenFilterBar>
                            <el-select
                                v-model="trendMetric"
                                size="mini"
                                popper-class="screen-select-dropdown"
                                class="passenger-perspective-page__metric"
                            >
                                <el-option
                                    v-for="option in metricOptions"
                                    :key="option.value"
                                    :label="option.label"
                                    :value="option.value"
                                />
                            </el-select>
                        </ScreenFilterBar>
                    </template>

                    <div class="passenger-perspective-page__trend">
                        <PassengerTrend :data="currentTrendData" />
                    </div>
                </ScreenPanel>

                <ScreenPanel v-if="!activeTopic" title="区县分布" fill>
                    <DistrictDistribution :period="period" :year="year" />
                </ScreenPanel>
            </template>

            <template #right>
                <TopicDetail
                    v-if="activeTopic"
                    side="right"
                    :topic-key="activeTopic"
                />
                <ScreenPanel v-if="!activeTopic" title="城际客运总览" fill>
                    <template #extra>
                        <ScreenFilterBar>
                            <ScreenDatePicker
                                v-model="intercityYear"
                                type="year"
                                :clearable="false"
                                :editable="false"
                                class="passenger-perspective-page__value"
                            />
                        </ScreenFilterBar>
                    </template>

                    <IntercityOverview :data="intercityData" />
                </ScreenPanel>

                <ScreenPanel v-if="!activeTopic" title="城际客运分析" fill>
                    <template #extra>
                        <ScreenFilterBar>
                            <el-select
                                v-model="analysisMode"
                                size="mini"
                                popper-class="screen-select-dropdown"
                                class="passenger-perspective-page__analysis-mode"
                            >
                                <el-option
                                    v-for="option in modeOptions"
                                    :key="option.value"
                                    :label="option.label"
                                    :value="option.value"
                                />
                            </el-select>
                            <ScreenDatePicker
                                v-model="analysisYear"
                                type="year"
                                :clearable="false"
                                :editable="false"
                                class="passenger-perspective-page__value"
                            />
                            <ScreenSegmenter
                                v-if="analysisMode === 'water'"
                                v-model="analysisMetric"
                                :options="analysisMetricOptions"
                                variant="flat"
                                track-bg="#fff"
                                track-border="1px solid #BCDAFF"
                                track-radius="4px"
                                track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                                class="passenger-perspective-page__analysis-metric"
                            />
                        </ScreenFilterBar>
                    </template>

                    <IntercityAnalysis :data="analysisData" />
                </ScreenPanel>

                <ScreenPanel v-if="!activeTopic" title="重大节假日客流专题" fill>
                    <template #extra>
                        <ScreenFilterBar>
                            <el-select
                                v-model="holidayKey"
                                size="mini"
                                popper-class="screen-select-dropdown"
                                class="passenger-perspective-page__holiday"
                            >
                                <el-option
                                    v-for="option in holidayOptions"
                                    :key="option.value"
                                    :label="option.label"
                                    :value="option.value"
                                />
                            </el-select>
                        </ScreenFilterBar>
                    </template>

                    <HolidayPassengerFlow :data="holidayData" />
                </ScreenPanel>
            </template>
        </ScreenDualColumn>

        <MapDock
            class="passenger-perspective-page__dock"
            :active-key="activeTopic"
            @select="handleTopicSelect"
        />
    </div>
</template>

<script>
import { ScreenPanel, ScreenDualColumn, ScreenFilterBar, ScreenDatePicker, ScreenSegmenter } from '@/views/screen/components'
import { getCurrentMonth, getCurrentYear } from '@/views/screen/utils/date'
import OverviewSegmenter from '@/views/screen/pages/page-one/components/ProjectOnline/components/OverviewSegmenter'
import PassengerOverview from './components/PassengerOverview'
import PassengerTrend from './components/PassengerTrend'
import DistrictDistribution from './components/DistrictDistribution'
import IntercityOverview from './components/IntercityOverview'
import IntercityAnalysis from './components/IntercityAnalysis'
import HolidayPassengerFlow from './components/HolidayPassengerFlow'
import MapDock from '../MapDock'
import TopicDetail from '../TopicDetail'
import { periodOptions, getPassengerOverviewData } from './data'
import { metricOptions, trendData, getAnnualTrendData } from './trend'
import { getIntercityData } from './intercity'
import { modeOptions, analysisMetricOptions, getIntercityAnalysisData } from './intercityAnalysis'
import { holidayOptions, getHolidayFlowData } from './holidayFlow'

export default {
    name: 'PassengerPerspective',
    components: {
        ScreenPanel,
        ScreenDualColumn,
        ScreenFilterBar,
        ScreenDatePicker,
        ScreenSegmenter,
        OverviewSegmenter,
        PassengerOverview,
        PassengerTrend,
        DistrictDistribution,
        IntercityOverview,
        IntercityAnalysis,
        HolidayPassengerFlow,
        MapDock,
        TopicDetail
    },
    data() {
        return {
            periodOptions,
            metricOptions,
            modeOptions,
            analysisMetricOptions,
            holidayOptions,
            period: 'month',
            month: getCurrentMonth(),
            year: getCurrentYear(),
            trendMetric: 'total',
            intercityYear: getCurrentYear(),
            analysisMode: 'road',
            analysisYear: getCurrentYear(),
            analysisMetric: 'passenger',
            holidayKey: 'spring2026',
            activeTopic: ''
        }
    },
    computed: {
        selectedDate: {
            get() {
                return this.period === 'year' ? this.year : this.month
            },
            set(value) {
                if (this.period === 'year') this.year = value
                else this.month = value
            }
        },
        selectedValue() {
            return this.period === 'year'
                ? this.year
                : String(this.month).slice(5, 7)
        },
        overviewData() {
            return getPassengerOverviewData(this.period, this.selectedValue)
        },
        currentTrendData() {
            return this.period === 'year'
                ? getAnnualTrendData(this.trendMetric, this.year)
                : (trendData[this.trendMetric] || trendData.total)
        },
        intercityData() {
            return getIntercityData(this.intercityYear)
        },
        analysisData() {
            return getIntercityAnalysisData(this.analysisMode, this.analysisYear, this.analysisMetric)
        },
        holidayData() {
            return getHolidayFlowData(this.holidayKey)
        }
    },
    methods: {
        handleTopicSelect(key) {
            this.activeTopic = key
        },
        resetTopic() {
            this.activeTopic = ''
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
