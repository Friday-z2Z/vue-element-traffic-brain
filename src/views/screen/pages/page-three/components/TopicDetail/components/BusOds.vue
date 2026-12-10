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
                :key="`${row.from}-${row.to}`"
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

// 站点OD客流（演示数据，待接口接入后替换）
const ROWS = [
    { from: '宁波火车北站', to: '鼓楼', count: 300 },
    { from: '鼓楼', to: '天一广场', count: 260 },
    { from: '天一广场', to: '江厦桥东', count: 210 },
    { from: '江厦桥东', to: '甬江大桥', count: 160 },
    { from: '甬江大桥', to: '常洪隧道', count: 120 }
]

export default {
    name: 'BusOds',
    components: { ScreenModule },
    data() {
        return { rows: ROWS }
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
