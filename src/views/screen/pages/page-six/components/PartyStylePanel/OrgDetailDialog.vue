<template>
    <ScreenDialog
        :visible.sync="innerVisible"
        :width="760"
        class="org-detail-dialog"
        :title="title"
        :subtitle="subtitle"
    >
        <template #icon />

        <div class="org-detail">
            <div class="org-detail__table">
                <div class="org-detail__head">
                    <span>序号</span>
                    <span>支部名称</span>
                    <span>支部书记</span>
                    <span>党员人数</span>
                </div>
                <div class="org-detail__body">
                    <div v-for="row in rows" :key="row.key" class="org-detail__row">
                        <span>{{ row.key }}</span>
                        <span>{{ row.name }}</span>
                        <span>{{ row.secretary }}</span>
                        <span>{{ row.count }}</span>
                    </div>
                </div>
                <div class="org-detail__total">
                    <span>合计</span>
                    <span />
                    <span />
                    <span>{{ total }}</span>
                </div>
            </div>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import { orgBureauBranches } from './data'

export default {
    name: 'OrgDetailDialog',
    components: { ScreenDialog },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        title: {
            type: String,
            default: '局机关党组织 · 支部明细'
        },
        subtitle: {
            type: String,
            default: '支部 17 个 · 党员 171 人'
        },
        branchRows: {
            type: Array,
            default: () => orgBureauBranches
        }
    },
    computed: {
        rows() {
            return this.branchRows
        },
        innerVisible: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        },
        total() {
            return this.rows.reduce((sum, row) => sum + row.count, 0)
        }
    }
}
</script>

<style lang="scss" scoped>
.org-detail-dialog {
    ::v-deep .screen-dialog__header {
        padding: 18px 24px 10px;
    }

    ::v-deep .screen-dialog__icon {
        display: none;
    }

    ::v-deep .screen-dialog__titles {
        padding-right: 40px;
    }
}

.org-detail {
    &__table {
        border: 1px solid #e2ebf9;
        border-radius: 6px;
        overflow: hidden;
        background: #fff;
    }

    &__head,
    &__row,
    &__total {
        display: grid;
        grid-template-columns: 0.5fr 2.2fr 1fr 0.7fr;
        align-items: center;
        gap: 8px;
        box-sizing: border-box;
        padding: 0 16px;
    }

    &__head {
        height: 38px;
        padding-right: 22px;
        background: linear-gradient(180deg, #FFFFFF 0%, #F5F9FF 100%);
        color: #5b7295;
        font-size: 13px;
        font-weight: 600;
    }

    &__body {
        max-height: 420px;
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
    }

    &__row {
        height: 32px;
        border-bottom: 1px solid #edf2f9;
        color: #1f2d3d;
        font-size: 13px;

        &:nth-child(odd) {
            background: rgba(219, 235, 254, 0.35);
        }

        &:hover {
            background: #eaf3ff;
        }
    }

    &__total {
        height: 38px;
        padding-right: 22px;
        background: #eef5ff;
        color: #1f4f9c;
        font-size: 13px;
        font-weight: 700;
    }
}
</style>
