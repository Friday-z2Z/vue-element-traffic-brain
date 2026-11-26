<template>
    <div class="progress-item">
        <div class="progress-item__head">
            <img class="progress-item__icon" :src="item.icon" alt="">
            <span class="progress-item__label">{{ item.label }}</span>
            <span class="progress-item__value">{{ item.value }}<small>{{ item.unit }}</small></span>
        </div>
        <div class="progress-item__bar">
            <div class="progress-item__line">
                <!-- 填充条常驻 DOM：percent 为 0 时宽度为 0，切分类时宽度变化才会走 transition；
                     用 v-if 会在 0 → 非 0 时重建元素，导致没有动画 -->
                <div class="progress-item__fill" :style="{ width: displayWidth }">
                    <i v-show="hasProgress" class="progress-item__dot" />
                </div>
            </div>
            <span class="progress-item__extra">{{ item.extra }}</span>
        </div>
    </div>
</template>

<script>
export default {
    name: 'ProgressItem',
    props: {
        item: {
            type: Object,
            required: true
        }
    },
    data() {
        return {
            // 首屏从 0 长到目标宽度，之后跟随 fillWidth 变化
            displayWidth: '0%'
        }
    },
    computed: {
        hasProgress() {
            const percent = Number(this.item.percent)
            return !isNaN(percent) && percent > 0
        },
        fillWidth() {
            const percent = Number(this.item.percent)
            if (isNaN(percent) || percent <= 0) {
                return '0%'
            }
            return `${Math.min(percent, 100)}%`
        }
    },
    watch: {
        fillWidth(value) {
            this.displayWidth = value
        }
    },
    mounted() {
        // 等 0% 渲染完再赋值，才能触发已有的 width transition
        this.$nextTick(() => {
            requestAnimationFrame(() => {
                this.displayWidth = this.fillWidth
            })
        })
    }
}
</script>

<style lang="scss" scoped>
.progress-item {
    &__head {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 0;
        line-height: 1;
    }

    &__icon {
        width: 17px;
        height: 17px;
        object-fit: contain;
        flex-shrink: 0;
    }

    &__label {
        font-size: 13px;
        color: #3a5a8c;
        white-space: nowrap;
    }

    &__value {
        margin-left: auto;
        font-size: 17px;
        font-weight: 700;
        color: #243f6b;
        white-space: nowrap;

        small {
            margin-left: 2px;
            font-size: 12px;
            font-weight: 400;
        }
    }

    &__bar {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    &__line {
        position: relative;
        flex: 1;
        min-width: 0;
        height: 6px;
        border-radius: 3px;
        background-color: rgba(120, 160, 220, 0.2);
    }

    &__fill {
        position: absolute;
        left: 0;
        top: 0;
        height: 100%;
        border-radius: 3px;
        background: linear-gradient(90deg, var(--progress-light, #8ec5ff), var(--progress-color, #3b82f6));
        transition: width 0.4s ease;
    }

    // 端点为立体球体：右上高光、向外渐变到主题色，配同色柔和光晕，无白色描边
    &__dot {
        position: absolute;
        right: -5px;
        top: 50%;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        transform: translateY(-50%);
        background: radial-gradient(circle at 68% 28%,
            rgba(255, 255, 255, 0.95) 0%,
            var(--progress-light, #8ec5ff) 30%,
            var(--progress-color, #3b82f6) 72%);
        box-shadow: 0 0 4px 1px var(--progress-glow, rgba(59, 130, 246, 0.35));
    }

    &__extra {
        flex: 0 0 auto;
        width: 40px;
        height: 15px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        line-height: 1;
        color: var(--progress-color, #3b82f6);
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(230, 240, 254, 0.9) 100%);
        box-shadow: 0 0 0 1px rgba(150, 183, 232, 0.4),
            0 2px 4px -2px rgba(40, 80, 160, 0.34),
            inset 0 1px 0 0 #fff;
        border-radius: 5px;
    }
}
</style>
