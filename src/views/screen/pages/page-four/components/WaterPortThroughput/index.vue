<template>
    <div class="water-port-throughput">
        <div class="water-port-throughput__stats">
            <div v-for="item in viewStats" :key="item.label" class="water-port-throughput__stat">
                <div class="water-port-throughput__stat-icon">
                    <img :src="item.icon" alt="">
                </div>
                <div class="water-port-throughput__stat-body">
                    <div class="water-port-throughput__stat-label">{{ item.label }}</div>
                    <div class="water-port-throughput__stat-bottom">
                        <div class="water-port-throughput__stat-value">{{ item.value }}<span>{{ item.unit }}</span></div>
                        <span class="water-port-throughput__stat-change">▲ {{ item.change }}</span>
                    </div>
                </div>
            </div>
        </div>

        <div class="water-port-throughput__charts">
            <PiePanel class="water-port-throughput__pie" />
            <BarPanel class="water-port-throughput__bar" />
        </div>
    </div>
</template>

<script>
import industryRecords from '../../industry/records'
import throughputIcon from '@/assets/page-four/water-throughput.png'
import tradeIcon from '@/assets/page-four/water-trade.png'
import branchIcon from '@/assets/page-four/water-branch.png'
import PiePanel from './PiePanel'
import BarPanel from './BarPanel'

export default {
    name: 'WaterPortThroughput',
    components: {
        PiePanel,
        BarPanel
    },
    mixins: [industryRecords],
    data() {
        return {
            baseStats: [
                { label: '集装箱吞吐量', value: '3,724', unit: '万标箱', change: '3.9%', icon: throughputIcon },
                { label: '内贸线箱量', value: '1,008', unit: '万标箱', change: '3.9%', icon: tradeIcon },
                { label: '内支线箱量', value: '1,442', unit: '万标箱', change: '3.9%', icon: branchIcon }
            ]
        }
    },
    computed: {
        viewStats() {
            return this.shell(this.baseStats)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
