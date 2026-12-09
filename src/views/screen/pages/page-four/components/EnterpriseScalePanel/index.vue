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

export default {
    name: 'EnterpriseScalePanel',
    mixins: [BarGrowInMixin],
    props: {
        // 接口数据：{ statusStats, capitalScales }，null 表示接口不可用
        data: {
            type: Object,
            default: null
        }
    },
    computed: {
        statusStats() {
            return (this.data && this.data.statusStats) || []
        },
        capitalScales() {
            return (this.data && this.data.capitalScales) || []
        },
        maxValue() {
            return Math.max(...this.capitalScales.map(item => Number(item.value) || 0), 1)
        }
    },
    methods: {
        barWidth(value) {
            return Math.round(((Number(value) || 0) / this.maxValue) * 100)
        },
        formatValue(value) {
            return (Number(value) || 0).toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
