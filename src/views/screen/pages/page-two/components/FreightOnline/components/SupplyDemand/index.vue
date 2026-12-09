<template>
    <ScreenPanel title="注册地分析" fill class="supply-demand">
        <template #extra>
            <div class="supply-demand__note">
                <span>按区县日均货运量(万吨)</span>
                <span>卡口 + 电子运单</span>
            </div>
        </template>

        <!-- <div class="supply-demand__stats">
            <div v-for="item in stats" :key="item.key" class="supply-demand__stat">
                <span class="supply-demand__stat-label">{{ item.label }}</span>
                <div class="supply-demand__stat-value">
                    {{ item.value }}<em>{{ item.unit }}</em>
                </div>
            </div>
        </div> -->

        <div class="supply-demand__chart">
            <BarChart :rows="rows" />
        </div>

        <div class="supply-demand__foot">10 个区县合计 36.6 万吨/日 · 运价指数以 2024 年 = 100</div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import BarChart from './BarChart'
import { supplyStats, freightRows } from './data'

export default {
    name: 'SupplyDemand',
    components: { ScreenPanel, BarChart },
    data() {
        return {
            stats: supplyStats,
            rows: freightRows
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
