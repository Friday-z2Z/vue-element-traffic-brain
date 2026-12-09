<template>
    <div class="disposal-table">
        <el-table
            :data="pagedRows"
            height="100%"
            stripe
            :header-cell-style="{ background: 'rgba(255,255,255,0.6)', fontWeight: '400' }"
            :row-style="{ height: '44px' }"
            :cell-style="{ padding: '0' }"
            @selection-change="handleSelectionChange"
        >
            <el-table-column type="selection" width="46" />
            <el-table-column label="企业名称" min-width="240">
                <template slot-scope="{ row }">
                    <div class="disposal-table__name" :title="row.name">{{ row.name }}</div>
                    <div class="disposal-table__code">{{ row.code || row.id }}</div>
                </template>
            </el-table-column>
            <el-table-column label="预警类型" width="110">
                <template slot-scope="{ row }">
                    <span
                        class="disposal-table__type-tag"
                        :style="{ background: `${row.typeColor}1f`, color: row.typeColor }"
                    >{{ row.typeLabel }}</span>
                </template>
            </el-table-column>
            <el-table-column prop="issues" label="问题数" width="84" align="center" />
            <el-table-column label="主要问题" min-width="240">
                <template slot-scope="{ row }">
                    <span class="disposal-table__problem" :title="row.problem">{{ row.problem }}</span>
                </template>
            </el-table-column>
            <el-table-column prop="district" label="注册地" width="96" />
            <el-table-column prop="unit" label="建议执法单位" width="180" />
            <el-table-column label="状态" width="96">
                <template slot-scope="{ row }">
                    <span :class="['disposal-table__status-tag', `is-${statusKey(row.status)}`]">{{ row.status }}</span>
                </template>
            </el-table-column>
            <el-table-column label="操作" width="96" fixed="right">
                <template slot-scope="{ row }">
                    <el-button type="text" size="mini" @click="$emit('view', row)">查看画像</el-button>
                </template>
            </el-table-column>
        </el-table>
    </div>
</template>

<script>
const STATUS_KEY = {
    '待核查': 'pending',
    '已派单': 'dispatched',
    '处理中': 'processing',
    '已办结': 'done'
}

export default {
    name: 'DisposalTable',
    props: {
        rows: {
            type: Array,
            default: () => []
        },
        page: {
            type: Number,
            default: 1
        },
        pageSize: {
            type: Number,
            default: 16
        }
    },
    computed: {
        pagedRows() {
            const start = (this.page - 1) * this.pageSize
            return this.rows.slice(start, start + this.pageSize)
        }
    },
    methods: {
        statusKey(status) {
            return STATUS_KEY[status] || 'pending'
        },
        handleSelectionChange(rows) {
            this.$emit('selection-change', rows.length)
        }
    }
}
</script>

<style lang="scss" scoped>
.disposal-table {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
}

.disposal-table ::v-deep .el-table {
    flex: 1;
    min-height: 0;
    background-color: transparent;
}

.disposal-table ::v-deep .el-table__header-wrapper,
.disposal-table ::v-deep .el-table__body-wrapper {
    background-color: transparent;
}

.disposal-table ::v-deep .el-table tr {
    background-color: transparent !important;
}

.disposal-table ::v-deep .el-table th.el-table__cell {
    background-color: rgba(255, 255, 255, 0.6) !important;
}

.disposal-table ::v-deep .el-table .cell {
    line-height: 16px;
}

.disposal-table ::v-deep .el-table__body tr.el-table__row td.el-table__cell {
    background: transparent !important;
}

.disposal-table ::v-deep .el-table__body tr.el-table__row--striped td.el-table__cell {
    background: rgba(255, 255, 255, 0.4) !important;
}

.disposal-table__name {
    color: $screen-text-dark;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.disposal-table__code {
    color: $screen-text-aux-4;
    font-size: 12px;
}

.disposal-table__problem {
    color: $screen-text-body;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.disposal-table__type-tag,
.disposal-table__status-tag {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 12px;
    line-height: 18px;
    white-space: nowrap;
}

.disposal-table__status-tag {
    &.is-pending {
        background: rgba(245, 166, 35, 0.14);
        color: #d9820f;
    }

    &.is-dispatched {
        background: rgba(43, 124, 243, 0.12);
        color: $screen-blue;
    }

    &.is-processing {
        background: rgba(168, 85, 247, 0.14);
        color: #8b5cf6;
    }

    &.is-done {
        background: rgba(30, 181, 122, 0.14);
        color: #1eb57a;
    }
}
</style>
