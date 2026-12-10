<template>
    <ScreenModule title="线路运行速度">
        <div class="bus-speed__grid">
            <!-- 左上角占位 -->
            <span class="bus-speed__corner" />
            <span v-for="time in times" :key="time" class="bus-speed__time">{{ time }}</span>
            <template v-for="row in rows">
                <span :key="`${row.name}-name`" class="bus-speed__station">{{ row.name }}</span>
                <span
                    v-for="(speed, index) in row.speeds"
                    :key="`${row.name}-${index}`"
                    class="bus-speed__cell"
                    :style="{ background: cellColor(speed) }"
                >{{ speed }}</span>
            </template>
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'

const TIMES = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']

// 各站点分时段运行速度（演示数据，待接口接入后替换）
const ROWS = [
    { name: '站点1', speeds: [10, 30, 40, 30, 40, 30, 10, 20, 40] },
    { name: '站点2', speeds: [10, 40, 40, 50, 40, 40, 10, 20, 40] },
    { name: '站点3', speeds: [10, 40, 40, 40, 40, 40, 10, 20, 40] },
    { name: '站点4', speeds: [10, 40, 40, 50, 40, 40, 10, 20, 40] },
    { name: '站点5', speeds: [10, 30, 40, 30, 40, 30, 10, 20, 40] },
    { name: '站点6', speeds: [10, 40, 40, 40, 40, 40, 10, 20, 40] }
]

// 速度档位色阶：低速红 → 高速青
const SPEED_COLORS = {
    10: '#f4635c',
    20: '#ffc069',
    30: '#ffa94d',
    40: '#7dcf82',
    50: '#4ecbdd'
}

export default {
    name: 'BusSpeed',
    components: { ScreenModule },
    data() {
        return { times: TIMES, rows: ROWS }
    },
    methods: {
        cellColor(speed) {
            return SPEED_COLORS[speed] || SPEED_COLORS[40]
        }
    }
}
</script>

<style lang="scss" scoped>
.bus-speed__grid {
    display: grid;
    grid-template-columns: 44px repeat(9, minmax(0, 1fr));
    gap: 4px;
    align-items: stretch;
}

.bus-speed__corner {
    flex: 0 0 auto;
}

.bus-speed__time {
    font-size: 12px;
    color: #5681a3;
    text-align: center;
    line-height: 26px;
    white-space: nowrap;
}

.bus-speed__station {
    font-size: 12px;
    color: #5681a3;
    line-height: 26px;
    white-space: nowrap;
}

.bus-speed__cell {
    height: 26px;
    border-radius: 5px;
    color: #fff;
    font-size: 12px;
    font-weight: 700;
    text-align: center;
    line-height: 26px;
}
</style>
