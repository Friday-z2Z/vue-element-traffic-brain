<template>
    <ScreenModule hide-icon title="联运总量统计分析" fill class="multimodal-volume-analysis">
        <template #extra>
            <ScreenSegmenter
                v-model="activePeriod"
                variant="flat"
                size="small"
                track-bg="#fff"
                track-border="1px solid #bcdaff"
                track-radius="4px"
                track-padding="2px"
                item-radius="3px"
                :options="periodOptions"
            />
        </template>
        <EnterpriseCylinderBar
            :names="currentData.names"
            :series="currentData.series"
            :max="100"
            :interval="25"
            :show-legend="true"
            :show-label="false"
        />
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import EnterpriseCylinderBar from '../EnterpriseCylinderBar'
import { periodOptions, chartData } from './data'

export default {
    name: 'MultimodalVolumeAnalysis',
    components: {
        ScreenModule,
        ScreenSegmenter,
        EnterpriseCylinderBar
    },
    mixins: [industryRecords],
    data() {
        return {
            periodOptions,
            activePeriod: 'year'
        }
    },
    computed: {
        currentData() {
            return this.shell(chartData[this.activePeriod] || chartData.year)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
