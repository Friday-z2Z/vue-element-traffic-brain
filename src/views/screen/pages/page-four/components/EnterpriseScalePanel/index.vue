<template>
    <div class="enterprise-scale">
        <div class="enterprise-scale__stats">
            <div
                v-for="item in statusStats"
                :key="item.key"
                :class="['enterprise-scale__stat', `is-${item.tone}`]"
            >
                <div class="enterprise-scale__stat-label">{{ item.label }}</div>
                <div class="enterprise-scale__stat-value">
                    <strong>{{ item.value }}</strong><span>{{ item.unit }}</span>
                </div>
            </div>
        </div>

        <div class="enterprise-scale__bars">
            <div
                v-for="(item, index) in capitalScales"
                :key="item.key"
                class="enterprise-scale__row"
            >
                <span class="enterprise-scale__label">{{ item.label }}</span>
                <div class="enterprise-scale__track">
                    <div
                        class="enterprise-scale__fill"
                        :style="barWidthGrowStyle(barWidth(item.value), index)"
                    />
                </div>
                <strong class="enterprise-scale__value">{{ formatValue(item.value) }}</strong>
            </div>
        </div>
    </div>
</template>

<script>
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import { statusStats, capitalScales } from './data'

const maxValue = Math.max(...capitalScales.map(item => item.value))

export default {
    name: 'EnterpriseScalePanel',
    mixins: [BarGrowInMixin],
    data() {
        return {
            statusStats,
            capitalScales
        }
    },
    methods: {
        barWidth(value) {
            return Math.round((value / maxValue) * 100)
        },
        formatValue(value) {
            return Number(value).toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
