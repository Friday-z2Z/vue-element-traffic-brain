<template>
    <ScreenDialog
        :visible.sync="innerVisible"
        :width="840"
        class="gallery-preview-dialog"
    >
        <template #title>
            <div class="gallery-preview-dialog__title">{{ current.caption }}</div>
        </template>

        <div class="gallery-preview">
            <div class="gallery-preview__frame">
                <img v-if="visible && current.image" class="gallery-preview__image" :src="current.image" :alt="current.caption">
            </div>

            <div class="gallery-preview__footer">
                <span class="gallery-preview__counter">
                    <span class="gallery-preview__counter-current">{{ currentIndex + 1 }}</span><span class="gallery-preview__counter-total">/{{ images.length }}</span>
                </span>
                <div class="gallery-preview__actions">
                    <button type="button" class="gallery-preview__btn" @click="prev">上一张</button>
                    <button type="button" class="gallery-preview__btn is-primary" @click="next">下一张</button>
                </div>
            </div>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'

export default {
    name: 'GalleryPreviewDialog',
    components: { ScreenDialog },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        index: { type: Number, default: 0 },
        images: { type: Array, default: () => [] }
    },
    data() {
        return {
            currentIndex: this.index
        }
    },
    computed: {
        innerVisible: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        },
        current() {
            return this.images[this.currentIndex] || this.images[0] || {}
        }
    },
    watch: {
        visible(val) {
            if (val) this.currentIndex = this.index
        }
    },
    methods: {
        prev() {
            if (this.images.length) this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length
        },
        next() {
            if (this.images.length) this.currentIndex = (this.currentIndex + 1) % this.images.length
        }
    }
}
</script>

<style lang="scss" scoped>
.gallery-preview-dialog {
    ::v-deep .screen-dialog__header {
        padding: 20px 24px 8px;
        border-bottom: 0;
        justify-content: center;
    }

    ::v-deep .screen-dialog__icon {
        display: none;
    }

    ::v-deep .screen-dialog__titles {
        flex: 0 1 auto;
        padding-right: 0;
        text-align: center;
    }

    ::v-deep .screen-dialog__close {
        top: 16px;
        right: 16px;
    }

    ::v-deep .screen-dialog__body {
        padding-top: 6px;
    }

    &__title {
        color: #1f2d3d;
        font-size: 18px;
        font-weight: 700;
    }
}

.gallery-preview {
    &__frame {
        position: relative;
        box-sizing: border-box;
        width: 762px;
        height: 620px;
        padding: 48px 36px 90px;
        display: flex;
        flex-direction: column;
        align-items: center;
        background: url('~@/assets/page-six/gallery-large-frame.png') no-repeat center / 100% 100%;
    }

    &__image {
        display: block;
        flex: 1 1 auto;
        width: 100%;
        min-height: 0;
        object-fit: cover;
        background: #f3f8ff;
    }

    &__footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 12px;
        padding: 0 4px;
    }

    &__counter {
        color: #5b7295;
        font-size: 14px;
        font-weight: 600;
    }

    &__counter-current {
        color: $screen-blue;
        font-weight: 700;
    }

    &__counter-total {
        color: #5b7295;
    }

    &__actions {
        display: flex;
        gap: 8px;
    }

    &__btn {
        min-width: 76px;
        height: 32px;
        padding: 0 14px;
        border: 1px solid #d6e6fb;
        border-radius: 6px;
        background: #fff;
        color: #5b7295;
        font-size: 13px;
        cursor: pointer;

        &:hover {
            border-color: #8bbdf5;
        }

        &.is-primary {
            border-color: #2d87ff;
            background: #2d87ff;
            color: #fff;

            &:hover {
                border-color: #1c74ea;
                background: #1c74ea;
            }
        }
    }
}
</style>
