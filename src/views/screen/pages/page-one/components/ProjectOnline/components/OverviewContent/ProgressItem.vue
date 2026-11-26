<template>
    <div class="progress-item">
        <div class="progress-item__head">
            <img class="progress-item__icon" :src="item.icon" alt="">
            <span class="progress-item__label">{{ item.label }}</span>
            <span class="progress-item__value">{{ item.value }}<small>{{ item.unit }}</small></span>
        </div>
        <div class="progress-item__bar">
            <div class="progress-item__line">
                <!-- 填充条常驻 DOM，动画用 transform: scaleX（合成器线程执行，不与图表
                     初始化等主线程任务抢时间）；用 v-if 会在 0 → 非 0 时重建元素，导致没有动画。
                     端点滑块放在缩放元素之外用 left 过渡跟随填充条末端，避免被 scaleX 压扁 -->
                <div class="progress-item__fill" :style="{ transform: `scaleX(${displayScale})` }" />
                <i class="progress-item__dot" :style="{ left: dotLeft, opacity: hasProgress ? 1 : 0 }" />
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
            // 首屏从 0 长到目标比例，之后跟随 fillScale 变化
            displayScale: 0
        }
    },
    computed: {
        hasProgress() {
            const percent = Number(this.item.percent)
            return !isNaN(percent) && percent > 0
        },
        fillScale() {
            const percent = Number(this.item.percent)
            if (isNaN(percent) || percent <= 0) {
                return 0
            }
            return Math.min(percent, 100) / 100
        },
        // 滑块中心跟随填充条末端（填充条最终宽度 = 轨道 100%，与 scaleX 比例一致）
        dotLeft() {
            return `${(this.displayScale * 100).toFixed(2)}%`
        }
    },
    watch: {
        fillScale(value) {
            this.displayScale = value
        }
    },
    mounted() {
        // 等 0 缩放渲染完再赋值，才能触发已有的 transform 过渡
        this.$nextTick(() => {
            requestAnimationFrame(() => {
                this.displayScale = this.fillScale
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
        width: 100%;
        height: 100%;
        border-radius: 3px;
        background: linear-gradient(90deg, var(--progress-light, #8ec5ff), var(--progress-color, #3b82f6));
        // scaleX 生长：合成器线程执行，即使主线程忙（图表初始化等）动画也不丢帧
        transform: scaleX(0);
        transform-origin: 0 50%;
        transition: transform 0.4s ease;
    }

    // 端点为立体球体：右上高光、向外渐变到主题色，配同色柔和光晕，无白色描边。
    // 独立于缩放元素之外，用 left 过渡跟随填充条末端（避免被 scaleX 压扁）
    &__dot {
        position: absolute;
        top: 50%;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        background: radial-gradient(circle at 68% 28%,
            rgba(255, 255, 255, 0.95) 0%,
            var(--progress-light, #8ec5ff) 30%,
            var(--progress-color, #3b82f6) 72%);
        box-shadow: 0 0 4px 1px var(--progress-glow, rgba(59, 130, 246, 0.35));
        // left 过渡只影响一个小元素，代价远小于整条填充条的 width 重排
        transition: left 0.4s ease, opacity 0.3s ease;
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
