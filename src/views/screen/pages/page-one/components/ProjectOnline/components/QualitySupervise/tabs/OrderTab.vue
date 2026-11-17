<template>
    <div class="quality-supervise__body">
        <!-- 工单汇总 -->
        <div class="quality-supervise__report">
            <div v-for="item in orderSummary" :key="item.key" class="quality-supervise__report-item">
                <span class="quality-supervise__report-label">{{ item.label }}</span>
                <span class="quality-supervise__report-value">{{ item.value }}<em>单</em></span>
            </div>
        </div>

        <!-- 线索类型分布 -->
        <div class="quality-supervise__card-block">
            <div class="quality-supervise__card-head">
                <span class="quality-supervise__card-title">
                    <i class="quality-supervise__diamond is-sm" />线索类型分布
                </span>
                <span class="quality-supervise__card-note is-chip">本年度累计</span>
            </div>
            <div class="quality-supervise__clues">
                <div v-for="item in clueTypes" :key="item.key" class="quality-supervise__clue">
                    <span class="quality-supervise__clue-value">{{ item.value }}<em>单</em></span>
                    <span class="quality-supervise__clue-label">{{ item.label }}</span>
                </div>
            </div>
        </div>

        <!-- 工单列表 -->
        <div class="quality-supervise__list">
            <div v-for="item in qualityOrders" :key="item.id" class="quality-supervise__order">
                <div class="quality-supervise__order-head">
                    <span class="quality-supervise__order-code">{{ item.code }}</span>
                    <span
                        class="quality-supervise__order-status"
                        :class="item.status === '已整改' ? 'is-done' : 'is-pending'"
                    >
                        <i v-if="item.status === '已整改'" />{{ item.status }}
                    </span>
                </div>
                <div class="quality-supervise__order-title" :title="item.project">{{ item.project }}</div>
                <div class="quality-supervise__order-meta">
                    线索类型: {{ item.type }}　发起: {{ item.date }}　处置单位: {{ item.unit }}
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { orderSummary, clueTypes, qualityOrders } from '../quality-supervise'

export default {
    name: 'OrderTab',
    data() {
        return {
            orderSummary,
            clueTypes,
            qualityOrders
        }
    }
}
</script>
