<template>
    <ScreenModule hide-icon title="维修 · 驾培 · 检测" fill class="other-service-overview">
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
import { ScreenModule } from '@/views/screen/components'
import BarPanel from './BarPanel'
import { stats as demoStats, districts, series as demoSeries } from './data'

export default {
    name: 'OtherServiceOverview',
    components: {
        ScreenModule,
        BarPanel
    },
    mixins: [industryRecords],
    computed: {
        stats() {
            return this.shapedStats(demoStats)
        },
        chartView() {
            return this.shapedChart(districts, demoSeries)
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
