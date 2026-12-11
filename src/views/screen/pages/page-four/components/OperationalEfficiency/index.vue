<template>
    <div class="operational-efficiency">
        <div
            v-for="item in indicators"
            :key="item.label"
            class="operational-efficiency__item"
            title="点击查看区县分布"
            @click="$emit('drill', operationMetric(item))"
        >
            <div class="operational-efficiency__ring">
                <vue-ellipse-progress
                    :progress="item.progress"
                    :legend-value="item.value"
                    :size="80"
                    :thickness="12"
                    :empty-thickness="12"
                    line="rect"
                    color="#2F6BFF"
                    empty-color="#E3ECFB"
                    color-fill="#F4F8FF"
                    :dot="0"
                    :legend="true"
                    angle="-90"
                    animation="default 900 200"
                >
                    <template v-slot:default>
                        <div class="operational-efficiency__legend" :class="{ 'is-stacked': item.unit }">
                            <span class="operational-efficiency__value">{{ formatValue(item, item.value) }}</span>
                            <span v-if="item.unit" class="operational-efficiency__unit">{{ item.unit }}</span>
                        </div>
                    </template>
                </vue-ellipse-progress>
            </div>
            <div class="operational-efficiency__label">{{ item.label }}</div>
        </div>
    </div>
</template>

<script>
const defaultIndicators = [
    { label: '营业利润率', progress: 10.33, value: 10.33, suffix: '%', unit: '' },
    { label: '企业负债率', progress: 53.75, value: 53.75, suffix: '%', unit: '' },
    { label: '总资产周转天数', progress: 61.2, value: 612, suffix: '', unit: '天' }
]

export default {
    name: 'OperationalEfficiency',
    props: {
        indicators: {
            type: Array,
            default: () => defaultIndicators
        }
    },
    methods: {
        operationMetric(item) {
            return {
                key: item.key,
                label: item.label,
                value: item.value,
                unit: item.suffix === '%' ? '%' : (item.unit || ''),
                change: ''
            }
        },
        formatValue(item, value) {
            if (value === null || value === undefined || value === '') return '-'
            const num = Number(value)
            if (Number.isNaN(num)) return '-'
            if (item.suffix === '%') return `${num.toFixed(2)}%`
            return `${Math.round(num)}`
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
