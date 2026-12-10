<template>
    <ScreenPanel fill mode="sub" title="运行分析" class="public-bike-right">
        <WeeklyOrders class="public-bike-right__module" />
        <MonthlyTrend class="public-bike-right__module" />
        <AnnualTrend class="public-bike-right__module" />
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule } from '@/views/screen/components'
import WeeklyOrders from './components/WeeklyOrders'
import MonthlyTrend from './components/MonthlyTrend'
import AnnualTrend from './components/AnnualTrend'

export default {
    name: 'PublicBikeRight',
    components: { ScreenPanel, ScreenModule, WeeklyOrders, MonthlyTrend, AnnualTrend }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
