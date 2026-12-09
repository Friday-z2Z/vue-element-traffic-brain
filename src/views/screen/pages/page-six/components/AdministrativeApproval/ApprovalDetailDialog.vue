<template>
    <ScreenDialog
        :visible.sync="innerVisible"
        :width="940"
        title="审批办件明细"
        :subtitle="`累计 ${approvalCount} 件 · 展示最近 60 件`"
    >
        <div class="approval-detail-dialog__table">
            <div class="approval-detail-dialog__row approval-detail-dialog__row--head" :style="rowStyle">
                <span v-for="column in columns" :key="column.key" class="approval-detail-dialog__cell">{{ column.label }}</span>
            </div>
            <div class="approval-detail-dialog__list-body">
                <div v-for="row in pagedRows" :key="row.key" class="approval-detail-dialog__row" :style="rowStyle">
                    <span class="approval-detail-dialog__cell">{{ row.documentNo }}</span>
                    <span class="approval-detail-dialog__cell approval-detail-dialog__applicant">{{ row.applicant }}</span>
                    <span class="approval-detail-dialog__cell">{{ row.category }}</span>
                    <span class="approval-detail-dialog__cell">{{ row.permitNo }}</span>
                    <span class="approval-detail-dialog__cell">{{ row.decisionDate }}</span>
                    <span class="approval-detail-dialog__cell">{{ row.validUntil }}</span>
                    <span class="approval-detail-dialog__cell approval-detail-dialog__link" @click.stop="handleDetailClick(row)">详情</span>
                </div>
            </div>
        </div>

        <div class="approval-detail-dialog__pagination">
            <span class="approval-detail-dialog__total">共 {{ total }} 条 · {{ page }}/{{ totalPages }}页</span>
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
import {
    approvalStructureCenter,
    approvalDetailColumns,
    approvalDetailRows,
    approvalDetailTotal,
    approvalDetailPageSize
} from './data'

export default {
    name: 'ApprovalDetailDialog',
    components: { ScreenDialog, Pagination },
    props: {
        visible: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            columns: approvalDetailColumns,
            rows: approvalDetailRows,
            total: approvalDetailTotal,
            pageSize: approvalDetailPageSize,
            displayPageSize: 12,
            page: 1
        }
    },
    computed: {
        rowStyle() {
            return {
                gridTemplateColumns: this.columns.map(column => column.width || `${column.flex || 1}fr`).join(' ')
            }
        },
        totalPages() {
            return Math.ceil(this.total / this.pageSize) || 1
        },
        approvalCount() {
            return approvalStructureCenter.value
        },
        innerVisible: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        },
        allRows() {
            return Array.from({ length: this.total }, (_, index) => ({
                ...this.rows[index % this.rows.length],
                key: index
            }))
        },
        pagedRows() {
            const start = (this.page - 1) * this.displayPageSize
            return this.allRows.slice(start, start + this.displayPageSize)
        }
    },
    methods: {
        handleDetailClick(row) {
            this.$emit('detail', row)
        }
    }
}
</script>

<style lang="scss" scoped>
.approval-detail-dialog {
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

        .approval-detail-dialog__row:nth-child(odd) {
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

    &__applicant {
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
