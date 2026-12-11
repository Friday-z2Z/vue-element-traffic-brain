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
import { topicState } from '../../../travel/topic'

const TIMES = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']

// 站点名称取站点接口；分时段速度暂无接口，先保留等长零值占位
const PLACEHOLDER_ROWS = ['站点1', '站点2', '站点3', '站点4', '站点5', '站点6']

// 速度档位色阶：低速红 → 高速青
const SPEED_COLORS = {
    0: '#e6edf7',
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
        return { times: TIMES }
    },
    computed: {
        rows() {
            const stations = (topicState.bus.stations || []).slice(0, PLACEHOLDER_ROWS.length)
            const names = stations.length
                ? stations.map((row, index) => row.name || row.stationName || `站点${index + 1}`)
                : PLACEHOLDER_ROWS
            return names.map(name => ({ name, speeds: TIMES.map(() => 0) }))
        }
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
