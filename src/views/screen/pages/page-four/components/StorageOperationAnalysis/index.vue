<template>
    <ScreenModule hide-icon title="操作量统计分析" fill class="storage-operation-analysis">
        <template #extra>
            <DrillMore title="操作量统计分析" subtitle="设施与企业" :tabs="drillTabs">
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
            </DrillMore>
        </template>
        <div class="storage-operation-analysis__chart">
            <EnterpriseCylinderBar
                :names="currentData.names"
                :series="chartSeries"
                :max="5000"
                :interval="1000"
                :show-legend="false"
                :show-label="false"
            />
        </div>
        <div class="storage-operation-analysis__note">
            口径：仓储量按出入库过磅量折算，操作量按装卸作业票数统计；同比为 2024 年对 2023 年
        </div>
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import EnterpriseCylinderBar from '../EnterpriseCylinderBar'
import DrillMore from '../industryWidgets/DrillMore'
import { periodOptions, chartData } from './data'
import { drillTabs } from '../StorageOperationStats/data'

export default {
    name: 'StorageOperationAnalysis',
    components: {
        ScreenModule,
        ScreenSegmenter,
        EnterpriseCylinderBar,
        DrillMore
    },
    mixins: [industryRecords],
    data() {
        return {
            periodOptions,
            drillTabs,
            activePeriod: 'year'
        }
    },
    computed: {
        currentData() {
            return this.shell(chartData[this.activePeriod] || chartData.year)
        },
        chartSeries() {
            return [{
                name: '操作量',
                color: '#1fc19a',
                topColor: '#1fc19a',
                data: this.currentData.values
            }]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
