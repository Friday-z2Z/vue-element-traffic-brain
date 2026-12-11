<template>
    <div class="port-safety-dynamic">
        <div class="port-safety-dynamic__head">
            <span>企业 / 位置</span>
            <span>预警类型</span>
            <span>发生时间</span>
            <span>状态</span>
        </div>

        <el-scrollbar class="port-safety-dynamic__scroll" wrap-class="scrollbar-wrapper">
            <ul class="port-safety-dynamic__list">
                <li v-for="item in safetyEvents" :key="item.key" class="port-safety-dynamic__row">
                    <span class="port-safety-dynamic__location">
                        <i class="port-safety-dynamic__dot" :style="dotStyle(item.color)" />
                        <span class="port-safety-dynamic__location-text">{{ item.location }}</span>
                    </span>
                    <span class="port-safety-dynamic__type">{{ item.type }}</span>
                    <span class="port-safety-dynamic__time">{{ item.time }}</span>
                    <span :class="['port-safety-dynamic__status', `is-${item.status}`]">
                        {{ item.statusLabel }}
                    </span>
                </li>
            </ul>
        </el-scrollbar>
    </div>
</template>

<script>
import { getPortDynamics } from '@/api/screen/emergency'
import { WARNING_TYPE_LABELS, LEVEL_COLORS, formatTimeHM } from '../../../../constants'

const statusLabelMap = {
    pending: '预警中',
    processing: '处理中',
    disposed: '已处置'
}

export default {
    name: 'PortSafetyDynamic',
    data() {
        return { safetyEvents: [] }
    },
    created() {
        this.fetchDynamics()
    },
    methods: {
        fetchDynamics() {
            getPortDynamics({
                page: 1,
                pageSize: 20,
                sortBy: 'triggeredAt',
                sortDirection: 'desc'
            }).then(res => {
                const list = (res.data && res.data.list) || []
                this.safetyEvents = list.map(item => ({
                    key: item.id,
                    location: item.enterpriseName || item.location || item.name || '',
                    type: WARNING_TYPE_LABELS[item.type] || item.type || '',
                    time: formatTimeHM(item.triggeredAt),
                    status: item.status === 'pending' ? 'warning' : item.status,
                    statusLabel: statusLabelMap[item.status] || '',
                    color: LEVEL_COLORS[item.level] || LEVEL_COLORS.low
                }))
            }).catch(() => {})
        },
        dotStyle(color) {
            return {
                backgroundColor: color,
                boxShadow: `0 0 0 3px ${color}22, 0 0 8px 2px ${color}55`
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.port-safety-dynamic {
    height: 100%;
    min-height: 0;
    display: flex;
    flex-direction: column;

    &__head,
    &__row {
        display: grid;
        grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr) 92px 60px;
        align-items: center;
        gap: 12px;
        padding: 0 12px;
    }

    &__head {
        flex: 0 0 auto;
        height: 34px;
        padding-right: 16px; // 补足 el-scrollbar__view 预留的 4px 滚动条宽度
        color: $screen-text-muted;
        font-size: 12px;
        font-weight: 600;

        // 第一列文字与下方圆点后的文字对齐
        > span:first-child {
            padding-left: 18px;
        }

        // 发生时间、状态与下方单元格一致居中
        > span:nth-child(3),
        > span:last-child {
            text-align: center;
        }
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
        gap: 4px;
    }

    &__row {
        height: 40px;
        box-sizing: border-box;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.52);
        color: $screen-value-color;
        font-size: 12px;
        @include screen-project-card-hover;

        &:nth-child(even) {
            background: rgba(233, 243, 255, 0.62);
        }
    }

    &__location {
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 8px;
    }

    &__location-text {
        min-width: 0;
        @include screen-ellipsis;
    }

    &__dot {
        flex: 0 0 auto;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        margin-left: 2px;
    }

    &__type,
    &__time {
        min-width: 0;
        white-space: nowrap;
        @include screen-ellipsis;
    }

    &__time {
        text-align: center;
    }

    &__status {
        height: 24px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 4px;
        font-size: 12px;
        font-weight: 600;
        white-space: nowrap;

        &.is-warning {
            background: rgba(245, 72, 59, 0.12);
            color: #f5483b;
        }

        &.is-processing {
            background: rgba(255, 143, 31, 0.14);
            color: #ff8f1f;
        }

        &.is-disposed {
            background: rgba(47, 126, 245, 0.12);
            color: #2f7ef5;
        }
    }
}
</style>
