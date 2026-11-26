import { scheduleChartTask } from '../utils/chartQueue'

/**
 * 伪 3D 圆柱柱状图渲染 mixin（配合 utils/cylinderBar 使用）。
 *
 * 解决两件事：
 * 1. 「从基线生长」的原生动画
 *    pictorialBar 的入场动画是「从元素中心放大」，不是长出来。这里先无动画地把所有
 *    柱体落到 0 值（柱高 0、柱宽不变、顶/底盖缩成 0、标签隐藏），下一帧再合并更新为
 *    真实值：pictorialBar 的 update 动画会同步插值柱心与柱高，下边缘始终贴着基线，
 *    视觉上就是柱子从底部长到目标高度，并逐项错峰（节奏见 chartOption 的 entryAnimation）。
 *
 * 2. 首帧尺寸守卫
 *    切 Tab 挂载（饼状图 → 柱状图）、容器还没布局完时初始化会按 0 尺寸绘制，
 *    之后就只剩最终状态、动画白跑。initBarChart 会等容器有实际宽高再初始化。
 *
 * 用法：
 *   mixins: [EChartMixin, CylinderBarMixin]
 *   mounted() { this.initBarChart(this.$refs.chart, () => this.getOption()) }
 *   // 数据变化
 *   this.renderBarChart(this.getOption())
 */
const MAX_INIT_TRIES = 30

// 把完整 option 转成「全 0、无动画」的初始态。
// 动画配置逐系列关闭即可（pictorialBar 的动画按 itemModel → series 取），
// 不动 option 顶层，避免残留 animationDuration: 0 影响后续渲染。
const toZeroOption = option => ({
    ...option,
    series: (option.series || []).map(series => {
        const zero = { ...series, animationDuration: 0, animationDelay: 0 }
        if (Array.isArray(zero.data)) {
            // '-' / null 保持原样（该点本来就不画）
            zero.data = zero.data.map(value => (typeof value === 'number' && !isNaN(value) ? 0 : value))
        }
        // capSeries 生成的顶/底盖靠 symbolPosition 区分，0 值时先缩成 0 藏起来
        if (zero.symbolPosition) zero.symbolSize = [0, 0]
        if (zero.label) zero.label = { ...zero.label, show: false }
        return zero
    })
})

export default {
    beforeDestroy() {
        this.cancelBarChartRaf()
        if (this.cancelBarChartTask) this.cancelBarChartTask()
        this.cancelBarChartTask = null
    },
    methods: {
        cancelBarChartRaf() {
            if (this._barInitRaf) cancelAnimationFrame(this._barInitRaf)
            if (this._barGrowRaf) cancelAnimationFrame(this._barGrowRaf)
            this._barInitRaf = null
            this._barGrowRaf = null
        },
        /**
         * 等容器有实际尺寸后初始化，并按 getOption() 的当前结果渲染一次。
         * 图表创建排进分帧队列（utils/chartQueue）：首次切换页签时多个图表逐帧出现。
         * @param {Element|Function} el 容器或返回容器的函数
         * @param {Function} getOption 返回完整 option
         */
        initBarChart(el, getOption) {
            this.cancelBarChartRaf()
            if (this.cancelBarChartTask) this.cancelBarChartTask()
            this._barInitTries = 0
            const tick = () => {
                const wrap = typeof el === 'function' ? el() : el
                if (!wrap) return
                const ready = wrap.clientWidth > 0 && wrap.clientHeight > 0
                if (!ready && ++this._barInitTries <= MAX_INIT_TRIES) {
                    this._barInitRaf = requestAnimationFrame(tick)
                    return
                }
                // 极端情况（容器长时间不可见）不再空转：按当前尺寸先初始化，
                // 尺寸恢复后由 element-resize-detector 的 resize 兜底
                this._barInitRaf = null
                this.cancelBarChartTask = scheduleChartTask(() => {
                    if (this._destroyed) return
                    this.initChart(wrap)
                    this.renderBarChart(getOption())
                })
            }
            this._barInitRaf = requestAnimationFrame(tick)
        },
        /**
         * 渲染并播放「从基线生长」的原生动画。
         * @param {Object} option 完整 option（series 需由 utils/cylinderBar 组装）
         */
        renderBarChart(option) {
            if (!this.chart || !option) return
            if (this._barGrowRaf) cancelAnimationFrame(this._barGrowRaf)
            this.chart.setOption(toZeroOption(option), true)
            this._barGrowRaf = requestAnimationFrame(() => {
                this._barGrowRaf = null
                if (!this.chart) return
                // 合并更新，不能 notMerge：重建元素会变成入场动画（从中心放大）
                this.chart.setOption(option)
            })
        }
    }
}
