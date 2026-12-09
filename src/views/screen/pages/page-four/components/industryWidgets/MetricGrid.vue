<template>
    <div class="metric-grid">
        <div v-for="item in items" :key="item.label" class="metric-grid__cell">
            <div class="metric-grid__label">{{ item.label }}</div>
            <div class="metric-grid__value" :style="{ color: item.color }">
                {{ item.value }}<span>{{ item.unit }}</span>
            </div>
            <div :class="['metric-grid__delta', item.down ? 'is-down' : 'is-up']">
                {{ item.down ? '▼' : '▲' }} {{ item.change }}
            </div>
            <svg v-if="item.spark" class="metric-grid__spark" viewBox="0 0 120 28" preserveAspectRatio="none">
                <path :d="sparkPath(item.spark)" fill="none" :stroke="item.color" stroke-width="2" />
            </svg>
        </div>
    </div>
</template>

<script>
export default {
    name: 'MetricGrid',
    props: {
        items: {
            type: Array,
            default: () => []
        }
    },
    methods: {
        sparkPath(values) {
            if (!values.length) return ''
            const min = Math.min(...values)
            const max = Math.max(...values)
            const span = max - min || 1
            return values.map((value, index) => {
                const x = values.length === 1 ? 0 : (index / (values.length - 1)) * 120
                const y = 26 - ((value - min) / span) * 22
                return `${index ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`
            }).join(' ')
        }
    }
}
</script>

<style lang="scss" scoped>
.metric-grid {
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: repeat(2, minmax(0, 1fr));
    gap: 8px;
}

.metric-grid__cell {
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    padding: 8px 10px 6px;
    border-radius: 8px;
    background: linear-gradient(180deg, #f8fbff, #eef5fe);
    border: 1px solid #e3ecfb;
}

.metric-grid__label {
    color: #7f97bd;
    font-size: 13px;
    line-height: 1.2;
}

.metric-grid__value {
    color: #2e6be6;
    font-size: 22px;
    font-weight: 700;
    line-height: 1.1;
    white-space: nowrap;

    span {
        margin-left: 4px;
        color: #7f97bd;
        font-size: 12px;
        font-weight: 400;
    }
}

.metric-grid__delta {
    font-size: 12px;
    font-weight: 700;
    line-height: 1.2;

    &.is-up { color: #d32b20; }
    &.is-down { color: #3e9e55; }
}

.metric-grid__spark {
    width: 100%;
    height: 28px;
    margin-top: 2px;
}
</style>
