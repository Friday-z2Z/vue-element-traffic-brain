<template>
    <ScreenModule hide-icon title="运量分析" fill class="air-volume-analysis">
        <template #extra>
            <ScreenSegmenter
                v-model="activeMetric"
                variant="flat"
                size="small"
                track-bg="#f7faff"
                track-border="1px solid #bcdaff"
                track-radius="4px"
                track-padding="2px"
                item-radius="3px"
                :options="metricOptions"
            />
        </template>
        <div class="air-volume-analysis__stats">
            <div v-for="item in stats" :key="item.label" class="air-volume-analysis__stat">
                <div class="air-volume-analysis__stat-icon">
                    <img :src="item.icon" alt="">
                </div>
                <div class="air-volume-analysis__stat-body">
                    <div class="air-volume-analysis__stat-label">{{ item.label }}</div>
                    <div class="air-volume-analysis__stat-value">
                        {{ item.value }}<span>{{ item.unit }}</span>
                    </div>
                    <div class="air-volume-analysis__stat-change">▲ {{ item.change }}</div>
                </div>
            </div>
        </div>
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import { metricOptions, statsByMetric } from './data'

export default {
    name: 'AirVolumeAnalysis',
    components: {
        ScreenModule,
        ScreenSegmenter
    },
    mixins: [industryRecords],
    data() {
        return {
            metricOptions,
            activeMetric: 'cargo'
        }
    },
    computed: {
        stats() {
            const source = statsByMetric[this.activeMetric] || statsByMetric.cargo
            return this.shapedStats(source)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
