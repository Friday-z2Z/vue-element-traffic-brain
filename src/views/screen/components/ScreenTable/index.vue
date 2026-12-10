<template>
    <div class="screen-table" :class="{ 'is-striped': striped }">
        <div class="screen-table__head" :style="headStyle">
            <span
                v-for="column in columns"
                :key="column.key || column.label"
                class="screen-table__cell"
            >
                <slot name="head" :column="column">{{ column.label }}</slot>
            </span>
        </div>

        <div class="screen-table__body" :style="bodyStyle">
            <div
                v-for="(row, index) in rows"
                :key="getRowKey(row, index)"
                :class="['screen-table__row', { 'is-clickable': rowClickable }]"
                :style="rowStyle"
                @click="handleRowClick(row, index)"
            >
                <span
                    v-for="column in columns"
                    :key="column.key || column.label"
                    class="screen-table__cell"
                >
                    <slot name="cell" :row="row" :column="column" :index="index">
                        {{ row[column.key] }}
                    </slot>
                </span>
            </div>
        </div>

        <div v-if="showPagination" class="screen-table__footer">
            <span class="screen-table__total">共 {{ total }} 条 · {{ page }}/{{ totalPages }}页</span>
            <Pagination
                :total="total"
                :page="page"
                :page-size="pageSize"
                :pager-count="pagerCount"
                :small="smallPagination"
                :auto-scroll="false"
                layout="prev, pager, next"
                @update:page="handlePageChange"
            />
        </div>
    </div>
</template>

<script>
import Pagination from '@/components/Pagination'

export default {
    name: 'ScreenTable',
    components: { Pagination },
    props: {
        columns: { type: Array, required: true },
        rows: { type: Array, default: () => [] },
        rowKey: { type: [String, Function], default: 'key' },
        rowHeight: { type: Number, default: 28 },
        headerHeight: { type: Number, default: 32 },
        bodyHeight: { type: [Number, String], default: 0 },
        striped: { type: Boolean, default: true },
        showPagination: { type: Boolean, default: false },
        total: { type: Number, default: 0 },
        page: { type: Number, default: 1 },
        pageSize: { type: Number, default: 10 },
        pagerCount: { type: Number, default: 5 },
        smallPagination: { type: Boolean, default: true },
        rowClickable: { type: Boolean, default: false }
    },
    computed: {
        gridTemplateColumns() {
            return this.columns.map(column => column.width || `${column.flex || 1}fr`).join(' ')
        },
        headStyle() {
            return {
                height: `${this.headerHeight}px`,
                gridTemplateColumns: this.gridTemplateColumns
            }
        },
        rowStyle() {
            return { height: `${this.rowHeight}px`, gridTemplateColumns: this.gridTemplateColumns }
        },
        bodyStyle() {
            if (!this.bodyHeight) return {}
            const height = typeof this.bodyHeight === 'number' ? `${this.bodyHeight}px` : this.bodyHeight
            return { height, flex: '0 1 auto' }
        },
        totalPages() {
            return Math.ceil(this.total / this.pageSize) || 1
        }
    },
    methods: {
        getRowKey(row, index) {
            return typeof this.rowKey === 'function' ? this.rowKey(row, index) : row[this.rowKey] ?? index
        },
        handlePageChange(page) {
            this.$emit('update:page', page)
            this.$emit('page-change', page)
        },
        handleRowClick(row, index) {
            if (!this.rowClickable) return
            this.$emit('row-click', row, index)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
