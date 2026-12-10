<template>
    <ScreenModule hide-icon title="多式联运 · 总量与占比" fill class="multimodal-volume-overview">
        <template #extra>
            <ScreenSegmenter
                v-model="activeMetric"
                variant="flat"
                size="small"
                track-bg="#fff"
                track-border="1px solid #bcdaff"
                track-radius="4px"
                track-padding="2px"
                item-radius="3px"
                :options="metricOptions"
            />
        </template>
        <div class="multimodal-volume-overview__stats">
            <div v-for="item in stats" :key="item.label" class="multimodal-volume-overview__stat">
                <div class="multimodal-volume-overview__stat-icon">
                    <img :src="item.icon" alt="">
                </div>
                <div class="multimodal-volume-overview__stat-body">
                    <div class="multimodal-volume-overview__stat-label">{{ item.label }}</div>
                    <div class="multimodal-volume-overview__stat-value">
                        {{ item.value }}<span>{{ item.unit }}</span>
                    </div>
                    <div class="multimodal-volume-overview__stat-change">▲ {{ item.change }}</div>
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
    name: 'MultimodalVolumeOverview',
    components: {
        ScreenModule,
        ScreenSegmenter
    },
    mixins: [industryRecords],
    data() {
        return {
            metricOptions,
            activeMetric: 'volume'
        }
    },
    computed: {
        stats() {
            return this.shell(statsByMetric[this.activeMetric] || statsByMetric.volume)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
