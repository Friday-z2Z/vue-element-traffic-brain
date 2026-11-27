<template>
    <div class="road-emergency-event">
        <div class="road-emergency-event__stats">
            <button
                v-for="item in eventStats"
                :key="item.key"
                type="button"
                :class="['road-emergency-event__stat', `is-${item.tone}`, { 'is-active': item.key === activeStatus }]"
                @click="activeStatus = item.key"
            >
                <span class="road-emergency-event__icon-wrap">
                    <img class="road-emergency-event__icon" :src="item.icon" alt="">
                </span>
                <span class="road-emergency-event__stat-main">
                    <span class="road-emergency-event__stat-label">{{ item.label }}</span>
                    <span class="road-emergency-event__stat-value">
                        <strong>{{ item.value }}</strong><em>{{ item.unit }}</em>
                    </span>
                </span>
            </button>
        </div>

        <el-scrollbar class="road-emergency-event__scroll" wrap-class="scrollbar-wrapper">
            <ul class="road-emergency-event__list">
                <li v-for="item in currentList" :key="item.key" class="road-emergency-event__row">
                    <i class="road-emergency-event__dot" :style="dotStyle(item.color)" />
                    <strong class="road-emergency-event__type">{{ item.label }}</strong>
                    <span class="road-emergency-event__road">{{ item.road }}</span>
                    <span class="road-emergency-event__time">{{ item.time }}</span>
                    <span :class="['road-emergency-event__status', `is-${item.status}`]">
                        <i class="road-emergency-event__status-text">{{ statusText(item.status) }}</i>
                    </span>
                </li>
            </ul>
        </el-scrollbar>
    </div>
</template>

<script>
import { eventStats, eventListByStatus } from './data'

const statusTextMap = {
    pending: '待处置',
    processing: '处理中',
    disposed: '已处理'
}

export default {
    name: 'RoadEmergencyEvent',
    data() {
        return {
            eventStats,
            eventListByStatus,
            activeStatus: 'pending'
        }
    },
    computed: {
        currentList() {
            return this.eventListByStatus[this.activeStatus] || []
        }
    },
    methods: {
        statusText(status) {
            return statusTextMap[status] || ''
        },
        dotStyle(color) {
            return {
                backgroundColor: color,
                boxShadow: `0 0 0 3px ${color}33, 0 0 8px 2px ${color}66`
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.road-emergency-event {
    height: 100%;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;

    &__stats {
        flex: 0 0 auto;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
    }

    &__stat {
        min-width: 0;
        height: 56px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 0 12px;
        border: 0;
        border-radius: 10px;
        background: rgba(255,255,255,1);
        box-shadow: 0px 8px 16px -14px rgba(31,72,140,0.7);
        font: inherit;
        color: inherit;
        text-align: left;
        cursor: pointer;
        outline: none;

        // 未选中项悬浮提亮，已选中项保持自身高亮态
        &:not(.is-active) {
            @include screen-project-card-hover;
        }

        &.is-pending.is-active {
            background: linear-gradient(145deg, #fff4ee 0%, #ffe7d8 100%);
            border: 2px solid #ffd0b5;
        }

        &.is-processing.is-active {
            background: linear-gradient(145deg, #fff8ee 0%, #ffe9cc 100%);
            border: 2px solid #ffd9a8;
        }

        &.is-disposed.is-active {
            background: linear-gradient(145deg, #f2f8ff 0%, #e3efff 100%);
            border: 2px solid #bcdaff;
        }
    }

    &__icon-wrap {
        flex: 0 0 auto;
        width: 46px;
        height: 49px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    &__icon {
        width: 36px;
        height: 40px;
    }

    &__stat-main {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    &__stat-label {
        font-size: 13px;
        color: $screen-text-muted;
        white-space: nowrap;
    }

    &__stat-value {
        display: flex;
        align-items: baseline;
        white-space: nowrap;

        strong {
            font-size: 18px;
            font-weight: 700;
            line-height: 1;
            color: $screen-value-color;
        }

        em {
            margin-left: 2px;
            font-size: 13px;
            font-style: normal;
            font-weight: 400;
            color: $screen-text-muted;
        }
    }

    .is-pending.is-active &__stat-value strong {
        color: #f5483b;
    }

    .is-processing.is-active &__stat-value strong {
        color: #ff8f1f;
    }

    .is-disposed.is-active &__stat-value strong {
        color: #2f7ef5;
    }

    &__scroll {
        flex: 1 1 auto;
        min-height: 0;
        overflow: hidden;

        @include screen-el-scrollbar-view($fill: true);
        @include screen-el-scrollbar-thumb;

        ::v-deep .el-scrollbar__wrap {
            overflow-x: hidden;
        }
    }

    &__list {
        margin: 0;
        padding: 0;
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    &__row {
        height: 40px;
        box-sizing: border-box;
        display: grid;
        grid-template-columns: 12px 108px minmax(0, 1fr) 56px 76px;
        align-items: center;
        gap: 8px;
        padding: 0 12px;
        border-radius: 8px;
        background: linear-gradient(145deg, rgba(255, 255, 255, 0.93) 0%, rgba(246, 250, 255, 0.66) 100%);
        box-shadow: 0 2px 6px rgba(70, 120, 200, 0.06);
        @include screen-project-card-hover;
    }

    &__dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
    }

    &__type {
        font-size: 15px;
        font-weight: 700;
        color: $screen-value-color;
        white-space: nowrap;
    }

    &__road,
    &__time {
        font-size: 15px;
        color: $screen-text-muted;
        white-space: nowrap;
    }

    &__road {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    &__time {
        text-align: center;
    }

    &__status {
        height: 26px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 6px;
        color: #fff;
        font-weight: 400;
        white-space: nowrap;
        transform: skewX(-12deg);
        transform-origin: center;

        &-text {
            font-style: normal;
            transform: skewX(12deg);
        }

        &.is-pending {
            background: #f5483b;
        }

        &.is-processing {
            background: #ff8f1f;
        }

        &.is-disposed {
            background: #2f7ef5;
        }
    }
}
</style>
