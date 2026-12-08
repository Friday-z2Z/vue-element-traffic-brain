<template>
    <div class="core-business-metrics">
        <div v-for="item in metrics" :key="item.key" class="core-business-metrics__item">
            <div class="core-business-metrics__icon">
                <img :src="item.icon" alt="">
            </div>
            <div class="core-business-metrics__body">
                <div class="core-business-metrics__head">
                    <span class="core-business-metrics__label">{{ item.label }}</span>
                    <strong :class="['core-business-metrics__change', `is-${item.tone}`]">{{ item.change }}</strong>
                </div>
                <div class="core-business-metrics__value">
                    {{ item.value }}<span>{{ item.unit }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { coreBusinessMetrics } from './data'

export default {
    name: 'CoreBusinessMetrics',
    props: {
        metrics: {
            type: Array,
            default: () => coreBusinessMetrics
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
