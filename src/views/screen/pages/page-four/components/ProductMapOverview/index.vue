<template>
    <div class="product-map-overview">
        <div class="product-map-overview__left">
            <div class="product-map-overview__top">
                <div class="product-map-overview__stack">
                    <div class="product-map-overview__item product-map-overview__item--core">
                        <ScreenModule hide-icon title="核心经营指标" fill>
                            <template #extra>
                                <span class="product-map-overview__extra product-map-overview__extra--year">{{ coreYear }}年</span>
                            </template>
                            <CoreBusinessMetrics v-bind="coreBind" />
                        </ScreenModule>
                    </div>
                    <div class="product-map-overview__item">
                        <ScreenModule hide-icon title="营收与增加值占比" fill>
                            <template #extra>
                                <button type="button" class="industry-more" @click="$refs.revenueRatio.openDrill()">更多 ›</button>
                            </template>
                            <RevenueAddedValueRatio ref="revenueRatio" :groups="revenueGroups" />
                        </ScreenModule>
                    </div>
                    <div class="product-map-overview__item">
                        <ScreenModule hide-icon title="区域经济占比" fill>
                            <RegionalEconomicRatio :names="regionView.names" :series="regionView.series" />
                        </ScreenModule>
                    </div>
                </div>

                <div class="product-map-overview__stack">
                    <div class="product-map-overview__item">
                        <ScreenModule hide-icon title="企业类型分布" fill>
                            <EnterpriseTypeDistribution :total-text="enterpriseTypeView.total" :items="enterpriseTypeView.types" />
                        </ScreenModule>
                    </div>
                    <div class="product-map-overview__item">
                        <ScreenModule hide-icon title="从业人员类型分布" fill>
                            <template #extra>
                                <span class="product-map-overview__extra">9 大类 · 单位：万人</span>
                            </template>
                            <PersonnelTypeDistribution :total-text="personnelTypeView.total" :items="personnelTypeView.types" />
                        </ScreenModule>
                    </div>
                </div>
            </div>

            <div class="product-map-overview__bottom">
                <ScreenModule hide-icon title="经济发展趋势" fill>
                    <EconomicDevelopmentTrend :years="trendView.names" :series-data="trendView.series" />
                </ScreenModule>
            </div>
        </div>

        <div class="product-map-overview__right">
            <div class="product-map-overview__item">
                <ScreenModule hide-icon title="企业区县分布" fill>
                    <template #extra>
                        <span class="product-map-overview__extra">区县 · 企业数 / 同比</span>
                    </template>
                    <EnterpriseCylinderBar
                        :names="enterpriseDistrictView.names"
                        :series="enterpriseDistrictView.series"
                        :max="enterpriseDistrictView.max"
                        :interval="enterpriseDistrictView.interval"
                    />
                </ScreenModule>
            </div>
            <div class="product-map-overview__item">
                <ScreenModule hide-icon title="企业年度增长趋势" fill>
                    <template #extra>
                        <span class="product-map-overview__extra">{{ rangeText(enterpriseYearView.names, '2016—2021') }}</span>
                    </template>
                    <EnterpriseCylinderBar
                        :names="enterpriseYearView.names"
                        :series="enterpriseYearView.series"
                        :max="enterpriseYearView.max"
                        :interval="enterpriseYearView.interval"
                    />
                </ScreenModule>
            </div>
            <div class="product-map-overview__item">
                <ScreenModule hide-icon title="人员类型分布" fill>
                    <template #extra>
                        <span class="product-map-overview__extra">区县 · 人员数 / 同比</span>
                    </template>
                    <PersonnelCylinderBar
                        :names="personnelDistrictView.names"
                        :series="personnelDistrictView.series"
                    />
                </ScreenModule>
            </div>
            <div class="product-map-overview__item">
                <ScreenModule hide-icon title="人员年度增长趋势" fill>
                    <template #extra>
                        <span class="product-map-overview__extra">{{ rangeText(personnelYearView.names, '2016—2021') }}</span>
                    </template>
                    <PersonnelCylinderBar
                        :names="personnelYearView.names"
                        :series="personnelYearView.series"
                    />
                </ScreenModule>
            </div>
        </div>
    </div>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EnterpriseTypeDistribution from '../EnterpriseTypeDistribution'
