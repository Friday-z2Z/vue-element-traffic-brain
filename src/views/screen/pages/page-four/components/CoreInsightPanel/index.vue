<template>
    <ScreenPanel class="core-insight" title="核心洞察">
        <template #extra>
            <span class="core-insight__source">数据源 · 省审批与服务系统</span>
        </template>

        <div class="core-insight__stats">
            <div v-for="item in stats" :key="item.key" class="core-insight__stat">
                <div class="core-insight__stat-label">{{ item.label }}</div>
                <div class="core-insight__stat-main">
                    <div class="core-insight__stat-value">
                        <strong>{{ item.value }}</strong><span>{{ item.unit }}</span>
                    </div>
                    <div class="core-insight__stat-trend">{{ item.trend }}</div>
                </div>
            </div>
        </div>

        <div class="core-insight__module-wrap">
            <ScreenModule title="细分类型分布">
                <div class="core-insight__bars">
                    <div
                        v-for="(item, index) in categories"
                        :key="index"
                        class="core-insight__bar-row"
                    >
                        <span class="core-insight__bar-label">{{ item.label }}</span>
                        <div class="core-insight__bar-track">
                            <div
                                class="core-insight__bar-fill"
                                :style="barWidthGrowStyle(barWidth(item.value), index)"
                            />
                        </div>
                        <span class="core-insight__bar-value">{{ item.value }}{{ item.unit }}</span>
                    </div>
                </div>
            </ScreenModule>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule } from '@/views/screen/components'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import { getOverviewData } from './data'

export default {
    name: 'CoreInsightPanel',
    components: { ScreenPanel, ScreenModule },
    mixins: [BarGrowInMixin],
    props: {
        industry: {
            type: String,
            default: 'road'
        }
    },
    computed: {
        panelData() {
            return getOverviewData(this.industry)
        },
        stats() {
            return this.panelData.stats
        },
        categories() {
            return this.panelData.categories
        },
        maxValue() {
            return Math.max(...this.categories.map(item => item.value))
        }
    },
    methods: {
        barWidth(value) {
            return Math.round((value / this.maxValue) * 100)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
