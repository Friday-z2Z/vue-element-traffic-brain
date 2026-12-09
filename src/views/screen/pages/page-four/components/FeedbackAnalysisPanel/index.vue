<template>
    <div class="feedback-analysis">
        <div class="feedback-analysis__stats">
            <div v-for="item in stats" :key="item.key" class="feedback-analysis__stat">
                <span class="feedback-analysis__stat-label">{{ item.label }}</span>
                <strong :class="['feedback-analysis__stat-value', `is-${item.key}`]">{{ item.value }}</strong>
            </div>
        </div>

        <div v-if="!rows.length" class="feedback-analysis__empty">暂无反馈数据</div>
        <ScreenTable
            v-else
            class="feedback-analysis__table"
            :columns="columns"
            :rows="rows"
            row-key="unit"
            :row-height="28"
            :header-height="28"
            striped
        >
            <template #head="{ column }">
                <span :class="['feedback-analysis__cell', `is-${column.key}`]">{{ column.label }}</span>
            </template>
            <template #cell="{ row, column }">
                <span :class="['feedback-analysis__cell', `is-${column.key}`]">
                    <span v-if="column.key === 'unit'" class="feedback-analysis__unit">{{ row.unit }}</span>
                    <span v-else-if="column.key === 'rate'" class="feedback-analysis__rate">{{ row.rate }}</span>
                    <span v-else class="feedback-analysis__value">{{ row[column.key] }}</span>
                </span>
            </template>
        </ScreenTable>
    </div>
</template>

<script>
import { ScreenTable } from '@/views/screen/components'

export default {
    name: 'FeedbackAnalysisPanel',
    components: { ScreenTable },
    props: {
        // 接口数据：{ stats, rows }；无数据时显示空态
        model: {
            type: Object,
            default: null
        }
    },
    data() {
        return {
            columns: [
                { key: 'unit', label: '执法单位', flex: 1 },
                { key: 'count', label: '反馈数', width: '76px' },
                { key: 'rate', label: '完成率', width: '84px' },
                { key: 'days', label: '时效/天', width: '80px' }
            ]
        }
    },
    computed: {
        stats() {
            return (this.model && this.model.stats) || []
        },
        rows() {
            return (this.model && this.model.rows) || []
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