import PersonnelTypeDistribution from '../PersonnelTypeDistribution'
import CoreBusinessMetrics from '../CoreBusinessMetrics'
import { coreBusinessMetrics } from '../CoreBusinessMetrics/data'
import RevenueAddedValueRatio from '../RevenueAddedValueRatio'
import RegionalEconomicRatio from '../RegionalEconomicRatio'
import EconomicDevelopmentTrend from '../EconomicDevelopmentTrend'
import PersonnelCylinderBar from '../PersonnelCylinderBar'
import EnterpriseCylinderBar from '../EnterpriseCylinderBar'
import {
    personnelDistrictNames,
    personnelDistrictSeries,
    personnelYearNames,
    personnelYearSeries
} from '../PersonnelCylinderBar/data'
import {
    enterpriseDistrictNames,
    enterpriseDistrictSeries,
    enterpriseYearNames,
    enterpriseYearSeries
} from '../EnterpriseCylinderBar/data'
import { enterpriseTypes } from '../EnterpriseTypeDistribution/data'
import { personnelTypes } from '../PersonnelTypeDistribution/data'
import { regionNames, regionSeries } from '../RegionalEconomicRatio/data'
import { trendSeries, trendYears } from '../EconomicDevelopmentTrend/data'
import industryPage from '../../industry/mixin'
import { chartModelFrom, clearValues, pieGroupsFrom, typeModelFrom } from '../../industry/present'
import { revenueRatio, addedValueRatio } from '../RevenueAddedValueRatio/data'

const staticChart = (names, series, max, interval) => ({ names, series, max, interval })

export default {
    name: 'ProductMapOverview',
    components: {
        ScreenModule,
        EnterpriseTypeDistribution,
        PersonnelTypeDistribution,
        CoreBusinessMetrics,
        RevenueAddedValueRatio,
        RegionalEconomicRatio,
        EconomicDevelopmentTrend,
        PersonnelCylinderBar,
        EnterpriseCylinderBar
    },
    mixins: [industryPage],
    computed: {
        coreYear() {
            return this.industryYear
        },
        coreBind() {
            if (this.coreMetrics.length) {
                return {
                    metrics: this.coreMetrics,
                    enterprises: this.industryBundle.enterprises,
                    statYear: this.industryYear
                }
            }
            return {
                metrics: clearValues(coreBusinessMetrics),
                enterprises: this.industryBundle.enterprises,
                statYear: this.industryYear
            }
        },
        revenueGroups() {
            return pieGroupsFrom(this.panelRows('营收与增加值占比')) || clearValues([revenueRatio, addedValueRatio])
        },
        regionView() {
            return chartModelFrom(this.panelRows('区域经济占比'), regionNames, regionSeries) || staticChart(regionNames, clearValues(regionSeries))
        },
        enterpriseTypeView() {
            return typeModelFrom(this.panelRows('企业类型分布'), enterpriseTypes) || { total: '0', types: clearValues(enterpriseTypes) }
        },
        personnelTypeView() {
            return typeModelFrom(this.panelRows('从业人员类型分布'), personnelTypes) || { total: '0', types: clearValues(personnelTypes) }
        },
        trendView() {
            return chartModelFrom(this.panelRows('经济发展趋势'), trendYears, trendSeries) || { names: trendYears, series: clearValues(trendSeries) }
        },
        enterpriseDistrictView() {
            const live = chartModelFrom(this.panelRows('企业区县分布'), enterpriseDistrictNames, enterpriseDistrictSeries)
            return live ? { ...live, max: 0, interval: 0 } : staticChart(enterpriseDistrictNames, clearValues(enterpriseDistrictSeries), 800, 200)
        },
        enterpriseYearView() {
            const live = chartModelFrom(this.panelRows('企业年度增长趋势'), enterpriseYearNames, enterpriseYearSeries)
            return live ? { ...live, max: 0, interval: 0 } : staticChart(enterpriseYearNames, clearValues(enterpriseYearSeries), 8000, 2000)
        },
        personnelDistrictView() {
            return chartModelFrom(this.panelRows('人员类型分布'), personnelDistrictNames, personnelDistrictSeries) || staticChart(personnelDistrictNames, clearValues(personnelDistrictSeries))
        },
        personnelYearView() {
            return chartModelFrom(this.panelRows('人员年度增长趋势'), personnelYearNames, personnelYearSeries) || staticChart(personnelYearNames, clearValues(personnelYearSeries))
        }
    },
    methods: {
        rangeText(names, fallback) {
            if (!names || names.length < 2 || names === personnelYearNames || names === enterpriseYearNames) return fallback
            return `${names[0]}—${names[names.length - 1]}`
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
@import '../industryWidgets/more.scss';
</style>
