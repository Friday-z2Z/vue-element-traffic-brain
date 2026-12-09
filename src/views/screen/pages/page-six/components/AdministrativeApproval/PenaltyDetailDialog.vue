<template>
    <ScreenDialog
        :visible.sync="innerVisible"
        :width="940"
        title="行政处罚案件明细"
        :subtitle="`累计 ${penaltyCount} 件 · 已办结案件`"
    >
        <div class="penalty-detail-dialog__table">
            <div class="penalty-detail-dialog__row penalty-detail-dialog__row--head" :style="rowStyle">
                <span v-for="column in columns" :key="column.key" class="penalty-detail-dialog__cell">{{ column.label }}</span>
            </div>
            <div class="penalty-detail-dialog__list-body">
                <div v-if="!loading && !rows.length" class="penalty-detail-dialog__empty">{{ loadError ? '数据加载失败' : '暂无数据' }}</div>
                <div v-for="row in rows" :key="row.key" class="penalty-detail-dialog__row" :style="rowStyle">
                    <span class="penalty-detail-dialog__cell">{{ row.caseNo }}</span>
                    <span class="penalty-detail-dialog__cell penalty-detail-dialog__reason">{{ row.reason }}</span>
                    <span class="penalty-detail-dialog__cell">{{ row.applicant }}</span>
                    <span class="penalty-detail-dialog__cell">{{ row.agency }}</span>
                    <span class="penalty-detail-dialog__cell">{{ row.caseDate }}</span>
                    <span class="penalty-detail-dialog__cell">{{ row.fine }}</span>
                    <span class="penalty-detail-dialog__cell penalty-detail-dialog__link" @click.stop="handleDetailClick(row)">详情</span>
                </div>
            </div>
        </div>

        <div class="penalty-detail-dialog__pagination">
            <span class="penalty-detail-dialog__total">{{ loadError ? '数据不可用' : `共 ${total} 条 · ${page}/${totalPages}页` }}</span>
            <Pagination
                :total="total"
                :page.sync="page"
                :page-size="pageSize"
                :pager-count="5"
                :small="true"
                :auto-scroll="false"
                layout="prev, pager, next"
            />
        </div>
    </ScreenDialog>
</template>

<script>
import Pagination from '@/components/Pagination'
import { ScreenDialog } from '@/views/screen/components'
import { penaltyCases } from '@/api/workStyle'
import { penaltyDetailColumns, penaltyDetailPageSize } from './data'

export default {
    name: 'PenaltyDetailDialog',
    components: { ScreenDialog, Pagination },
    props: {
        visible: { type: Boolean, default: false },
        filters: { type: Object, default: () => ({}) },
        penaltyCount: { type: [String, Number], default: '—' }
    },
    data() {
        return { columns: penaltyDetailColumns, rows: [], total: 0, pageSize: penaltyDetailPageSize, page: 1, requestId: 0, loading: false, loadError: false }
    },
    computed: {
        rowStyle() { return { gridTemplateColumns: this.columns.map(column => column.width || `${column.flex || 1}fr`).join(' ') } },
        totalPages() { return Math.ceil(this.total / this.pageSize) || 1 },
        innerVisible: { get() { return this.visible }, set(value) { this.$emit('update:visible', value) } }
    },
    watch: {
        visible(value) { if (value) { if (this.page !== 1) this.page = 1; else this.loadRows() } else { this.requestId++ } },
        page() { if (this.visible) this.loadRows() },
        filters: { deep: true, handler() { if (this.visible) { if (this.page !== 1) this.page = 1; else this.loadRows() } } }
    },
    methods: {
        async loadRows() {
            const id = ++this.requestId
            this.rows = []
            this.loading = true
            this.loadError = false
            try {
                const res = await penaltyCases({ ...this.filters, status: 'closed', page: this.page, pageSize: this.pageSize, sortBy: 'filedOn', sortDirection: 'desc' })
                if (id !== this.requestId) return
                this.total = res.data.total
                this.rows = (res.data.list || []).map(x => ({ id: x.id, key: x.id, dataVersion: res.meta && res.meta.dataVersion, caseNo: x.acceptanceNo || '—', reason: x.caseReason || '—', applicant: x.counterpartyName || '—', agency: x.enforcementOrganization || '—', caseDate: x.filedOn || '—', fine: x.penaltyAmount == null || x.penaltyAmount === '' ? '—' : `${(Number(x.penaltyAmount) / 10000).toLocaleString('zh-CN', { maximumFractionDigits: 2 })} 万元` }))
            } catch (e) {
                if (id === this.requestId) { this.rows = []; this.total = 0; this.loadError = true }
            } finally {
                if (id === this.requestId) this.loading = false
            }
        },
        handleDetailClick(row) { this.$emit('detail', row) }
    }
}
</script>

<style lang="scss" scoped>
.penalty-detail-dialog {
    &__table {
        border-radius: 8px;
        overflow: hidden;
        box-shadow: inset 0 0 0 1px rgba(190, 213, 244, 0.5);
    }

    &__row {
        display: grid;
        align-items: center;
        gap: 8px;
        box-sizing: border-box;
        height: 31px;
        padding: 0 12px;
        font-size: 12.5px;
        color: #2d4066;

        &--head {
            height: 34px;
            font-size: 12px;
            font-weight: 600;
            color: #5b7295;
            background: #eef4ff;
        }
    }

    &__empty {
        padding: 24px;
        text-align: center;
        color: $screen-text-muted;
    }

    &__list-body {
        max-height: 372px;
        overflow-y: auto;
        overflow-x: hidden;
        scrollbar-gutter: stable;

        &::-webkit-scrollbar {
            width: 6px;
        }

        &::-webkit-scrollbar-thumb {
            background: rgba(120, 150, 190, 0.4);
            border-radius: 3px;
        }

        .penalty-detail-dialog__row:nth-child(odd) {
            background: rgba(219, 235, 254, 0.5);
        }
    }

    &__cell {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: left;
    }

    &__pagination {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        min-height: 34px;
        margin-top: 6px;

        ::v-deep .pagination-container {
            padding: 0;

            &::before {
                display: none;
            }
        }

        ::v-deep .el-pagination.is-background .el-pager li {
            background: rgba(255, 255, 255, 0.92);
            color: $screen-text-body;
        }

        ::v-deep .el-pagination.is-background .el-pager li.active {
            background: $screen-blue;
            color: $--color-white;
        }
    }

    &__total {
        font-size: 12px;
        color: $screen-text-muted;
        white-space: nowrap;
    }

    &__reason {
        color: $screen-blue;
        font-weight: 500;
    }

    &__link {
        color: $screen-blue;
        cursor: pointer;
        text-align: center;

        &:hover {
            text-decoration: underline;
        }
    }
}
</style>
