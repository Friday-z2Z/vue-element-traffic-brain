<template>
    <div class="product-map-transport">
        <div class="product-map-transport__left">
            <div class="product-map-transport__item">
                <ScreenModule hide-icon title="核心经营指标" gap="8px" fill>
                    <template #extra>
                        <span class="product-map-transport__extra">2024年</span>
                    </template>
                    <CoreBusinessMetrics :metrics="config.left.metrics" />
                </ScreenModule>
            </div>
            <div class="product-map-transport__item">
                <ScreenModule hide-icon title="企业经济分析" fill>
                    <template #extra>
                        <DrillMore
                            v-if="economyDrillTabs.length"
                            title="企业经济分析"
                            subtitle="企业数与公路货运"
                            :tabs="economyDrillTabs"
                        >
                            <span class="product-map-transport__extra">规模效益 · 运营效率 · 人力</span>
                        </DrillMore>
                        <span v-else class="product-map-transport__extra">规模效益 · 运营效率 · 人力</span>
                    </template>
                    <component
                        :is="config.left.economy && config.left.economy.component ? config.left.economy.component : TabPlaceholder"
                        v-bind="config.left.economy && config.left.economy.props ? config.left.economy.props : { title: '企业经济分析' }"
                    />
                </ScreenModule>
            </div>
        </div>

        <div class="product-map-transport__right" :style="{ gridTemplateRows: config.right.rows }">
            <div v-for="(module, index) in config.right.modules" :key="module.title || index" class="product-map-transport__item">
                <component
                    :is="module.component"
                    v-if="module.selfContained"
                    v-bind="module.props || {}"
                />
                <ScreenModule v-else hide-icon :title="module.title || ''" fill>
                    <template v-if="module.extra || module.drillTabs" #extra>
                        <DrillMore v-if="module.drillTabs" :title="module.title" :tabs="module.drillTabs">
                            <span v-if="module.extra" class="product-map-transport__extra">{{ module.extra }}</span>
                        </DrillMore>
                        <span v-else class="product-map-transport__extra">{{ module.extra }}</span>
                    </template>
                    <component
                        :is="module.component || TabPlaceholder"
                        v-bind="module.props || (module.title ? { title: module.title } : {})"
                    />
                </ScreenModule>
            </div>
        </div>
    </div>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import CoreBusinessMetrics from '../CoreBusinessMetrics'
import TabPlaceholder from '../TabPlaceholder'
import DrillMore from '../industryWidgets/DrillMore'
import { transportConfigs, defaultTransportConfig } from './config'

export default {
    name: 'ProductMapTransport',
    components: {
        ScreenModule,
        CoreBusinessMetrics,
        TabPlaceholder,
        DrillMore
    },
    props: {
        transport: {
            type: String,
            default: ''
        }
    },
    computed: {
        config() {
            return transportConfigs[this.transport] || defaultTransportConfig
        },
        economyDrillTabs() {
            const economy = this.config.left && this.config.left.economy
            return (economy && economy.drillTabs) || []
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
