/**
 * 大屏 ECharts 生命周期复用：
 * - 主题统一通过 Vue.prototype.$Echarts.init(el, 'purple-light') 使用 main.js 已注册的主题
 * - echarts-gl 等需要自定义 init 的场景可通过 initFn 覆盖
 * - keep-alive 恢复时自动 resize；组件可重写 resizeChart() 做特殊防抖/版本守卫
 */
import { scheduleChartTask } from '../utils/chartQueue'

export default {
    data() {
        return {
            chart: null,
            chartEl: null,
            chartResizeHandler: null
        }
    },
    methods: {
        initChart(el, theme = 'purple-light', initFn = null) {
            if (!el) return null
            this.destroyChart()
            this.chartEl = el
            this.chart = initFn ? initFn(el) : this.$Echarts.init(el, theme)

            if (this.$Erd) {
                this.chartResizeHandler = () => {
                    if (this.chart && el.offsetWidth > 0 && el.offsetHeight > 0) this.resizeChart()
                }
                this.$Erd.listenTo(el, this.chartResizeHandler)
            }
            return this.chart
        },
        /**
         * 分帧初始化：把 init + 首次渲染排进分帧队列（utils/chartQueue）。
         * 页签首次切换时一个页面会同步创建大量图表，逐帧创建可明显减轻卡顿；
         * 页签骨架先绘制出来，图表在随后几帧里逐个出现。
         * @param {Element|Function} el 容器或返回容器的函数
         * @param {Function} [render] 初始化完成后执行的渲染（一般传 () => this.renderChart()）
         */
        initChartScheduled(el, render, theme = 'purple-light', initFn = null) {
            return scheduleChartTask(() => {
                if (this._destroyed) return
                this.initChart(el, theme, initFn)
                if (typeof render === 'function') render()
            })
        },
        /**
         * 等容器有实际宽高后再初始化并渲染。
         * 面板 / 页签刚挂载时高度可能还是 0，此时初始化会按 0 尺寸绘制，之后
         * element-resize-detector 的 resize 只补一个最终状态，入场动画就被吃掉了。
         * @param {Element|Function} el 容器或返回容器的函数
         * @param {Function} [render] 初始化完成后执行的渲染函数
         */
        initChartWhenReady(el, render, theme = 'purple-light', initFn = null) {
            if (this.chartInitRaf) cancelAnimationFrame(this.chartInitRaf)
            let tries = 0
            const tick = () => {
                const wrap = typeof el === 'function' ? el() : el
                if (!wrap) return
                const ready = wrap.clientWidth > 0 && wrap.clientHeight > 0
                if (!ready && ++tries <= 30) {
                    this.chartInitRaf = requestAnimationFrame(tick)
                    return
                }
                // 容器长时间不可见时不再空转，先按当前尺寸初始化，尺寸恢复后由 resize 兜底
                this.chartInitRaf = null
                this.initChart(wrap, theme, initFn)
                if (typeof render === 'function') render()
            }
            this.chartInitRaf = requestAnimationFrame(tick)
        },
        resizeChart() {
            if (!this.chart) return
            // element-resize-detector 注册监听时会立即回调一次（callOnAdd 默认为 true），
            // 此时容器尺寸其实没变；而 chart.resize() 内部是用 animation.duration = 0
            // 重绘的，会把刚设置好的入场动画当场掐掉（表现就是「没有动画」，柱子直接出现）。
            // 所以只有尺寸真的变了才 resize。
            const el = this.chartEl
            if (el && this.chart.getWidth && this.chart.getHeight) {
                const sameWidth = Math.abs(this.chart.getWidth() - el.clientWidth) < 1
                const sameHeight = Math.abs(this.chart.getHeight() - el.clientHeight) < 1
                if (sameWidth && sameHeight) return
            }
            this.chart.resize()
        },
        destroyChart() {
            if (this.chartInitRaf) cancelAnimationFrame(this.chartInitRaf)
            this.chartInitRaf = null
            if (this.chartEl && this.$Erd && this.chartResizeHandler) {
                this.$Erd.uninstall(this.chartEl)
            }
            if (this.chart) {
                this.chart.dispose()
                this.chart = null
            }
            this.chartEl = null
            this.chartResizeHandler = null
        }
    },
    activated() {
        this.$nextTick(() => this.resizeChart())
    },
    beforeDestroy() {
        // 队列里还没执行到的初始化任务不再运行，避免销毁后还去创建图表
        this._destroyed = true
        this.destroyChart()
    }
}
