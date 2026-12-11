<template>
    <ScreenModule title="接驳效率">
        <template #extra>
            <div class="bus-connection__actions">
                <el-select v-model="range" size="mini" class="bus-connection__range" popper-class="screen-select-dropdown">
                    <el-option label="100m范围" value="100" />
                    <el-option label="300m范围" value="300" />
                    <el-option label="500m范围" value="500" />
                </el-select>
                <button type="button" class="bus-connection__map-btn">地图圈选</button>
            </div>
        </template>

        <!-- 接驳设施统计 -->
        <div class="bus-connection__cards">
            <div v-for="item in cards" :key="item.label" class="bus-connection__card">
                <span class="bus-connection__card-icon" :style="{ background: item.color }">
                    <!-- 图标：各接驳设施白色线性图形 -->
                    <svg v-if="item.icon === 'metro'" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                        <rect x="4.5" y="5" width="15" height="11" rx="2.5" fill="#fff" />
                        <rect x="7" y="8" width="4" height="3.4" rx="0.6" :fill="item.color" />
                        <rect x="13" y="8" width="4" height="3.4" rx="0.6" :fill="item.color" />
                        <path d="M8 20l1.8-4h4.4L16 20" stroke="#fff" stroke-width="1.8" stroke-linecap="round" />
                    </svg>
                    <svg v-else-if="item.icon === 'node'" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                        <path d="M12 3a7 7 0 0 1 7 7c0 4.4-4.6 8.6-7 11-2.4-2.4-7-6.6-7-11a7 7 0 0 1 7-7Z" fill="#fff" />
                        <circle cx="12" cy="10" r="3" :fill="item.color" />
                    </svg>
                    <svg v-else-if="item.icon === 'bike'" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                        <circle cx="6" cy="17" r="3" stroke="#fff" stroke-width="1.7" />
                        <circle cx="18" cy="17" r="3" stroke="#fff" stroke-width="1.7" />
                        <path d="M6 17l4.4-7H14l4 7M10.4 10h6M8 10h3" stroke="#fff" stroke-width="1.7" stroke-linecap="round" />
                    </svg>
                    <svg v-else viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                        <circle cx="6" cy="17" r="3" stroke="#fff" stroke-width="1.7" />
                        <circle cx="18" cy="17" r="3" stroke="#fff" stroke-width="1.7" />
                        <path d="M6 17l4.4-7H14l4 7M10.4 10h6" stroke="#fff" stroke-width="1.7" stroke-linecap="round" />
                        <path d="M14 3l-3 5h3l-2 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </span>
                <span class="bus-connection__card-info">
                    <span class="bus-connection__card-label">{{ item.label }}</span>
                    <span class="bus-connection__card-value">{{ item.value }}<em>{{ item.unit }}</em></span>
                </span>
            </div>
        </div>

        <!-- 接驳站点清单 -->
        <div class="bus-connection__table">
            <div class="bus-connection__row is-head">
                <span class="bus-connection__cell is-name">站点名称</span>
                <span class="bus-connection__cell">站点类型</span>
                <span class="bus-connection__cell">距离</span>
                <span class="bus-connection__cell">换乘时间</span>
            </div>
            <div
                v-for="(row, index) in rows"
                :key="row.name"
                :class="['bus-connection__row', { 'is-stripe': index % 2 === 1 }]"
            >
                <span class="bus-connection__cell is-name">{{ row.name }}</span>
                <span class="bus-connection__cell">{{ row.type }}</span>
                <span class="bus-connection__cell">{{ row.distance }}</span>
                <span class="bus-connection__cell">{{ row.time }}</span>
            </div>
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import { topicState } from '../../../travel/topic'

// 接驳数据暂无接口，保留展示项与零值占位
const CARDS = [
    { label: '地铁站', value: '0', unit: '个', color: 'linear-gradient(180deg, #4e8fff 0%, #2d87ff 100%)', icon: 'metro' },
    { label: '公共自行车服务网点', value: '0', unit: '个', color: 'linear-gradient(180deg, #4e8fff 0%, #2d87ff 100%)', icon: 'node' },
    { label: '互联网租赁自行车', value: '0', unit: '辆', color: 'linear-gradient(180deg, #43d0a3 0%, #22b787 100%)', icon: 'bike' },
    { label: '互联网租赁电动车', value: '0', unit: '辆', color: 'linear-gradient(180deg, #8a6cf0 0%, #7c5cff 100%)', icon: 'e-bike' }
]

export default {
    name: 'BusConnection',
    components: { ScreenModule },
    data() {
        return {
            range: '100',
            cards: CARDS
        }
    },
    computed: {
        rows() {
            const stations = (topicState.bus.stations || []).slice(0, 4)
            return stations.length
                ? stations.map(row => ({
                    name: row.name || row.stationName || '—',
                    type: '公交站点',
                    distance: '—',
                    time: '—'
                }))
                : [{ name: '—', type: '—', distance: '—', time: '—' }]
        }
    }
}
</script>

<style lang="scss" scoped>
.bus-connection__actions {
    display: flex;
    align-items: center;
    gap: 8px;
}

.bus-connection__range {
    width: 96px;
}

// 筛选控件：白底蓝字圆角
.bus-connection__actions ::v-deep .el-input__inner {
    border-color: #bcdaff;
    background: #fff;
    color: #1b6fd0;
    font-weight: 600;
}

.bus-connection__map-btn {
    height: 28px;
    padding: 0 12px;
    border: 1px solid #bcdaff;
    border-radius: 4px;
    background: #fff;
    color: #1b6fd0;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
}

// 接驳设施统计卡
.bus-connection__cards {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
}

.bus-connection__card {
    box-sizing: border-box;
    height: 58px;
    padding: 9px 12px;
    border: 1px solid #bcdafe;
    border-radius: 8px;
    background: #fff;
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
}

.bus-connection__card-icon {
    flex: 0 0 auto;
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.bus-connection__card-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}

.bus-connection__card-label {
    font-size: 12px;
    color: #3e5274;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.bus-connection__card-value {
    font-size: 18px;
    font-weight: 700;
    line-height: 1;
    color: #1b3a63;

    em {
        margin-left: 2px;
        font-size: 11px;
        font-style: normal;
        font-weight: 400;
        color: #5681a3;
    }
}

// 接驳站点清单：占满模块剩余高度，空间不足时内部裁剪不撑破模块
.bus-connection__table {
    flex: 1 1 auto;
    min-height: 0;
    border: 1px dashed #7eb3f7;
    border-radius: 8px;
    overflow: hidden;
}

.bus-connection__row {
    display: grid;
    grid-template-columns: 1.7fr 1.3fr 0.6fr 0.7fr;
    padding: 0 12px;

    &.is-head {
        height: 36px;
        background: #fff;

        .bus-connection__cell {
            color: #163e6b;
            font-weight: 700;
        }
    }

    &.is-stripe {
        background: #eef5ff;
    }
}

.bus-connection__cell {
    display: flex;
    align-items: center;
    height: 34px;
    font-size: 12px;
    color: #3e5274;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    &.is-name {
        color: #163e6b;
        font-weight: 600;
    }
}
</style>
