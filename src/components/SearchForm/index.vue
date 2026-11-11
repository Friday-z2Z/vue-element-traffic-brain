<template>
    <div class="search-form-wrapper">
        <el-form :inline="true" :model="model" @submit.native.prevent="handleSearch">
            <!-- 默认筛选条件 + 操作按钮（同行） -->
            <div class="search-form-main">
                <slot name="default" />
                <el-form-item class="search-form-actions">
                    <slot name="actions" />
                    <el-button
                        v-if="$slots.advanced"
                        class="advanced-toggle-btn"
                        type="text"
                        @click="advancedVisible = !advancedVisible"
                    >
                        <i :class="advancedVisible ? 'el-icon-arrow-up' : 'el-icon-arrow-down'" />
                        {{ advancedVisible ? '收起' : '高级筛选' }}
                    </el-button>
                </el-form-item>
            </div>

            <!-- 高级筛选条件 -->
            <el-collapse-transition>
                <div v-show="advancedVisible" class="advanced-search-panel">
                    <div class="advanced-search-header">
                        <span class="advanced-search-title">
                            <i class="el-icon-s-operation" />
                            高级查询
                        </span>
                    </div>
                    <slot name="advanced" />
                </div>
            </el-collapse-transition>
        </el-form>
    </div>
</template>

<script>
export default {
    name: 'SearchForm',
    props: {
        model: {
            type: Object,
            required: true
        }
    },
    data() {
        return {
            advancedVisible: false
        }
    },
    methods: {
        handleSearch() {
            this.$emit('search')
        }
    }
}
</script>

<style lang="scss" scoped>
.search-form-wrapper {
    background: #fff;

    .el-form {
        display: flex;
        flex-direction: column;
    }

    .search-form-main {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0;
    }

    .search-form-actions {

        .el-button {
            margin-left: 8px;

            &:first-child {
                margin-left: 0;
            }
        }

        .advanced-toggle-btn {
            margin-left: 12px;
            padding: 6px 0;
            font-size: 13px;
            color: $--color-primary;
            font-weight: 500;

            &:hover {
                color: $--color-primary-light-3;
            }

            i {
                margin-right: 4px;
                font-size: 12px;
            }
        }
    }

    .advanced-search-panel {
        padding-top: 22px;
        border-top: 1px dashed $--border-color-lighter;
    }

    .advanced-search-header {
        display: flex;
        align-items: center;
        margin-bottom: 12px;
    }

    .advanced-search-title {
        display: flex;
        align-items: center;
        font-size: 13px;
        font-weight: 600;
        color: #303133;

        i {
            margin-right: 6px;
            font-size: 14px;
            color: #409eff;
        }
    }

    // 加快 el-collapse-transition 动画速度
    ::v-deep .el-collapse-transition {
        transition-duration: 0.15s !important;
    }
}
</style>
