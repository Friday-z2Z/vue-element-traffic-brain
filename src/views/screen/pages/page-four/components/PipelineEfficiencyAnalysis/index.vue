<template>
    <ScreenModule hide-icon title="管道运输效率分析" fill class="pipeline-efficiency-analysis">
        <div class="pipeline-efficiency-analysis__items">
            <div
                v-for="item in viewIndicators"
                :key="item.label"
                class="pipeline-efficiency-analysis__item"
            >
                <div class="pipeline-efficiency-analysis__gauge">
                    <vue-ellipse-progress
                        :progress="item.value"
                        line-mode="out 5"
                        :size="140"
                        :thickness="8"
                        :empty-thickness="2"
                        :angle="0"
                        half
                        :color="item.color"
                        :empty-color="item.emptyColor"
                        line="butt"
                        dash="strict 80 0.5"
                        :legend="true"
                        animation="default 900 200"
                    >
                        <template #default>
                            <span class="pipeline-efficiency-analysis__gauge-value" :style="{ color: item.color }">
                                {{ item.value }}<em>%</em>
                            </span>
                        </template>
                        <template #legend-caption>
                            <div class="pipeline-efficiency-analysis__legend">
                                <span class="pipeline-efficiency-analysis__gauge-caption">{{ item.label }}</span>
                                <div class="pipeline-efficiency-analysis__trend">
                                    同比 <strong>↑ {{ item.change }}</strong>
                                </div>
                            </div>
                        </template>
                    </vue-ellipse-progress>
                </div>
            </div>
        </div>
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule } from '@/views/screen/components'
import { indicators } from './data'

export default {
    name: 'PipelineEfficiencyAnalysis',
    components: { ScreenModule },
    mixins: [industryRecords],
    computed: {
        viewIndicators() {
            return this.shell(indicators)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
