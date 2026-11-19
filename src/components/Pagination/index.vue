<template>
    <div :class="{'hidden':hidden}" class="pagination-container">
        <el-pagination
            :background="background"
            :small="small"
            :current-page.sync="currentPage"
            :page-size.sync="limit"
            :layout="layout"
            :page-sizes="pageSizes"
            :total="+total"
            v-bind="$attrs"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
    </div>
</template>

<script>
import { scrollTo } from '@/utils/scroll-to'

export default {
    name: 'Pagination',
    props: {
        total: {
            required: true,
            type: [Number, String]
        },
        page: {
            type: Number,
            default: 1
        },
        pageSize: {
            type: Number,
            default: 15
        },
        pageSizes: {
            type: Array,
            default() {
                return [10, 15, 20, 30]
            }
        },
        layout: {
            type: String,
            default: '->, total, sizes, prev, pager, next, jumper'
        },
        background: {
            type: Boolean,
            default: true
        },
        // 小尺寸分页，适配面板内紧凑布局
        small: {
            type: Boolean,
            default: false
        },
        autoScroll: {
            type: Boolean,
            default: true
        },
        hidden: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        currentPage: {
            get() {
                return this.page
            },
            set(val) {
                this.$emit('update:page', val)
            }
        },
        limit: {
            get() {
                return this.pageSize
            },
            set(val) {
                this.$emit('update:pageSize', val)
            }
        }
    },
    methods: {
        handleSizeChange(val) {
            this.$emit('pagination', { page: this.currentPage, pageSize: val })
            if (this.autoScroll) {
                scrollTo(0, 800)
            }
        },
        handleCurrentChange(val) {
            this.$emit('pagination', { page: val, pageSize: this.limit })
            if (this.autoScroll) {
                scrollTo(0, 800)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.pagination-container {
    padding: 12px 0;
    position: relative;
    &::before {
        content: "";
        width: 100%;
        height: 1px;
        position: absolute;
        top: 0;
        left: 0;
        z-index: 1;
        background-color: var(--el-border-color-lighter);
    }
}
.pagination-container.hidden {
    display: none;
}
</style>
