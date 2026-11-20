<template>
    <ScreenPanel title="港口整体运输能力统计" fill class="port-transport">
        <div class="port-transport__stats">
            <div v-for="item in stats" :key="item.key" class="port-transport__stat">
                <div class="port-transport__stat-value">
                    {{ item.value }}<em>{{ item.unit }}</em>
                </div>
                <div class="port-transport__stat-label">{{ item.label }}</div>
            </div>
        </div>

        <div class="port-transport__chart-title">
            <span>港口运输量分析</span>
        </div>

        <div class="port-transport__chart">
            <BarChart :rows="monthlyRows" color="#22C7A5" />
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import BarChart from '../BillAnalysis/BarChart'
import { transportStats, monthlyRows } from './data'

export default {
    name: 'PortTransport',
    components: { ScreenPanel, BarChart },
    data() {
        return {
            stats: transportStats,
            monthlyRows
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
