<template>
    <div class="ring-progress" :style="{ width: `${size}px`, height: `${size}px` }">
        <el-progress
            type="circle"
            :percentage="pct"
            :width="size"
            :stroke-width="stroke"
            :color="color"
            :define-back-color="trackColor"
            :show-text="false"
            stroke-linecap="butt"
        />
        <div class="ring-progress__center">
            <span class="ring-progress__number" :style="{ fontSize: `${valueSize}px` }">{{ displayValue }}</span>
            <span v-if="label" class="ring-progress__label" :style="{ fontSize: `${labelSize}px` }">{{ label }}</span>
        </div>
    </div>
</template>

<script>
// 环形进度基于 el-progress(type="circle")：整圈轨道闭合，进度弧从 12 点方向顺时针绘制
export default {
    name: 'RingProgress',
    props: {
        value: {
            type: Number,
            default: 0
        },
        size: {
            type: Number,
            default: 100
        },
        stroke: {
            type: Number,
            default: 12
        },
        color: {
            type: String,
            default: '#3d7cf6'
        },
        trackColor: {
            type: String,
            default: '#dce9fb'
        },
        label: {
            type: String,
            default: ''
        },
        valueText: {
            type: String,
            default: ''
        },
        valueSize: {
            type: Number,
            default: 22
        },
        labelSize: {
            type: Number,
            default: 12
        }
    },
    computed: {
        pct() {
            return Math.min(100, Math.max(0, this.value || 0))
        },
        displayValue() {
            return this.valueText || `${this.pct}%`
        }
    }
}
</script>

<style lang="scss" scoped>
.ring-progress {
    position: relative;
    flex: 0 0 auto;

    ::v-deep .el-progress-circle {
        width: 100% !important;
        height: 100% !important;
    }

    ::v-deep .el-progress-circle svg {
        display: block;
        width: 100%;
        height: 100%;
    }

    &__center {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        text-align: center;
        line-height: 1.15;
    }

    &__number {
        font-weight: 700;
        color: #223a5f;
        letter-spacing: -0.5px;
    }

    &__label {
        color: #8ba1bd;
    }
}
</style>
