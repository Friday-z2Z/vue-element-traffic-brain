<template>
    <ScreenModule hide-icon title="市域各车站吞吐趋势" class="railway-station-trend" fill>
        <template #extra>
            <ScreenSegmenter
                v-model="activeType"
                variant="flat"
                track-bg="#fff"
                track-border="1px solid #BCDAFF"
                track-radius="3px"
                track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                :options="typeOptions"
            />
        </template>
        <div class="railway-station-trend__body">
            <div class="railway-station-trend__unit">单位/万人</div>
            <div class="railway-station-trend__legend">
                <i />{{ legendLabel }}
            </div>
            <EnterpriseCylinderBar
                :names="stations"
                :series="activeSeries"
                :max="60"
                :interval="10"
                :show-legend="false"
            />
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import EnterpriseCylinderBar from '../EnterpriseCylinderBar'
import { seriesByKey, stations } from './data'

export default {
    name: 'RailwayStationTrend',
    components: {
        ScreenModule,
        ScreenSegmenter,
        EnterpriseCylinderBar
    },
    data() {
        return {
            stations,
            activeType: 'passenger',
            typeOptions: [
                { label: '旅客', value: 'passenger' },
                { label: '货物', value: 'freight' }
            ]
        }
    },
    computed: {
        activeSeries() {
            return seriesByKey[this.activeType] || seriesByKey.passenger
        },
        legendLabel() {
            return this.activeType === 'passenger' ? '旅客发送' : '货物发送'
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
