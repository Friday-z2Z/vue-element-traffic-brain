<template>
    <ScreenDialog
        :visible.sync="innerVisible"
        :width="860"
        title="先锋模范"
        subtitle="两优一先 · 行业先进 · 品牌示范点"
    >
        <template #icon>
            <i class="el-icon-document model-detail__header-icon" />
        </template>

        <div class="model-detail">
            <div v-if="loading">加载中...</div>
            <div v-else-if="loadError">先锋模范加载失败</div>
            <div v-else-if="!groups.length">暂无数据</div>
            <section v-for="group in groups" :key="group.key" class="model-detail__group">
                <div class="model-detail__group-head">
                    <span class="model-detail__group-title">{{ group.title }}</span>
                    <span class="model-detail__group-count">{{ pad(group.items.length) }} 条</span>
                </div>
                <div class="model-detail__list">
                    <div v-for="item in group.items" :key="item.key" class="model-detail__item" @click="$emit('open-pdf', item)">
                        <span class="model-detail__icon" :class="`is-${group.tone}`">
                            <img :src="group.icon" alt="">
                        </span>
                        <div class="model-detail__content">
                            <div class="model-detail__title">{{ item.title }}</div>
                        </div>
                        <span v-if="item.meta" class="model-detail__meta">{{ item.meta }}</span>
                    </div>
                </div>
            </section>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'

export default {
    name: 'ModelDetailDialog',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        groups: { type: Array, default: () => [] },
        loading: { type: Boolean, default: false },
        loadError: { type: Boolean, default: false }
    },
    computed: {
        innerVisible: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        }
    },
    methods: {
        pad(value) {
            return String(value).padStart(2, '0')
        }
    }
}
</script>

<style lang="scss" scoped>
.model-detail {
    &__header-icon {
        font-size: 22px;
    }

    &__group {
        margin-bottom: 16px;

        &:last-child {
            margin-bottom: 0;
        }
    }

    &__group-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
    }

    &__group-title {
        color: #1f2d3d;
        font-size: 15px;
        font-weight: 700;
    }

    &__group-count {
        color: #f56c6c;
        font-size: 12px;
        font-weight: 600;
    }

    &__list {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    &__item {
        display: flex;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        padding: 10px 12px;
        border: 1px solid #e3ecfa;
        border-radius: 8px;
        background: #fff;
        box-shadow: 0 1px 4px rgba(43, 124, 243, 0.05);
        cursor: pointer;

        &:hover {
            filter: brightness(1.03);
        }
    }

    &__icon {
        flex: 0 0 32px;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 6px;

        img {
            display: block;
            width: 20px;
            height: 20px;
            object-fit: contain;
        }

        &.is-blue {
            background: linear-gradient(135deg, #6db6ff 0%, #2b7cf3 100%);
        }

        &.is-teal {
            background: linear-gradient(135deg, #5ad6c8 0%, #1fa8a0 100%);
        }

        &.is-purple {
            background: linear-gradient(135deg, #9b8cf5 0%, #6a5ce0 100%);
        }
    }

    &__content {
        flex: 1 1 auto;
        min-width: 0;
    }

    &__title {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: #1f2d3d;
        font-size: 13px;
        font-weight: 700;
    }

    &__desc {
        margin-top: 3px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: #8697ad;
        font-size: 12px;
    }

    &__meta {
        flex: 0 0 auto;
        max-width: 200px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: #8697ad;
        font-size: 11px;
        text-align: right;
    }
}
</style>
