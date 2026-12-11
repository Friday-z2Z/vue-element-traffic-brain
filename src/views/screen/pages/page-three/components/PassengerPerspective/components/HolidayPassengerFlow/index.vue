<template>
    <div class="holiday-flow">
        <div class="holiday-flow__stats">
            <div class="holiday-flow__stat holiday-flow__stat--total">
                <div class="holiday-flow__stat-value holiday-flow__stat-value--total">
                    {{ formatValue(data.grand) }}<em>{{ data.unit || '人次' }}</em>
                </div>
                <span class="holiday-flow__stat-label">总客运量</span>
            </div>
            <div
                v-for="item in data.items"
                :key="item.name"
                class="holiday-flow__stat"
            >
                <div class="holiday-flow__stat-value">
                    {{ formatValue(item.total) }}
                </div>
                <span class="holiday-flow__stat-label">{{ item.name }}</span>
            </div>
        </div>

        <div class="holiday-flow__chart">
            <HolidayFlowChart :data="data" />
        </div>
    </div>
</template>

<script>
import HolidayFlowChart from './Chart'

export default {
    name: 'HolidayPassengerFlow',
    components: { HolidayFlowChart },
    props: {
        data: {
            type: Object,
            required: true
        }
    },
    methods: {
        formatValue(value) {
            if (value === null || value === undefined || value === '') return '-'
            const num = Number(value)
            return Number.isNaN(num) ? '-' : num.toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
