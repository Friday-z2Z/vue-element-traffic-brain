<template>
    <div class="disposal-table">
        <el-table
            :data="pagedRows"
            height="100%"
            stripe
            :header-cell-style="{ background: 'rgba(255,255,255,0.6)', fontWeight: '400' }"
            :row-style="{ height: '48px' }"
            :cell-style="{ padding: '0' }"
            @selection-change="handleSelectionChange"
        >
            <el-table-column type="selection" width="46" />
            <el-table-column label="企业名称" min-width="220">
                <template slot-scope="{ row }">
                    <div class="disposal-table__name">{{ row.name }}</div>
                    <div class="disposal-table__code">{{ row.code }}</div>
                </template>
            </el-table-column>
            <el-table-column label="预警类型" width="110">
                <template slot-scope="{ row }">
                    <el-tag class="disposal-table__type-tag" type="danger" size="mini">{{ row.type }}</el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="issues" label="问题数" width="90" />
            <el-table-column prop="problem" label="主要问题" min-width="220" />
            <el-table-column prop="district" label="注册地" width="90" />
            <el-table-column prop="unit" label="建议执法单位" width="150" />
            <el-table-column label="状态" width="100">
                <template slot-scope="{ row }">
                    <el-tag
                        :class="['disposal-table__status-tag', `is-${statusType(row.status)}`]"
                        :type="statusType(row.status)"
                        size="mini"
                    >{{ row.status }}</el-tag>
                </template>
            </el-table-column>
            <el-table-column label="操作" width="110" fixed="right">
                <template slot-scope="{ row }">
                    <el-button type="text" size="mini" @click="handleView(row)">查看画像</el-button>
                </template>
            </el-table-column>
        </el-table>
    </div>
</template>

<script>
const STATUS_TYPES = {
    '待核查': 'warning',
    '已派单': 'primary',
    '已办结': 'success'
}

export default {
    name: 'DisposalTable',
    props: {
        // 接口数据：处置清单行（含 name/status/… 字段），空数组显示空态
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
            default: 10
        }
    },
    computed: {
        pagedRows() {
            const start = (this.page - 1) * this.pageSize
            return this.rows.slice(start, start + this.pageSize)
        }
    },
    methods: {
        statusType(status) {
            return STATUS_TYPES[status] || 'info'
        },
        handleSelectionChange(rows) {
            this.$emit('selection-change', rows.length)
        },
        handleView(row) {
            this.$emit('view', row)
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
}

.disposal-table__code {
    color: $screen-text-aux-4;
}

.disposal-table__type-tag,
.disposal-table__status-tag {
    border-color: transparent;

    &.is-warning {
        background-color: rgba(245, 166, 35, 0.16) !important;
        color: #f5a623;
    }

    &.is-primary {
        background-color: rgba(43, 124, 243, 0.14) !important;
        color: $screen-blue;
    }

    &.is-success {
        background-color: rgba(30, 181, 122, 0.14) !important;
        color: $screen-success;
    }
}
</style>
