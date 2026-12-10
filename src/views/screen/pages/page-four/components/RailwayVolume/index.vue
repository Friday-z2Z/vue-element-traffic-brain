<template>
    <div class="railway-volume">
        <div class="railway-volume__body">
            <div class="railway-volume__panel">
                <div class="railway-volume__panel-head">
                    <span class="railway-volume__panel-title">客运量</span>
                    <span class="railway-volume__panel-extra">年/月/旬累计 · 万人</span>
                </div>
                <div class="railway-volume__hero">
                    <div class="railway-volume__hero-label">年累计客运量</div>
                    <div class="railway-volume__hero-value">{{ passengerHero.value }}<span>万人</span></div>
                    <span class="railway-volume__hero-trend">{{ passengerHero.trend }}</span>
                </div>
                <div class="railway-volume__cards">
                    <div v-for="item in passengerCards" :key="item.label" class="railway-volume__card">
                        <div class="railway-volume__card-label">{{ item.label }}</div>
                        <div class="railway-volume__card-bottom">
                            <div class="railway-volume__card-value">{{ item.value }}<span>{{ item.unit }}</span></div>
                            <span v-if="item.trend" class="railway-volume__card-trend">{{ item.trend }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="railway-volume__panel">
                <div class="railway-volume__panel-head">
                    <span class="railway-volume__panel-title">货运量</span>
                    <span class="railway-volume__panel-extra">年/月累计 · 万吨</span>
                </div>
                <div class="railway-volume__hero">
                    <div class="railway-volume__hero-label">年累计货运量</div>
                    <div class="railway-volume__hero-value">{{ freightHero.value }}<span>万吨</span></div>
                    <span class="railway-volume__hero-trend">{{ freightHero.trend }}</span>
                </div>
                <div class="railway-volume__cards">
                    <div v-for="item in freightCards" :key="item.label" class="railway-volume__card">
                        <div class="railway-volume__card-label">{{ item.label }}</div>
                        <div class="railway-volume__card-bottom">
                            <div class="railway-volume__card-value">{{ item.value }}<span>{{ item.unit }}</span></div>
                            <span v-if="item.trend" class="railway-volume__card-trend">{{ item.trend }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import industryRecords from '../../industry/records'

export default {
    name: 'RailwayVolume',
    mixins: [industryRecords],
    data() {
        return {
            basePassengerCards: [
                { label: '月累计客运量', value: '476', unit: '万人', trend: '+30.1%' },
                { label: '旬累计客运量', value: '7,666', unit: '万人', trend: '+30.1%' },
                { label: '发送量', value: '1,997', unit: '万人', trend: '' },
                { label: '到达量', value: '2,536', unit: '万人', trend: '' }
            ],
            baseFreightCards: [
                { label: '月累计货运量', value: '9,998', unit: '万吨', trend: '+30.1%' }
            ]
        }
    },
    computed: {
        passengerCards() {
            return this.shapedStats(this.basePassengerCards)
        },
        freightCards() {
            return this.shapedStats(this.baseFreightCards)
        },
        passengerHero() {
            return this.shapedStats([{ label: '年累计客运量', value: '34,322', unit: '万人', trend: '+30.1%' }])[0]
        },
        freightHero() {
            return this.shapedStats([{ label: '年累计货运量', value: '139,948', unit: '万吨', trend: '+30.1%' }])[0]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
