<template>
    <ScreenPanel class="coding-overview" title="企业赋码总览">
        <div class="coding-overview__chart">
            <Pie3DChart :data="pieData" :distance="125" unit="家" />
            <div class="coding-overview__chart-center">
                <strong>{{ currentData.center }}</strong>
                <span>红黄码占比</span>
            </div>
        </div>

        <div class="coding-overview__stats">
            <div v-for="item in stats" :key="item.key" class="coding-overview__stat">
                <div class="coding-overview__stat-label">{{ item.label }}</div>
                <div class="coding-overview__stat-value">
                    <strong>{{ item.value }}</strong>
                    <span v-if="item.unit" class="coding-overview__stat-unit">{{ item.unit }}</span>
                    <span v-if="item.extra" :class="['coding-overview__stat-extra', `is-${item.key}`]">{{ item.extra }}</span>
                </div>
            </div>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { getCodingOverviewData } from './data'

export default {
    name: 'CodingOverviewPanel',
    components: { ScreenPanel, Pie3DChart },
    props: {
        code: {
            type: String,
            default: 'port-safety'
        }
    },
    computed: {
        currentData() {
            return getCodingOverviewData(this.code)
        },
        pieData() {
            return this.currentData.pie
        },
        stats() {
            return this.currentData.stats
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
