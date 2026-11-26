<template>
    <div class="progress-bars">
        <div v-for="(bar, index) in rendered" :key="bar.key" class="progress-bars__item">
            <svg class="progress-bars__svg" viewBox="0 0 80 100" preserveAspectRatio="xMidYMax meet">
                <g
                    :key="`${bar.key}-${bar.value}`"
                    class="progress-bars__group"
                    :style="{ animationDelay: `${60 + index * 40}ms` }"
                >
                    <!-- 顶面（最浅） -->
                    <polygon :points="bar.top" :fill="bar.light" />
                    <!-- 右侧面（偏暗） -->
                    <polygon :points="bar.side" :fill="bar.dark" />
                    <!-- 正面（主色，纯色，与区域占比 cubeImage 一致） -->
                    <rect :x="bar.x" :y="bar.y" :width="bar.w" :height="bar.h" :fill="bar.main" />
                    <!-- 柱顶数值 -->
                    <text class="progress-bars__value" :x="bar.cx" :y="bar.textY" text-anchor="middle">{{ bar.value }}</text>
                </g>
            </svg>
            <div class="progress-bars__label">{{ bar.label }}</div>
        </div>
    </div>
</template>

<script>
// 由主色派生伪3D三色：顶面最浅、正面主色、右侧面偏暗（与区域占比柱状图一致）
const mix = (hex, target, r) => {
    const n = parseInt(hex.slice(1), 16)
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    const t = target === 'white' ? [255, 255, 255] : [0, 0, 0]
    const out = c.map((v, i) => Math.round(v + (t[i] - v) * r))
    return '#' + out.map(x => x.toString(16).padStart(2, '0')).join('')
}
const lighten = (hex, r) => mix(hex, 'white', r)
const darken = (hex, r) => mix(hex, 'black', r)

// 画布坐标（viewBox 80 × 145）
// 透视比例与区域占比柱状图的 cubeImage 完全一致：
//   侧宽 S = 0.4 × 正宽 W，顶纵偏移 T = 0.5 × S（即 cubeImage 的 4/10、2/4）
const X = 6
const W = 46
const S = W * 0.4
const T = S * 0.5
const Y0 = 96
const MAX_H = 56

export default {
    name: 'ProgressBars',
    props: {
        items: {
            type: Array,
            default: () => []
        }
    },
    computed: {
        rendered() {
            const list = this.items
            const max = Math.max(...list.map(i => i.value), 1)
            return list.map(item => {
                // 以最大值为 1 归一柱高（value/max × MAX_H），柱底统一对齐 Y0
                const h = (item.value / max) * MAX_H
                const y = Y0 - h
                // 数字水平居中对齐整根伪3D柱（含右侧面）的视觉中心
                const cx = X + W / 2 + S / 2
                return {
                    key: item.key,
                    value: item.value,
                    label: item.label,
                    x: X,
                    y,
                    w: W,
                    h,
                    cx,
                    textY: y - 14,
                    // 明暗与区域占比一致：顶面最浅(0.4) / 正面主色 / 右侧面偏暗(0.25)
                    light: lighten(item.color, 0.4),
                    main: item.color,
                    dark: darken(item.color, 0.25),
                    top: `${X},${y} ${X + S},${y - T} ${X + W + S},${y - T} ${X + W},${y}`,
                    side: `${X + W},${y} ${X + W + S},${y - T} ${X + W + S},${Y0 - T} ${X + W},${Y0}`
                }
            })
        }
    }
}
</script>

<style lang="scss" scoped>
.progress-bars {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    align-items: flex-end;
    justify-content: space-around;
    gap: 8px;

    &__item {
        flex: 1 1 0;
        min-width: 0;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
    }

    &__svg {
        flex: 1 1 auto;
        width: 100%;
        max-width: 96px;
        min-height: 0;
        display: block;
    }

    // 整根 3D 柱包在一个 g 里，从柱底向上生长；fill-box 保证 transform-origin 贴合柱底
    &__group {
        transform-box: fill-box;
        transform-origin: center bottom;
        animation: progress-bar-grow 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    &__value {
        font-size: 13px;
        font-weight: 600;
        fill: #3a4a6b;
    }

    &__label {
        flex: 0 0 auto;
        margin-top: 4px;
        font-size: 12px;
        color: #3a5a8c;
        white-space: nowrap;
    }
}

@keyframes progress-bar-grow {
    from {
        transform: scaleY(0);
        opacity: 0;
    }

    to {
        transform: scaleY(1);
        opacity: 1;
    }
}
</style>
