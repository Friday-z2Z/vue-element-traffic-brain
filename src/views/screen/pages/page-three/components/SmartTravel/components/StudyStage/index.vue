<template>
    <ScreenModule title="学时阶段申报" gap="5px">
        <template #title-after>
            <span class="study-stage__total-label">总数：<em>{{ total }}</em></span>
        </template>
        <template #extra>
            <ScreenDatePicker v-model="month" type="month" class="study-stage__month" />
        </template>

        <ScreenTable
            :columns="columns"
            :rows="rows"
            :row-key="row => row.name"
            :row-height="28"
            :header-height="32"
            :body-height="196"
        >
            <template #cell="{ row, column }">
                <span :class="cellClass(column.key)">{{ row[column.key] }}</span>
            </template>
        </ScreenTable>
    </ScreenModule>
</template>

<script>
import { ScreenDatePicker, ScreenModule, ScreenTable } from '@/views/screen/components'
import { getCurrentMonth } from '@/views/screen/utils/date'
import { loadStudyStage } from '../../../../travel/query'

export default {
    name: 'StudyStage',
    components: { ScreenDatePicker, ScreenModule, ScreenTable },
    data() {
        return {
            total: '—',
            rows: [],
            month: getCurrentMonth(),
            columns: [
                { key: 'name', label: '驾校名称', flex: 1.6 },
                { key: 'total', label: '工单总数', flex: 0.9 },
                { key: 'pending', label: '未处理', flex: 0.8 },
                { key: 'done', label: '已处理', flex: 0.8 },
                { key: 'invalid', label: '异常作废', flex: 0.8 }
            ]
        }
    },
    watch: {
        month() {
            this.load()
        }
    },
    created() {
        this.load()
    },
    methods: {
        async load() {
            const data = await loadStudyStage(this.month).catch(() => null)
            this.total = data ? data.total : '—'
            this.rows = data ? data.rows : []
        },
        cellClass(key) {
            if (key === 'name') return 'study-stage__name'
            if (key === 'pending') return 'study-stage__pending'
            if (key === 'invalid') return 'study-stage__invalid'
            return 'study-stage__num'
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
