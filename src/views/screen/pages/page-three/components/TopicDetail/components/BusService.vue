<template>
    <div class="bus-service">
        <div
            v-for="item in items"
            :key="item.label"
            class="bus-service__card"
            :style="{ backgroundImage: `url('${cardBgImg}')` }"
        >
            <span class="bus-service__icon">
                <!-- 时钟图标：白色线框，与设计稿一致 -->
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" stroke="#fff" stroke-width="2" />
                    <path d="M12 7.5v5l3.5 2" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
            </span>
            <span class="bus-service__info">
                <span class="bus-service__label">{{ item.label }}</span>
                <span class="bus-service__value">{{ item.value }}<em>{{ item.unit }}</em></span>
            </span>
        </div>
    </div>
</template>

<script>
import cardBgImg from '@/assets/page-three/bus-service-card.png'
import { indicatorValue } from '../../../travel/topic'

// 服务水平分析指标（展示配置，数值由接口提供）
const ITEMS = [
    { label: '首末班车正点率', value: '96.8', unit: '%' }
]

export default {
    name: 'BusService',
    data() {
        return { cardBgImg }
    },
    computed: {
        items() {
            return ITEMS.map(item => {
                const value = indicatorValue([item.label, 'onTimeRate', 'punctualityRate'])
                return { ...item, value: value.value, unit: value.unit || item.unit }
            })
        }
    }
}
</script>

<style lang="scss" scoped>
.bus-service {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;
    overflow-x: hidden;

    @include screen-el-scrollbar-view;
    @include screen-el-scrollbar-thumb;
}

.bus-service__card {
    flex: 0 0 auto;
    box-sizing: border-box;
    height: 58px;
    padding: 9px 14px;
    background-color: transparent;
    background-repeat: no-repeat;
    background-size: 100% 100%;
    background-position: center;
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
}

.bus-service__icon {
    flex: 0 0 auto;
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: linear-gradient(180deg, #4e8fff 0%, #2d87ff 100%);
    display: flex;
    align-items: center;
    justify-content: center;
}

.bus-service__info {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
}

.bus-service__label {
    font-size: 13px;
    font-weight: 600;
    color: #1b3a63;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.bus-service__value {
    font-size: 18px;
    font-weight: 700;
    line-height: 1;
    color: #1b3a63;

    em {
        margin-left: 2px;
        font-size: 12px;
        font-style: normal;
        font-weight: 400;
        color: #5681a3;
    }
}
</style>
