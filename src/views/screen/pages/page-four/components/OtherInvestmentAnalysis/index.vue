<template>
    <ScreenModule hide-icon title="投资数据分析" fill class="other-investment-analysis">
        <div class="other-investment-analysis__stats">
            <div v-for="item in stats" :key="item.label" class="other-investment-analysis__stat">
                <div class="other-investment-analysis__stat-icon">
                    <img :src="item.icon" alt="">
                </div>
                <div class="other-investment-analysis__stat-body">
                    <div class="other-investment-analysis__stat-label">{{ item.label }}</div>
                    <div class="other-investment-analysis__stat-value">
                        {{ item.value }}<span>{{ item.unit }}</span>
                    </div>
                    <div class="other-investment-analysis__stat-change">▲ {{ item.change }}</div>
                </div>
            </div>
        </div>
        <div class="other-investment-analysis__chart">
            <BarPanel />
        </div>
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule } from '@/views/screen/components'
import BarPanel from './BarPanel'
import { stats as demoStats } from './data'

export default {
    name: 'OtherInvestmentAnalysis',
    components: {
        ScreenModule,
        BarPanel
    },
    mixins: [industryRecords],
    computed: {
        stats() {
            return this.shapedStats(demoStats)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
