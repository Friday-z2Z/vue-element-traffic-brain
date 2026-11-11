<template>
    <div :class="['panel', type]">
        <div v-if="!card" class="panel-header">
            <slot name="header">
                <svg-icon v-if="iconClass" :icon-class="iconClass" :class="['panel-header__icon', { 'icon-logo': iconLogo }]" />
                <span class="panel-header__title">
                    {{ title }}
                    <span v-if="$slots.value" style="margin-left: 10px">
                        <slot name="value" />
                    </span>
                </span>
            </slot>
            <span v-if="$slots.extra" style="margin-left: auto">
                <slot name="extra" />
            </span>
        </div>
        <div class="panel-body">
            <slot />
        </div>
    </div>
</template>
<script>
export default {
    name: 'Panel',
    props: {
        type: {
            type: String,
            default: 'normal',
            validator(val) {
                const supportFormat = ['normal', 'primary', 'success', 'warning', 'danger', 'plain', 'soft']
                return supportFormat.indexOf(val) !== -1
            }
        },
        // 卡片模式 没有title
        card: {
            type: Boolean,
            default: false
        },
        title: {
            type: String,
            default: ''
        },
        iconClass: {
            type: String,
            default: ''
        },
        iconLogo: {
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
.panel {
    background-color: var(--el-bg-color-overlay);
    border-radius: 8px;
    box-shadow: var(--el-box-shadow);
    display: flex;
    flex-direction: column;
    position: relative;
    &.primary {
        background-color: $--color-primary-light-7;
    }
    &.success {
        background-color: mix(transparent, $--color-success, 70%);
    }
    &.warning {
        background-color: mix(transparent, $--color-warning, 70%);
    }
    &.danger {
        background-color: mix(transparent, $--color-danger, 70%);
    }
    &.plain {
        background-color: var(--el-bg-color);
        box-shadow: none;
    }
    // sys 模块通用浅灰卡片（push-config / clock-sync / network-config / whitelist-vehicle 等）
    &.soft {
        background-color: var(--el-fill-color-light);
        box-shadow: none;
    }
    // 仅当上一个兄弟也是面板时才加间距（避免被非面板元素当作“非首个子节点”而误加 margin）
    & + & {
        margin-top: 20px;
    }
    // soft 类型间隔稍大，匹配 sys 模块 24px 视觉节奏
    &.soft + &.soft {
        margin-top: 24px;
    }
    &-header {
        display: flex;
        align-items: center;
        padding: 24px 24px 0 24px;
        font-size: 17px;
        // soft 类型 header 更紧凑，字号收敛，顶部/左右内边距与 body 对齐
        .soft & {
            padding: 16px 24px 0 24px;
            font-size: 16px;
            font-weight: 600;
            color: var(--el-text-color-primary);
        }
        &__icon {
            color: $--color-primary-light-2;
            margin-right: 10px;
            &.icon-logo {
                font-size: 30px;
                position: absolute;
                top: 10px;
                left: 10px;
                & + .panel-header__title {
                    margin-left: 40px;
                }
            }
        }
        &__title {
            flex: 1;
            color: var(--el-text-color);
            font-weight: 600;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
            display: flex;
            align-items: center;
        }
    }
    &-body {
        padding: 24px;
        flex: 1;
        // soft 类型 body padding 稍紧
        .soft & {
            padding: 16px 24px 20px 24px;
            flex: none;
        }
        ::v-deep {
            .panel {
                background-color: transparent !important;
            }
        }
        ::v-deep .panel-header {
            padding: 0 !important;
        }
        ::v-deep .panel-body {
            padding: 0 !important;
        }
    }
}
</style>
