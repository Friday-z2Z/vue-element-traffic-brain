<template>
    <ScreenModule title="站点OD">
        <div class="bus-ods__table">
            <div class="bus-ods__row is-head">
                <span class="bus-ods__cell">出发站点</span>
                <span class="bus-ods__cell">到达站点</span>
                <span class="bus-ods__cell is-count">客流量</span>
            </div>
            <div
                v-for="(row, index) in rows"
                :key="`od-${index}`"
                :class="['bus-ods__row', { 'is-stripe': index % 2 === 1 }]"
            >
                <span class="bus-ods__cell is-from">{{ row.from }}</span>
                <span class="bus-ods__cell is-to">{{ row.to }}</span>
                <span class="bus-ods__cell is-count">{{ row.count }}</span>
            </div>
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import { topicState } from '../../../travel/topic'

// OD 接口暂未提供，站点名取站点接口，客流量为零值占位
const EMPTY_ROWS = [
    { from: '—', to: '—', count: 0 },
    { from: '—', to: '—', count: 0 },
    { from: '—', to: '—', count: 0 },
    { from: '—', to: '—', count: 0 },
    { from: '—', to: '—', count: 0 }
]

export default {
    name: 'BusOds',
    components: { ScreenModule },
    data() {
        return { emptyRows: EMPTY_ROWS }
    },
    computed: {
        rows() {
            const stations = (topicState.bus.stations || []).map(row => row.name || row.stationName || '—')
            if (stations.length < 2) return this.emptyRows
            return this.emptyRows.map((item, index) => ({
                ...item,
                from: stations[index % stations.length],
                to: stations[(index + 1) % stations.length]
            }))
        }
    }
}
</script>

<style lang="scss" scoped>
.bus-ods__table {
    border: 1px dashed #7eb3f7;
    border-radius: 8px;
    overflow: hidden;
}

.bus-ods__row {
    display: grid;
    grid-template-columns: 1fr 1fr 96px;
    padding: 0 12px;

    &.is-head {
        height: 36px;
        background: #fff;

        .bus-ods__cell {
            color: #163e6b;
            font-weight: 700;
        }
    }

    &.is-stripe {
        background: #eef5ff;
    }
}

.bus-ods__cell {
    display: flex;
    align-items: center;
    height: 34px;
    font-size: 13px;
    min-width: 0;

    &.is-from {
        color: #1b6fd0;
        font-weight: 600;
    }

    &.is-to {
        color: #e34d59;
        font-weight: 600;
    }

    &.is-count {
        justify-content: flex-end;
        color: #163e6b;
        font-weight: 600;
    }
}
</style>
