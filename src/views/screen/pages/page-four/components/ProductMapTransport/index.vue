<template>
    <div class="product-map-transport">
        <div class="product-map-transport__left">
            <div class="product-map-transport__item">
                <ScreenModule hide-icon title="核心经营指标" fill>
                    <template #extra>
                        <span class="product-map-transport__extra">{{ industryYear }}年</span>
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
            <div class="product-map-transport__item">
                <ScreenModule hide-icon title="企业经济分析" fill>
                    <template #extra>
                        <span class="product-map-transport__extra">规模效益 · 运营效率 · 人力</span>
                    </template>
                    <EnterpriseEconomicAnalysis
                        :data="economyData"
                        :enterprises="industryBundle.enterprises"
                        :stat-year="industryYear"
                        @year-change="onDistrictYear"
                    />
                </ScreenModule>
            </div>
        </div>

        <div class="product-map-transport__right" :style="{ gridTemplateRows: config.right.rows }">
            <div v-for="(module, index) in config.right.modules" :key="module.title || index" class="product-map-transport__item">
                <ScreenModule hide-icon :title="module.title || ''" fill>
                    <template v-if="module.extra" #extra>
                        <span class="product-map-transport__extra">{{ module.extra }}</span>
                    </template>
                    <IndustryPanelBody :ready="industryReady" :rows="panelRows(module.title)" />
                </ScreenModule>
            </div>
        </div>
    </div>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import CoreBusinessMetrics from '../CoreBusinessMetrics'
import EnterpriseEconomicAnalysis from '../EnterpriseEconomicAnalysis'
import IndustryPanelBody from '../industryWidgets/IndustryPanelBody'
import industryPage from '../../industry/mixin'
import { toPageCode } from '../../industry/load'
import { transportConfigs, defaultTransportConfig } from './config'

export default {
    name: 'ProductMapTransport',
    components: {
        ScreenModule,
        CoreBusinessMetrics,
        EnterpriseEconomicAnalysis,
        IndustryPanelBody
    },
    mixins: [industryPage],
    props: {
        transport: {
            type: String,
            default: ''
        }
    },
    computed: {
        config() {
            return transportConfigs[this.transport] || defaultTransportConfig
        }
    },
    watch: {
        transport(value) {
            this.loadIndustry(toPageCode(value))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
