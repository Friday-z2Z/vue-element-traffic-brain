/**
 * 纯 CSS 条形 / 进度条 / 环形进度的入场生长动画。
 *
 * 做法：填充元素常驻 DOM，首次渲染先用 0 宽度（环形用 dashoffset = 周长），
 * 下一帧再切到目标值，由样式里的 transition 补出生长动画。
 * 注意不能用 v-if 控制填充元素：0 → 非 0 时重建元素，transition 不会触发。
 *
 * 用法：
 *   mixins: [BarGrowInMixin]
 *   <i :style="barGrowStyle(item.barWidth, index)" />
 *   // 环形进度
 *   :stroke-dashoffset="barsGrown ? gaugeOffset : gaugeCircumference"
 */
export default {
    data() {
        return {
            // 首次渲染为 false（0 宽度），挂载后的下一帧置 true 触发 transition
            barsGrown: false
        }
    },
    mounted() {
        this.playBarGrowIn()
    },
    beforeDestroy() {
        if (this._barGrowRaf) cancelAnimationFrame(this._barGrowRaf)
        this._barGrowRaf = null
    },
    methods: {
        // 等 0 宽度这一帧渲染完再切目标值，否则两次样式会被合并、transition 不触发
        playBarGrowIn() {
            this.$nextTick(() => {
                this._barGrowRaf = requestAnimationFrame(() => {
                    this._barGrowRaf = null
                    this.barsGrown = true
                })
            })
        },
        /**
         * 条形填充样式：宽度 + 逐行错峰的过渡延迟。
         * @param {number} percent 目标宽度百分比
         * @param {number} [index] 行序号，用于错峰
         */
        barGrowStyle(percent, index = 0) {
            return {
                width: this.barsGrown ? `${percent}%` : '0%',
                transitionDelay: this.barsGrown ? `${index * 40}ms` : '0ms'
            }
        }
    }
}
