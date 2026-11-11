<template>
    <div class="ribbon-box">
        <div class="ribbon" :style="{ 'background': color }">
            <span class="ribbon-text">{{ text }}</span>
            <div class="ribbon-corner" />
        </div>
        <slot />
    </div>
</template>
<script>
export default {
    name: 'Ribbon',
    props: {
        text: {
            type: String,
            default: ''
        },
        type: {
            type: String,
            default: 'primary',
            validator(val) {
                const supportFormat = ['primary', 'success', 'warning', 'danger']
                return val.split(',').every(it => supportFormat.indexOf(it) !== -1)
            }
        },
        color: {
            type: String,
            default: '#82848a'
        }
    },
    data() {
        return {}
    },
    methods: {}
}
</script>
<style lang="scss" scoped>
.ribbon-box {
    position: relative;
    .ribbon {
        margin: 0;
        padding: 0 8px;
        position: absolute;
        top: 8px;
        inset-inline-end: -8px;
        white-space: nowrap;
        border-radius: 4px;
        border-end-end-radius: 0;
        z-index: 9;
        &-text {
            color: #fff;
            line-height: 22px;
        }
        &-corner {
            position: absolute;
            top: 100%;
            width: 8px;
            height: 8px;
            color: currentColor;
            border: 4px solid;
            transform: scaleY(0.75);
            transform-origin: top;
            filter: brightness(75%);
            inset-inline-end: 0;
            border-inline-end-color: transparent;
            border-block-end-color: transparent;
        }
        &.primary {
            background-color: $--color-primary;
            color: $--color-primary;
        }
        &.success {
            background-color: $--color-success;
            color: $--color-success;
        }
        &.warning {
            background-color: $--color-warning;
            color: $--color-warning;
        }
        &.danger {
            background-color: $--color-danger;
            color: $--color-danger;
        }
    }
}
</style>
