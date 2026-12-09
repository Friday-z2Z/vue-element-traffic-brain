<template>
    <div class="product-map-overview">
        <div class="product-map-overview__left">
            <div class="product-map-overview__top">
                <div class="product-map-overview__stack">
                    <div class="product-map-overview__item product-map-overview__item--core">
                        <ScreenModule hide-icon title="核心经营指标" gap="8px" fill>
                            <template #extra>
                                <span class="product-map-overview__extra product-map-overview__extra--year">2024年</span>
                            </template>
                            <CoreBusinessMetrics />
                        </ScreenModule>
                    </div>
                    <div class="product-map-overview__item">
                        <ScreenModule hide-icon title="营收与增加值占比" fill>
                            <template #extra>
                                <button type="button" class="industry-more" @click="$refs.revenueRatio.openDrill()">更多 ›</button>
                            </template>
                            <RevenueAddedValueRatio ref="revenueRatio" />
                        </ScreenModule>
                    </div>
                    <div class="product-map-overview__item">
                        <ScreenModule hide-icon title="区域经济占比" fill>
                            <RegionalEconomicRatio />
                        </ScreenModule>
                    </div>
                </div>

                <div class="product-map-overview__stack">
                    <div class="product-map-overview__item">
                        <ScreenModule hide-icon title="企业类型分布" fill>
                            <EnterpriseTypeDistribution />
                        </ScreenModule>
                    </div>
                    <div class="product-map-overview__item">
                        <ScreenModule hide-icon title="从业人员类型分布" fill>
                            <template #extra>
                                <span class="product-map-overview__extra">9 大类 · 单位：万人</span>
                            </template>
                            <PersonnelTypeDistribution />
                        </ScreenModule>
                    </div>
                </div>
            </div>

            <div class="product-map-overview__bottom">
                <ScreenModule hide-icon title="经济发展趋势" fill>
                    <EconomicDevelopmentTrend />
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
                        :names="enterpriseDistrictNames"
                        :series="enterpriseDistrictSeries"
                        :max="800"
                        :interval="200"
                    />
                </ScreenModule>
            </div>
            <div class="product-map-overview__item">
                <ScreenModule hide-icon title="企业年度增长趋势" fill>
                    <template #extra>
                        <span class="product-map-overview__extra">2016—2021</span>
                    </template>
                    <EnterpriseCylinderBar
                        :names="enterpriseYearNames"
                        :series="enterpriseYearSeries"
                        :max="8000"
                        :interval="2000"
                    />
                </ScreenModule>
            </div>
            <div class="product-map-overview__item">
                <ScreenModule hide-icon title="人员类型分布" fill>
                    <template #extra>
                        <span class="product-map-overview__extra">区县 · 人员数 / 同比</span>
                    </template>
                    <PersonnelCylinderBar
                        :names="personnelDistrictNames"
                        :series="personnelDistrictSeries"
                    />
                </ScreenModule>
            </div>
            <div class="product-map-overview__item">
                <ScreenModule hide-icon title="人员年度增长趋势" fill>
                    <template #extra>
                        <span class="product-map-overview__extra">2016—2021</span>
                    </template>
                    <PersonnelCylinderBar
                        :names="personnelYearNames"
                        :series="personnelYearSeries"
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
    data() {
        return {
            personnelDistrictNames,
            personnelDistrictSeries,
            personnelYearNames,
            personnelYearSeries,
            enterpriseDistrictNames,
            enterpriseDistrictSeries,
            enterpriseYearNames,
            enterpriseYearSeries
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
@import '../industryWidgets/more.scss';
</style>
