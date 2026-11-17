<template>
    <div class="quality-supervise__body">
        <!-- 预警汇总 -->
        <div class="quality-supervise__report">
            <div v-for="item in warningSummary" :key="item.key" class="quality-supervise__report-item">
                <span class="quality-supervise__report-label">{{ item.label }}</span>
                <span class="quality-supervise__report-value">{{ item.value }}<em>单</em></span>
            </div>
        </div>

        <!-- 预警类型分布 -->
        <div class="quality-supervise__card-block">
            <div class="quality-supervise__card-head">
                <span class="quality-supervise__card-title">
                    <i class="quality-supervise__diamond is-sm" />预警类型分布
                </span>
                <span class="quality-supervise__card-note">近三个月</span>
            </div>
            <div class="quality-supervise__warn-types">
                <div v-for="item in warningTypes" :key="item.key" class="quality-supervise__warn-type">
                    <div class="quality-supervise__warn-ring" :style="ringStyle(item)">
                        <span class="quality-supervise__warn-ring-inner">{{ item.value }}<em>条</em></span>
                    </div>
                    <span class="quality-supervise__warn-type-label">{{ item.label }}</span>
                </div>
            </div>
        </div>

        <!-- 预警列表 -->
        <div class="quality-supervise__list">
            <div v-for="item in warningList" :key="item.id" class="quality-supervise__warn-card">
                <div class="quality-supervise__warn-head">
                    <span class="quality-supervise__warn-name">
                        <i class="quality-supervise__warn-dot" />{{ item.name }}（{{ item.role }}）
                    </span>
                    <span class="quality-supervise__warn-tag">{{ item.type }}</span>
                </div>
                <div class="quality-supervise__warn-project" :title="item.project">{{ item.project }}</div>
                <div class="quality-supervise__warn-meta">
                    <span class="quality-supervise__warn-meta-main" :title="`主管单位: ${item.unit} · ${item.month}`">
                        主管单位: {{ item.unit }} · {{ item.month }}
                    </span>
                    <span class="quality-supervise__warn-meta-date">预警时间: {{ item.date }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { warningSummary, warningTypes, warningList } from '../quality-supervise'

export default {
    name: 'WarningTab',
    data() {
        return {
            warningSummary,
            warningTypes,
            warningList
        }
    },
    methods: {
        // 预警类型环图：按占比绘制圆弧，剩余部分为浅蓝底环
        ringStyle(item) {
            const percent = Math.max(0, Math.min(100, item.percent))
            const deg = percent * 3.6
            return {
                background: `conic-gradient(${item.color} 0deg, ${item.color} ${deg}deg, #e9f2fd ${deg}deg 360deg)`
            }
        }
    }
}
</script>
