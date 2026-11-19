/**
 * 大屏 ECharts 生命周期复用：
 * - 主题统一通过 Vue.prototype.$Echarts.init(el, 'purple-light') 使用 main.js 已注册的主题
 * - echarts-gl 等需要自定义 init 的场景可通过 initFn 覆盖
 * - keep-alive 恢复时自动 resize；组件可重写 resizeChart() 做特殊防抖/版本守卫
 */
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
        resizeChart() {
            if (this.chart) this.chart.resize()
        },
        destroyChart() {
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
        this.destroyChart()
    }
}
