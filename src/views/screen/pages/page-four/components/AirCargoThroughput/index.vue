<template>
    <ScreenModule hide-icon title="航空货邮吞吐量" fill class="air-cargo-throughput">
        <template #extra>
            <div class="air-cargo-throughput__controls">
                <ScreenSegmenter
                    v-model="activeGroup"
                    variant="flat"
                    size="small"
                    track-bg="#fff"
                    track-border="1px solid #bcdaff"
                    track-radius="4px"
                    track-padding="2px"
                    item-radius="3px"
                    :options="groupOptions"
                />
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
            </div>
        </template>
        <EnterpriseCylinderBar
            :names="currentData.categories"
            :series="chartSeries"
            :max="currentData.max"
            :interval="currentData.interval"
            :show-legend="false"
            :show-label="true"
        />
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import EnterpriseCylinderBar from '../EnterpriseCylinderBar'
import { groupOptions, periodOptions, chartData } from './data'

export default {
    name: 'AirCargoThroughput',
    components: {
        ScreenModule,
        ScreenSegmenter,
        EnterpriseCylinderBar
    },
    mixins: [industryRecords],
    data() {
        return {
            groupOptions,
            periodOptions,
            activeGroup: 'time',
            activePeriod: 'year'
        }
    },
    computed: {
        currentData() {
            const key = `${this.activeGroup}_${this.activePeriod}`
            return this.shell(chartData[key] || chartData.time_year)
        },
        chartSeries() {
            return [{
                name: '货邮吞吐量',
                color: '#ff9f2e',
                topColor: '#ffb84d',
                data: this.currentData.values
            }]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
