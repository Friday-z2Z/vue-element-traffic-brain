<template>
    <div class="passenger-perspective-page">
        <ScreenDualColumn :panel-gap="12">
            <template #left>
                <ScreenPanel title="客运量总览" fill>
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
                            <el-select
                                v-model="selectedValue"
                                size="mini"
                                popper-class="screen-select-dropdown"
                                class="passenger-perspective-page__value"
                            >
                                <el-option
                                    v-for="option in valueOptions"
                                    :key="option.value"
                                    :label="option.label"
                                    :value="option.value"
                                />
                            </el-select>
                        </div>
                    </template>

                    <PassengerOverview :data="overviewData" />
                </ScreenPanel>

                <ScreenPanel title="客运量趋势" fill>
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
                        <div class="passenger-perspective-page__legend">
                            <span class="passenger-perspective-page__legend-item">
                                <i class="passenger-perspective-page__legend-square" />
                                客运量（万人次）
                            </span>
                            <span class="passenger-perspective-page__legend-item">
                                <i class="passenger-perspective-page__legend-dot" />
                                同比
                            </span>
                        </div>
                        <PassengerTrend :data="currentTrendData" />
                    </div>
                </ScreenPanel>

                <ScreenPanel title="区县分布" fill>
                    <DistrictDistribution />
                </ScreenPanel>
            </template>
        </ScreenDualColumn>

        <MapDock class="passenger-perspective-page__dock" />
    </div>
</template>

<script>
import { ScreenPanel, ScreenDualColumn, ScreenFilterBar } from '@/views/screen/components'
import OverviewSegmenter from '@/views/screen/pages/page-one/components/ProjectOnline/components/OverviewSegmenter'
import PassengerOverview from './components/PassengerOverview'
import PassengerTrend from './components/PassengerTrend'
import DistrictDistribution from './components/DistrictDistribution'
import MapDock from '../MapDock'
import { periodOptions, monthOptions, yearOptions, getPassengerOverviewData } from './data'
import { metricOptions, trendData } from './trend'

export default {
    name: 'PassengerPerspective',
    components: {
        ScreenPanel,
        ScreenDualColumn,
        ScreenFilterBar,
        OverviewSegmenter,
        PassengerOverview,
        PassengerTrend,
        DistrictDistribution,
        MapDock
    },
    data() {
        return {
            periodOptions,
            metricOptions,
            period: 'month',
            month: '7',
            year: '2026',
            trendMetric: 'total'
        }
    },
    computed: {
        valueOptions() {
            return this.period === 'year' ? yearOptions : monthOptions
        },
        selectedValue: {
            get() {
                return this.period === 'year' ? this.year : this.month
            },
            set(value) {
                if (this.period === 'year') this.year = value
                else this.month = value
            }
        },
        overviewData() {
            return getPassengerOverviewData(this.period, this.selectedValue)
        },
        currentTrendData() {
            return trendData[this.trendMetric] || trendData.total
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
