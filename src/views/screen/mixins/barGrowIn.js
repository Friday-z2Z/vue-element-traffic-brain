/**
 * 纯 CSS 条形 / 进度条 / 环形进度的入场生长动画。
 *
 * 做法：填充元素常驻 DOM，首次渲染先用 0 缩放（环形用 dashoffset = 周长），
 * 下一帧再切到目标值，由样式里的 transition 补出生长动画（条形用 transform，
 * 合成器线程执行，不与图表初始化等主线程任务抢时间）。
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
        this.replayBarGrowIn()
    },
    beforeDestroy() {
        if (this._barGrowRaf) cancelAnimationFrame(this._barGrowRaf)
        this._barGrowRaf = null
    },
    methods: {
        // 重置到 0 后下一帧再切目标值，数据切换时也能重新播一遍生长动画
        replayBarGrowIn() {
            if (this._barGrowRaf) cancelAnimationFrame(this._barGrowRaf)
            this.barsGrown = false
            this.$nextTick(() => {
                this._barGrowRaf = requestAnimationFrame(() => {
                    this._barGrowRaf = null
                    this.barsGrown = true
                })
            })
        },
        // 兼容已有调用方
        playBarGrowIn() {
            this.replayBarGrowIn()
        },
        /**
         * 条形填充样式：scaleX 缩放（合成器线程执行，不与图表初始化等主线程任务
         * 抢时间）+ 逐行错峰的过渡延迟。元素的样式里需带 width: 100% 与
         * transform-origin: 0 50%。
         * @param {number} percent 目标宽度百分比
         * @param {number} [index] 行序号，用于错峰
         */
        barGrowStyle(percent, index = 0) {
            const scale = this.barsGrown ? Math.min(percent, 100) / 100 : 0
            return {
                transform: `scaleX(${scale})`,
                transitionDelay: this.barsGrown ? `${index * 40}ms` : '0ms'
            }
        },
        /**
         * 宽度生长样式：动画 width 而非 transform，避免缩放时右侧圆角被压扁。
         * 样式里需给填充元素设置 width: 0 与 width 过渡。
         */
        barWidthGrowStyle(percent, index = 0) {
            return {
                width: this.barsGrown ? `${Math.min(percent, 100)}%` : '0%',
                transitionDelay: this.barsGrown ? `${index * 40}ms` : '0ms'
            }
        }
    }
}
