<template>
    <div class="core-business-metrics">
        <div
            v-for="item in metrics"
            :key="item.key"
            class="core-business-metrics__item"
            title="点击查看区县分布"
            @click="openDrill(item)"
        >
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
        <MetricDistrictDialog :visible.sync="drillVisible" :metric="activeMetric" />
    </div>
</template>

<script>
import { coreBusinessMetrics } from './data'
import MetricDistrictDialog from './MetricDistrictDialog'

export default {
    name: 'CoreBusinessMetrics',
    components: { MetricDistrictDialog },
    props: {
        metrics: {
            type: Array,
            default: () => coreBusinessMetrics
        }
    },
    data() {
        return {
            drillVisible: false,
            activeMetric: null
        }
    },
    methods: {
        openDrill(item) {
            this.activeMetric = item
            this.drillVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
