<template>
    <div class="product-map-transport">
        <div class="product-map-transport__left">
            <div class="product-map-transport__item">
                <ScreenModule hide-icon title="核心经营指标" fill>
                    <template #extra>
                        <span class="product-map-transport__extra">{{ coreYear }}年</span>
                    </template>
                    <CoreBusinessMetrics v-bind="coreBind" />
                </ScreenModule>
            </div>
            <div class="product-map-transport__item">
                <ScreenModule hide-icon title="企业经济分析" fill>
                    <template #extra>
                        <span class="product-map-transport__extra">规模效益 · 运营效率 · 人力</span>
                    </template>
                    <component
                        :is="config.left.economy && config.left.economy.component ? config.left.economy.component : TabPlaceholder"
                        v-bind="economyBind"
                    />
                </ScreenModule>
            </div>
        </div>

        <div class="product-map-transport__right" :style="{ gridTemplateRows: config.right.rows }">
            <div v-for="(module, index) in config.right.modules" :key="module.title || index" class="product-map-transport__item">
                <component
                    :is="module.component"
                    v-if="module.selfContained"
                    v-bind="moduleBind(module)"
                />
                <ScreenModule v-if="!module.selfContained" hide-icon :title="module.title || ''" fill>
                    <template v-if="module.extra || moduleHasDrill(module)" #extra>
                        <DrillMore
                            v-if="moduleHasDrill(module)"
                            :title="module.title"
                            :subtitle="drillSubtitle(module)"
                            :tabs="module.drillTabs"
                        >
                            <span v-if="module.extra" class="product-map-transport__extra">{{ module.extra }}</span>
                        </DrillMore>
                        <span v-if="!moduleHasDrill(module)" class="product-map-transport__extra">{{ module.extra }}</span>
                    </template>
                    <component
                        :is="module.component || TabPlaceholder"
                        v-bind="moduleBind(module)"
                    />
                </ScreenModule>
            </div>
        </div>
    </div>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import CoreBusinessMetrics from '../CoreBusinessMetrics'
import DrillMore from '../industryWidgets/DrillMore'
import TabPlaceholder from '../TabPlaceholder'
import { transportConfigs, defaultTransportConfig } from './config'
import industryPage from '../../industry/mixin'
import { toPageCode } from '../../industry/load'
import { clearValues, presentEconomy } from '../../industry/present'

export default {
    name: 'ProductMapTransport',
    components: {
        ScreenModule,
        CoreBusinessMetrics,
        DrillMore,
        TabPlaceholder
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
        },
        coreYear() {
            return this.industryYear
        },
        coreBind() {
            const metrics = this.coreMetrics.length ? this.coreMetrics : clearValues(this.config.left.metrics)
            return {
                metrics,
                enterprises: this.industryBundle.enterprises,
                statYear: this.industryYear
            }
        },
        economyBind() {
            const fallback = (this.config.left.economy && this.config.left.economy.props) || { title: '企业经济分析' }
            return presentEconomy(this.economyData, fallback, {
                enterprises: this.industryBundle.enterprises,
                statYear: this.industryYear
            })
        }
    },
    watch: {
        transport(value) {
            this.loadIndustry(toPageCode(value))
        }
    },
    methods: {
        moduleBind(module) {
            const props = Object.assign({}, module.props || (module.title ? { title: module.title } : {}))
            props.records = this.panelRows(module.title, module.panelCode)
            if (Array.isArray(module.chartTitles) && module.chartTitles.length) {
                props.chartRecords = module.chartTitles.reduce((rows, title) => rows.concat(this.panelRows(title)), [])
            }
            return props
        },
        moduleHasDrill(module) {
            return Array.isArray(module.drillTabs) && module.drillTabs.length > 0
        },
        drillSubtitle(module) {
            const first = module.drillTabs && module.drillTabs[0]
            return (first && first.label) || ''
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
