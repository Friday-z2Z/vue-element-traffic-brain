<template>
    <ScreenModule title="学时阶段申报" gap="5px">
        <template #title-after>
            <span class="study-stage__total-label">总数：<em>{{ total }}</em></span>
        </template>
        <template #extra>
            <ScreenDatePicker v-model="month" type="month" allow-empty placeholder="全部月份" class="study-stage__month" />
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
import { loadStudyStage } from '../../../../travel/query'

export default {
    name: 'StudyStage',
    components: { ScreenDatePicker, ScreenModule, ScreenTable },
    data() {
        return {
            total: '-',
            rows: [],
            // 默认月份留空，首屏按返回数据自动对齐到最近有申报记录的月份。
            month: '',
            aligning: false,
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
            // 程序自动对齐到数据月份时不再触发重复请求
            if (this.aligning) return
            this.load()
        }
    },
    created() {
        this.load()
    },
    methods: {
        async load() {
            const data = await loadStudyStage(this.month).catch(() => null)
            this.total = data ? data.total : '-'
            this.rows = data ? data.rows : []
            if (!this.month && data && data.month) {
                // 把默认月份对齐到最近一批有申报记录的月份
                this.aligning = true
                this.month = data.month
                this.$nextTick(() => {
                    this.aligning = false
                })
            }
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
