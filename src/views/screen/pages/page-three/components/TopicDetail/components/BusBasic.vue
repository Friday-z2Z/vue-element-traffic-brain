<template>
    <div class="bus-basic">
        <!-- 顶部运力分段器：参考货运车船在线左侧顶部样式 -->
        <div class="bus-basic__tabs">
            <ScreenSegmenter
                v-model="activeTab"
                :options="segmenterOptions"
                variant="screen"
                block
            >
                <template #icon="{ item, active }">
                    <span :class="['bus-basic__tab', { 'is-active': active }]">
                        <span class="bus-basic__tab-label">{{ item.displayLabel }}</span>
                        <span class="bus-basic__tab-value">
                            {{ item.displayValue }}<em>{{ item.unit }}</em>
                        </span>
                    </span>
                </template>
            </ScreenSegmenter>
        </div>

        <!-- 运营企业卡片：2×2 等分 -->
        <div class="bus-basic__cards">
            <div
                v-for="card in cards"
                :key="card.name"
                class="bus-basic__card"
                :style="{ backgroundImage: `url('${cardBgImg}')` }"
            >
                <span class="bus-basic__card-icon" :style="{ background: card.color }">
                    <img :src="busIconImg" alt="">
                </span>
                <span class="bus-basic__card-info">
                    <span class="bus-basic__card-name">{{ card.name }}</span>
                    <span class="bus-basic__card-value">{{ card.vehicles }}<em>辆</em></span>
                </span>
                <span class="bus-basic__card-district">{{ card.district }}</span>
            </div>
        </div>

        <!-- 客位数 3D 环形图 + 图例 -->
        <div class="bus-basic__chart">
            <div class="bus-basic__pie">
                <Pie3DChart :data="pieData" unit="个" :distance="120" />
                <div class="bus-basic__pie-center">
                    <strong>{{ centerTotal }}</strong>
                    <span>客位数/个</span>
                </div>
            </div>
            <div class="bus-basic__legend">
                <div v-for="item in pieData" :key="item.name" class="bus-basic__legend-item">
                    <i class="bus-basic__legend-dot" :style="{ background: item.color }" />
                    <span class="bus-basic__legend-name">{{ item.name }}</span>
                    <span class="bus-basic__legend-value">{{ item.value }}</span>
                    <span class="bus-basic__legend-percent">{{ item.percent }}%</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { ScreenSegmenter } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart.vue'
import busIconImg from '@/assets/page-three/图标.png'
import cardBgImg from '@/assets/page-three/背景.png'

// 运力分段器演示数值（待接口接入后替换）
const TABS = [
    { key: 'enterprise', label: '企业数', value: '4', unit: '家' },
    { key: 'vehicle', label: '车辆数', value: '1000', unit: '辆' },
    { key: 'staff', label: '从业人员', value: '2000', unit: '人' },
    { key: 'line', label: '线路数', value: '520', unit: '条' }
]

// 企业卡片演示数据；颜色与 3D 饼图扇区一致
const CARDS = [
    { name: '市公交集团', vehicles: 520, district: '海曙', color: '#2D87FF' },
    { name: '镇海公交', vehicles: 200, district: '镇海', color: '#7C5CFF' },
    { name: '北仑公交', vehicles: 180, district: '北仑', color: '#4B93F5' },
    { name: '鄞州公交', vehicles: 100, district: '鄞州', color: '#2FBF9B' }
]

// 客位数占比演示数据（数值与百分比取自设计稿）
const PIE_DATA = [
    { name: '市公交集团', value: 520, percent: '55.2', color: '#2D87FF' },
    { name: '镇海公交', value: 200, percent: '30.1', color: '#7C5CFF' },
    { name: '北仑公交', value: 180, percent: '9.0', color: '#4B93F5' },
    { name: '鄞州公交', value: 100, percent: '5.7', color: '#2FBF9B' }
]

export default {
    name: 'BusBasic',
    components: { ScreenSegmenter, Pie3DChart },
    data() {
        return {
            busIconImg,
            cardBgImg,
            activeTab: 'enterprise',
            cards: CARDS,
            pieData: PIE_DATA,
            centerTotal: '30,000'
        }
    },
    computed: {
        segmenterOptions() {
            return TABS.map(tab => ({
                value: tab.key,
                label: '',
                icon: 'custom',
                displayLabel: tab.label,
                displayValue: tab.value,
                unit: tab.unit
            }))
        }
    }
}
</script>

