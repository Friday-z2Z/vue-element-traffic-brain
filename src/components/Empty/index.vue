<template>
    <div :class="['el-empty', { 'el-empty-auto': auto }]">
        <div v-if="!iconHide && imageSize && imageSize !== '0px'" class="el-empty__image">
            <svg-icon :icon-class="iconClass" :style="{ 'font-size': typeof imageSize === 'number' ? (imageSize + 'px') : imageSize }" />
        </div>
        <div class="el-empty__description">
            <p>{{ description }}</p>
        </div>
        <div v-if="$slots.default" class="el-empty__extra">
            <slot />
        </div>
    </div>
</template>
<script>

export default {
    name: 'ElEmpty',
    props: {
        iconClass: {
            type: String,
            default: 'solar-empty'
        },
        description: {
            type: String,
            default: '暂无内容'
        },
        imageSize: {
            // eslint-disable-next-line vue/require-prop-type-constructor
            type: String | Number,
            default: '48px'
        },
        auto: {
            type: Boolean,
            default: false
        },
        // 空间不足的矮容器：不渲染图标，仅显示文本，避免溢出裁切
        iconHide: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {}
    },
    methods: {}
}
</script>
<style lang="scss" scoped>
.el-empty {
    color: var(--el-text-color-secondary);
    padding: 100px 0;
    line-height: normal;
    &-auto {
        padding: 0;
        height: 100%;
        min-height: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        overflow: hidden;
    }
    .el-empty__description {
        margin: 0;
    }
    .el-empty__image + .el-empty__description {
        margin-top: 20px;
    }
    .el-empty__extra {
        margin-top: 20px;
    }
}
</style>
