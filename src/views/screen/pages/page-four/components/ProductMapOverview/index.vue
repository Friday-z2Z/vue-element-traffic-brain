<template>
    <div class="product-map-overview">
        <div class="product-map-overview__left">
            <div class="product-map-overview__top">
                <div class="product-map-overview__stack">
                    <div class="product-map-overview__item product-map-overview__item--core">
                        <ScreenModule hide-icon title="核心经营指标" fill>
                            <template #extra>
                                <span class="product-map-overview__extra product-map-overview__extra--year">{{ industryYear }}年</span>
                            </template>
                            <CoreBusinessMetrics
                                v-if="coreMetrics.length"
                                :metrics="coreMetrics"
                                :enterprises="industryBundle.enterprises"
                                :stat-year="industryYear"
                                @year-change="onDistrictYear"
                            />
                            <IndustryPanelBody v-else :ready="industryReady" :rows="[]" />
                        </ScreenModule>
                    </div>
                    <div class="product-map-overview__item">
                        <ScreenModule hide-icon title="营收与增加值占比" fill>
                            <IndustryPanelBody :ready="industryReady" :rows="panelRows('营收与增加值占比')" />
                        </ScreenModule>
                    </div>
                    <div class="product-map-overview__item">
                        <ScreenModule hide-icon title="区域经济占比" fill>
                            <IndustryPanelBody :ready="industryReady" :rows="panelRows('区域经济占比')" />
                        </ScreenModule>
                    </div>
                </div>

                <div class="product-map-overview__stack">
                    <div class="product-map-overview__item">
                        <ScreenModule hide-icon title="企业类型分布" fill>
                            <IndustryPanelBody :ready="industryReady" :rows="panelRows('企业类型分布')" />
                        </ScreenModule>
                    </div>
                    <div class="product-map-overview__item">
                        <ScreenModule hide-icon title="从业人员类型分布" fill>
                            <IndustryPanelBody :ready="industryReady" :rows="panelRows('从业人员类型分布')" />
                        </ScreenModule>
                    </div>
                </div>
            </div>

            <div class="product-map-overview__bottom">
                <ScreenModule hide-icon title="经济发展趋势" fill>
                    <IndustryPanelBody :ready="industryReady" :rows="panelRows('经济发展趋势')" />
                </ScreenModule>
            </div>
        </div>

        <div class="product-map-overview__right">
            <div class="product-map-overview__item">
                <ScreenModule hide-icon title="企业区县分布" fill>
                    <template #extra>
                        <span class="product-map-overview__extra">区县 · 企业数 / 同比</span>
                    </template>
                    <IndustryPanelBody :ready="industryReady" :rows="panelRows('企业区县分布')" />
                </ScreenModule>
            </div>
            <div class="product-map-overview__item">
                <ScreenModule hide-icon title="企业年度增长趋势" fill>
                    <IndustryPanelBody :ready="industryReady" :rows="panelRows('企业年度增长趋势')" />
                </ScreenModule>
            </div>
            <div class="product-map-overview__item">
                <ScreenModule hide-icon title="人员类型分布" fill>
                    <template #extra>
                        <span class="product-map-overview__extra">区县 · 人员数 / 同比</span>
                    </template>
                    <IndustryPanelBody :ready="industryReady" :rows="panelRows('人员类型分布')" />
                </ScreenModule>
            </div>
            <div class="product-map-overview__item">
                <ScreenModule hide-icon title="人员年度增长趋势" fill>
                    <IndustryPanelBody :ready="industryReady" :rows="panelRows('人员年度增长趋势')" />
                </ScreenModule>
            </div>
        </div>
    </div>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import CoreBusinessMetrics from '../CoreBusinessMetrics'
import IndustryPanelBody from '../industryWidgets/IndustryPanelBody'
import industryPage from '../../industry/mixin'

export default {
    name: 'ProductMapOverview',
    components: {
        ScreenModule,
        CoreBusinessMetrics,
        IndustryPanelBody
    },
    mixins: [industryPage]
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
