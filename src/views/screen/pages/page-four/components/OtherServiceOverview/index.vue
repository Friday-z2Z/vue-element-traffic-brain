<template>
    <ScreenModule hide-icon title="维修 · 驾培 · 检测" fill class="other-service-overview">
        <template #extra>
            <DrillMore title="维修 · 驾培 · 检测" subtitle="维修 · 驾培 · 检测" :tabs="drillTabs" />
        </template>
        <div class="other-service-overview__stats">
            <div v-for="item in stats" :key="item.label" class="other-service-overview__stat">
                <div class="other-service-overview__stat-icon">
                    <img :src="item.icon" alt="">
                </div>
                <div class="other-service-overview__stat-body">
                    <div class="other-service-overview__stat-label">{{ item.label }}</div>
                    <div class="other-service-overview__stat-value">
                        {{ item.value }}<span>{{ item.unit }}</span>
                    </div>
                    <div class="other-service-overview__stat-sub">{{ item.sub }}</div>
                </div>
            </div>
        </div>
        <div class="other-service-overview__chart">
            <BarPanel :names="districts" :series="series" />
        </div>
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { liveChart } from '../../industry/present'
import { ScreenModule } from '@/views/screen/components'
import DrillMore from '../industryWidgets/DrillMore'
import BarPanel from './BarPanel'
import { stats as demoStats, districts, series as demoSeries } from './data'
import { drillTabs } from '../OtherIndustryShare/data'

export default {
    name: 'OtherServiceOverview',
    components: {
        ScreenModule,
        DrillMore,
        BarPanel
    },
    mixins: [industryRecords],
    props: {
        chartRecords: { type: Array, default: null }
    },
    data() {
        return { drillTabs }
    },
    computed: {
        stats() {
            return this.shapedStats(demoStats)
        },
        chartView() {
            const rows = Array.isArray(this.chartRecords) ? this.chartRecords : this.records
            return liveChart(rows, districts, demoSeries)
        },
        districts() {
            return this.chartView.names
        },
        series() {
            return this.chartView.series
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
