<template>
    <ScreenModule hide-icon title="业务量统计分析" fill class="postal-business-analysis">
        <template #extra>
            <DrillMore title="业务量统计分析" subtitle="业务结构与快递主体" :tabs="drillTabs">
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
            </DrillMore>
        </template>
        <div class="postal-business-analysis__body">
            <PiePanel
                class="postal-business-analysis__pie"
                :items="currentData.pie"
                :total="currentData.total"
                :unit="currentData.unit"
                :center-label="currentData.centerLabel"
            />
            <BarPanel
                class="postal-business-analysis__bar"
                :names="currentData.years"
                :values="currentData.bars"
                :max="currentData.max"
                :interval="currentData.interval"
            />
        </div>
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import DrillMore from '../industryWidgets/DrillMore'
import PiePanel from './PiePanel'
import BarPanel from './BarPanel'
import { metricOptions, dataByMetric } from './data'
import { drillTabs } from '../PostalVolumeStats/data'

export default {
    name: 'PostalBusinessAnalysis',
    components: {
        ScreenModule,
        ScreenSegmenter,
        DrillMore,
        PiePanel,
        BarPanel
    },
    mixins: [industryRecords],
    data() {
        return {
            metricOptions,
            drillTabs,
            activeMetric: 'express'
        }
    },
    computed: {
        currentData() {
            return this.shell(dataByMetric[this.activeMetric] || dataByMetric.express)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
