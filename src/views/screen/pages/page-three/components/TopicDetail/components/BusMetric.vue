<template>
    <div class="bus-metric-grid">
        <div
            v-for="item in items"
            :key="item.label"
            class="bus-metric-grid__card"
            :style="{ backgroundImage: `url('${cardBgImg}')` }"
        >
            <span class="bus-metric-grid__icon" :style="{ background: item.color }">
                <img :src="item.icon" alt="">
            </span>
            <span class="bus-metric-grid__info">
                <span class="bus-metric-grid__label">{{ item.label }}</span>
                <span class="bus-metric-grid__value">{{ item.value }}<em>{{ item.unit }}</em></span>
            </span>
        </div>
    </div>
</template>

<script>
import cardBgImg from '@/assets/page-three/背景.png'
import gaugeIcon from '@/assets/page-three/bus-metric-gauge.png'
import seatIcon from '@/assets/page-three/bus-metric-seat.png'
import gridIcon from '@/assets/page-three/bus-metric-grid.png'
import personIcon from '@/assets/page-three/bus-metric-person.png'
import crowdIcon from '@/assets/page-three/bus-metric-crowd.png'
import busIcon from '@/assets/page-three/bus-metric-bus.png'
import pieIcon from '@/assets/page-three/bus-metric-pie.png'
import checkIcon from '@/assets/page-three/bus-metric-check.png'
import warningIcon from '@/assets/page-three/bus-metric-warning.png'
import { indicatorValue } from '../../../travel/topic'

// 运行效率分析统计项（左右、上下按 Frame 0~8 顺序取图）；颜色：蓝 / 绿 / 紫
const ITEMS = [
    { label: '低效线路比例', value: '6.6', unit: '%', color: '#2D87FF', icon: gaugeIcon },
    { label: '上座率', value: '58', unit: '%', color: '#2D87FF', icon: seatIcon },
    { label: '满载率', value: '62', unit: '%', color: '#2D87FF', icon: gridIcon },
    { label: '百公里人次', value: '210', unit: '人次/百公里', color: '#2FBF9B', icon: personIcon },
    { label: '班次客流', value: '28', unit: '人次/班次', color: '#2FBF9B', icon: crowdIcon },
    { label: '车均人次', value: '200', unit: '人次/车·日', color: '#2FBF9B', icon: busIcon },
    { label: '非营运里程占比', value: '1.8', unit: '%', color: '#7C5CFF', icon: pieIcon },
    { label: '高峰时段班次完成率', value: '100', unit: '辆', color: '#7C5CFF', icon: checkIcon },
    { label: '低效线路', value: '34', unit: '条', color: '#7C5CFF', icon: warningIcon }
]

export default {
    name: 'BusMetric',
    data() {
        return { cardBgImg }
    },
    computed: {
        items() {
            return ITEMS.map(item => {
                const value = indicatorValue([item.label])
                return { ...item, value: value.value, unit: value.unit || item.unit }
            })
        }
    }
}
</script>

<style lang="scss" scoped>
.bus-metric-grid {
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-auto-rows: 56px;
    gap: 8px;
    overflow-y: auto;
    overflow-x: hidden;

    @include screen-el-scrollbar-view;
    @include screen-el-scrollbar-thumb;
}

.bus-metric-grid__card {
    box-sizing: border-box;
    padding: 10px 12px;
    background-color: transparent;
    background-repeat: no-repeat;
    background-size: 100% 100%;
    background-position: center;
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
}

.bus-metric-grid__icon {
    flex: 0 0 auto;
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
        width: 20px;
        height: 20px;
        display: block;
    }
}

.bus-metric-grid__info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}

.bus-metric-grid__label {
    font-size: 13px;
    font-weight: 600;
    color: #1b3a63;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.bus-metric-grid__value {
    font-size: 17px;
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
</style>
