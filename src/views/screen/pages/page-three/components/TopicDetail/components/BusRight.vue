<template>
    <ScreenPanel fill class="bus-right">
        <!-- 顶部线路/站点分析切换 -->
        <div class="bus-right__tabs">
            <ScreenSegmenter
                v-model="activeTab"
                :options="segmenterOptions"
                variant="screen"
                block
            >
                <template #icon="{ item, active }">
                    <span :class="['bus-right__tab', { 'is-active': active }]">
                        {{ item.displayLabel }}
                    </span>
                </template>
            </ScreenSegmenter>
        </div>
        <el-scrollbar class="bus-right__scroll" wrap-class="scrollbar-wrapper">
            <template v-if="activeTab === 'route'">
                <BusRoute />
                <BusSpeed />
                <BusPunctuality />
                <BusLineFlow class="bus-right__flow" />
                <BusOds />
            </template>
            <template v-else-if="activeTab === 'station'">
                <BusStation />
                <BusStationFlow class="bus-right__flow" />
                <BusRouteFlow class="bus-right__flow" />
                <BusConnection class="bus-right__fill" />
            </template>
            <div v-else class="bus-right__placeholder">暂无数据</div>
        </el-scrollbar>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenSegmenter } from '@/views/screen/components'
import BusRoute from './BusRoute'
import BusSpeed from './BusSpeed'
import BusPunctuality from './BusPunctuality'
import BusLineFlow from './BusLineFlow'
import BusOds from './BusOds'
import BusStation from './BusStation'
import BusStationFlow from './BusStationFlow'
import BusRouteFlow from './BusRouteFlow'
import BusConnection from './BusConnection'

// 右侧分析维度切换（线路 / 站点）
const TABS = [
    { key: 'route', label: '线路分析' },
    { key: 'station', label: '站点分析' }
]

export default {
    name: 'BusRight',
    components: { ScreenPanel, ScreenSegmenter, BusRoute, BusSpeed, BusPunctuality, BusLineFlow, BusOds, BusStation, BusStationFlow, BusRouteFlow, BusConnection },
    data() {
        return { activeTab: 'route' }
    },
    computed: {
        segmenterOptions() {
            return TABS.map(tab => ({
                value: tab.key,
                label: '',
                icon: 'custom',
                displayLabel: tab.label
            }))
        }
    }
}
</script>

<style lang="scss" scoped>
.bus-right {
    min-height: 0;

    &__tabs {
        flex: 0 0 auto;
        margin-bottom: 12px;

        // 尺寸与配色参考基础分析运力分段器；高度按设计稿为 44px 单行按钮
        ::v-deep .screen-segmenter.is-screen .el-segmenter {
            height: 44px;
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

    &__tab {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        font-size: 14px;
        font-weight: 500;
        color: $screen-title-color;
        white-space: nowrap;

        &.is-active {
            color: #fff;
            font-weight: 700;
        }
    }

    // 滚动内容区：tabs 固定，模块纵向排列，超出面板高度可滚动
    &__scroll {
        flex: 1 1 auto;
        min-height: 0;

        ::v-deep .el-scrollbar__view {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        // fill 开启后内容区最小高度撑满滚动容器，最后一个模块才能吃掉剩余高度
        @include screen-el-scrollbar-view(4px, true);
        @include screen-el-scrollbar-thumb;
    }

    // 站点分析三个模块：前两个固定 200px，第三个占满剩余高度
    &__flow {
        flex: 0 0 200px;
        height: 200px;
        overflow: hidden;
    }

    &__fill {
        flex: 1 1 0;
        min-height: 0;
        overflow: hidden;
    }

    &__placeholder {
        min-height: 240px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        color: $screen-text-muted;
        pointer-events: auto;
    }
}
</style>
