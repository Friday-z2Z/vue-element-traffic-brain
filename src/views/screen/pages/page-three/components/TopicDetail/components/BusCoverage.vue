<template>
    <div class="bus-coverage">
        <div
            v-for="item in items"
            :key="item.label"
            class="bus-coverage__card"
            :style="{ backgroundImage: `url('${cardBgImg}')` }"
        >
            <span class="bus-coverage__icon">
                <img :src="item.icon" alt="">
            </span>
            <span class="bus-coverage__label">{{ item.label }}</span>
            <span class="bus-coverage__value">{{ item.value }}<em>{{ item.unit }}</em></span>
        </div>
    </div>
</template>

<script>
import cardBgImg from '@/assets/page-three/bus-coverage-card.png'
import vehicleIcon from '@/assets/page-three/bus-coverage-vehicle.png'
import densityIcon from '@/assets/page-three/bus-coverage-density.png'
import { indicatorValue } from '../../../travel/topic'

// 覆盖度分析指标（展示配置，数值由接口提供）
const ITEMS = [
    { label: '万人公共交通车辆保有量', value: '21.4', unit: '辆/万人', icon: vehicleIcon },
    { label: '公共汽电车线路网密度', value: '3.2', unit: '公里/平方公里', icon: densityIcon }
]

export default {
    name: 'BusCoverage',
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
.bus-coverage {
    flex: 1 1 auto;
    min-height: 0;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
}

.bus-coverage__card {
    box-sizing: border-box;
    padding: 18px 12px 14px;
    background-color: transparent;
    background-repeat: no-repeat;
    background-size: 100% 100%;
    background-position: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 0;
}

.bus-coverage__icon {
    flex: 0 0 auto;
    width: 72px;
    height: 72px;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
        max-width: 100%;
        max-height: 100%;
        display: block;
    }
}

.bus-coverage__label {
    font-size: 13px;
    color: #3e5274;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
}

.bus-coverage__value {
    font-size: 26px;
    font-weight: 700;
    line-height: 1;
    color: #1b3a63;

    em {
        margin-left: 3px;
        font-size: 12px;
        font-style: normal;
        font-weight: 400;
        color: #5681a3;
    }
}
</style>
