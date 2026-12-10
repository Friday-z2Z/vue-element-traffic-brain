<template>
    <div class="water-cargo-volume">
        <div class="water-cargo-volume__stats">
            <div v-for="item in viewStats" :key="item.label" class="water-cargo-volume__stat">
                <div class="water-cargo-volume__stat-icon">
                    <img :src="item.icon" alt="">
                </div>
                <div class="water-cargo-volume__stat-body">
                    <div class="water-cargo-volume__stat-label">{{ item.label }}</div>
                    <div class="water-cargo-volume__stat-bottom">
                        <div class="water-cargo-volume__stat-value">{{ item.value }}<span>{{ item.unit }}</span></div>
                        <span class="water-cargo-volume__stat-change">▲ {{ item.change }}</span>
                    </div>
                </div>
            </div>
        </div>

        <ScreenModule title="航线货类构成" fill class="water-cargo-volume__chart-module">
            <template #extra>
                <span class="water-cargo-volume__chart-extra">沿海 / 内河 / 远洋</span>
            </template>
            <div class="water-cargo-volume__stack">
                <div class="water-cargo-volume__legend">
                    <div v-for="item in series" :key="item.name" class="water-cargo-volume__legend-item">
                        <i :style="{ background: item.color }" />
                        <span>{{ item.name }}</span>
                    </div>
                </div>
                <div class="water-cargo-volume__rows">
                    <div v-for="row in rows" :key="row.category" class="water-cargo-volume__row">
                        <span class="water-cargo-volume__row-label">{{ row.category }}</span>
                        <div class="water-cargo-volume__track">
                            <div
                                v-for="(segment, segIndex) in row.segments"
                                :key="segIndex"
                                class="water-cargo-volume__segment"
                                :class="{
                                    'is-first': segIndex === 0,
                                    'is-last': segIndex === row.segments.length - 1
                                }"
                                :style="{
                                    width: (animated ? segment.width : 0) + '%',
                                    background: segment.color
                                }"
                            />
                        </div>
                        <strong class="water-cargo-volume__row-total">{{ row.total.toLocaleString() }}</strong>
                    </div>
                </div>
            </div>
        </ScreenModule>
    </div>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule } from '@/views/screen/components'
import coalIcon from '@/assets/page-four/water-coal.png'
import oilIcon from '@/assets/page-four/water-oil.png'
import ironIcon from '@/assets/page-four/water-iron.png'
import { series, categories, totals, maxValue } from './data'

export default {
    name: 'WaterCargoVolume',
    components: { ScreenModule },
    mixins: [industryRecords],
    data() {
        return {
            baseStats: [
                { label: '煤炭运输量', value: '1,286', unit: '万吨', change: '3.9%', icon: coalIcon },
                { label: '原油运输量', value: '1,048', unit: '万吨', change: '3.9%', icon: oilIcon },
                { label: '铁矿石运输量', value: '1,952', unit: '万吨', change: '3.9%', icon: ironIcon }
            ],
            animated: false
        }
    },
    computed: {
        viewStats() {
            return this.shell(this.baseStats)
        },
        viewSeries() {
            return this.shell(series)
        },
        rows() {
            const viewSeries = this.viewSeries
            const viewTotals = this.shell(totals)
            return categories.map((category, rowIndex) => ({
                category,
                total: viewTotals[rowIndex] || 0,
                segments: viewSeries.map(item => ({
                    color: item.color,
                    width: maxValue ? ((item.data[rowIndex] || 0) / maxValue) * 100 : 0
                }))
            }))
        }
    },
    mounted() {
        this.$nextTick(() => {
            requestAnimationFrame(() => {
                this.animated = true
            })
        })
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
