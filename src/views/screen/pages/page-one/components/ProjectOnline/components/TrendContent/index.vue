<template>
    <div class="trend-content">
        <div class="trend-content__toolbar">
            <ScreenSegmenter v-model="activeTab" :options="tabs" class="trend-content__segmenter" />
            <span class="trend-content__note">柱：累计项目数（个） · 线：累计完成率（%）</span>
        </div>
        <div class="trend-content__legend">
            <span v-for="item in legend" :key="item.label" class="trend-content__legend-item">
                <i
                    :class="['trend-content__legend-icon', `is-${item.shape}`]"
                    :style="{ backgroundColor: item.color }"
                />
                {{ item.label }}
            </span>
        </div>
        <TrendChart :data="currentData" />
    </div>
</template>

<script>
import { ScreenSegmenter } from '@/views/screen/components'
import TrendChart from './TrendChart'
import { tabs, legend, chartData } from './trend'

export default {
    name: 'TrendContent',
    components: { ScreenSegmenter, TrendChart },
    data() {
        return {
            tabs,
            legend,
            activeTab: 'start'
        }
    },
    computed: {
        currentData() {
            return chartData[this.activeTab] || chartData.start
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