<style lang="scss" scoped>
.bus-basic {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

// 顶部运力分段器（样式参考货运车船在线左侧顶部分段器）
.bus-basic__tabs {
    flex: 0 0 auto;

    ::v-deep .screen-segmenter.is-screen .el-segmenter {
        height: 56px;
        padding: 0;
        gap: 8px;
        background: transparent;
    }

    ::v-deep .screen-segmenter.is-screen .el-segmenter__item {
        height: 100%;
        padding: 0;
        border: 1px solid rgba(255, 255, 255, 0.92);
        border-radius: 7px;
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.55) 100%);
        box-shadow: inset 0 1px 0 0 #fff, 0 1px 2px 0 rgba(40, 80, 150, 0.07);
        overflow: hidden;
    }

    ::v-deep .screen-segmenter.is-screen .el-segmenter__item.is-active {
        border-color: rgba(255, 255, 255, 0.5);
        background: linear-gradient(180deg, #6A9DFF 0%, #2D87FF 100%);
        box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.45),
            0 8px 16px -8px rgba(45, 135, 255, 0.72),
            0 2px 0 0 #2D87FF;
    }

    ::v-deep .screen-segmenter.is-screen .el-segmenter__slider {
        opacity: 0 !important;
    }
}

.bus-basic__tab {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    width: 100%;
    height: 100%;
    padding: 6px 8px;
    text-align: center;

    &.is-active {
        .bus-basic__tab-label {
            color: rgba(255, 255, 255, 0.9);
        }

        .bus-basic__tab-value {
            color: $--color-white;

            em {
                color: rgba(255, 255, 255, 0.86);
            }
        }
    }
}

.bus-basic__tab-label {
    font-size: 12px;
    font-weight: 500;
    color: $screen-title-color;
    white-space: nowrap;
    line-height: 1.2;
}

.bus-basic__tab-value {
    font-size: 18px;
    font-weight: 700;
    line-height: 1;
    color: $screen-blue;
    white-space: nowrap;

    em {
        margin-left: 2px;
        font-size: 11px;
        font-style: normal;
        font-weight: 400;
        color: $screen-value-color;
    }
}

// 企业卡片 2×2
.bus-basic__cards {
    flex: 0 0 auto;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
}

.bus-basic__card {
    position: relative;
    height: 64px;
    padding: 10px 12px;
    background-color: transparent;
    background-repeat: no-repeat;
    background-size: 100% 100%;
    background-position: center;
    display: flex;
    align-items: center;
    gap: 10px;
}

.bus-basic__card-icon {
    flex: 0 0 auto;
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
        width: 22px;
        height: 22px;
        display: block;
    }
}

.bus-basic__card-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}

.bus-basic__card-name {
    font-size: 13px;
    font-weight: 600;
    color: #1b3a63;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.bus-basic__card-value {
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

.bus-basic__card-district {
    position: absolute;
    top: 6px;
    right: 10px;
    font-size: 12px;
    color: #8ba2c3;
}

// 3D 环形图 + 图例
.bus-basic__chart {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    align-items: stretch;
    gap: 8px;
}

.bus-basic__pie {
    flex: 1 1 auto;
    min-width: 0;
    position: relative;
}

.bus-basic__pie-center {
    position: absolute;
    left: 50%;
    top: 44%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    pointer-events: none;
    white-space: nowrap;

    strong {
        font-size: 22px;
        font-weight: 700;
        color: #163e6b;
        line-height: 1;
    }

    span {
        font-size: 12px;
        color: #5681a3;
    }
}

.bus-basic__legend {
    flex: 0 0 auto;
    width: 168px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 10px;
}

.bus-basic__legend-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
}

.bus-basic__legend-dot {
    flex: 0 0 auto;
    width: 8px;
    height: 8px;
    border-radius: 50%;
}

.bus-basic__legend-name {
    flex: 1 1 auto;
    color: #3e5274;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.bus-basic__legend-value {
    color: #1b3a63;
    font-weight: 700;
}

.bus-basic__legend-percent {
    color: #8ba2c3;
    min-width: 40px;
    text-align: right;
}
</style>
