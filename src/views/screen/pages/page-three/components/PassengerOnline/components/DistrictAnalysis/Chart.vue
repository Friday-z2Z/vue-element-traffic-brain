<template>
    <div ref="wrap" class="district-analysis-chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { entryAnimation, grid, tooltip } from '@/views/screen/utils/chartOption'

export default {
    name: 'DistrictAnalysisChart',
    mixins: [EChartMixin],
    props: {
        data: {
            type: Object,
            required: true
        },
        categories: {
            type: Array,
            required: true
        },
        // 开启后 tooltip 展示各细分项，而非合计
        detailTooltip: {
            type: Boolean,
            default: false
        },
        clickable: {
            type: Boolean,
            default: false
        }
    },
    watch: {
        data: 'renderChart',
        categories: 'renderChart',
        detailTooltip: 'renderChart'
    },
    mounted() {
        // 等容器有实际尺寸再初始化，避免按 0 尺寸绘制后只剩最终状态、入场动画被吃掉
        this.initChartWhenReady(this.$refs.wrap, () => this.renderChart())
        if (this.clickable) this.bindPick()
    },
    methods: {
        bindPick() {
            let tries = 0
            const tick = () => {
                if (this._destroyed || this._pickBound) return
                if (this.chart) {
                    this._pickBound = true
                    this.chart.on('click', params => {
                        if (!params || params.componentType === 'legend') return
                        if (params.componentType === 'yAxis') {
                            this.$emit('pick', { district: params.value, modeName: '' })
                            return
                        }
                        const districts = (this.data && this.data.districts) || []
                        const item = districts[params.dataIndex]
                        if (!item) return
                        const modeName = params.seriesType === 'bar' ? params.seriesName : ''
                        this.$emit('pick', { district: item.name, modeName })
                    })
                    return
                }
                if (++tries <= 60) requestAnimationFrame(tick)
            }
            requestAnimationFrame(tick)
        },
        // 大屏整体有 transform: scale，跟随鼠标并按可视区域收边，避免浮窗看起来偏移
        tooltipPosition(point, params, dom, rect, size) {
            const [x, y] = point
            const width = size.contentSize[0]
            const height = size.contentSize[1]
            const gap = 14
            let left = x + gap
            let top = y + gap
            if (left + width > size.viewSize[0]) left = x - width - gap
            if (top + height > size.viewSize[1]) top = y - height - gap
            return [Math.max(4, left), Math.max(4, top)]
        },
        renderChart() {
            if (!this.chart) return
            const districts = (this.data && this.data.districts) || []
            if (!districts.length) {
                this.chart.clear()
                return
            }
            const maxTotal = Math.max(...districts.map(item => item.total), 1)
            // 条形从左侧基线长出：每行一段错峰
            const anim = entryAnimation()

            // 小数值用开方压缩，让低值也有可辨识的长度；标签/tooltip 仍显示真实值。
            // 首段至少保留 24 个坐标单位，避免矮柱的左端圆角被 ECharts 压掉。
            const visualValues = districts.map(item => {
                if (!item.total) return item.segments.map(() => 0)
                const visualTotal = Math.sqrt(item.total / maxTotal) * 800
                const values = item.segments.map(part => part.value)
                const firstVisual = (values[0] / item.total) * visualTotal
                if (firstVisual < 24 && visualTotal > 24) {
                    const restSum = values.slice(1).reduce((sum, value) => sum + value, 0)
                    const restVisual = visualTotal - 24
                    return values.map((value, index) =>
                        index === 0 ? 24 : (restSum ? (value / restSum) * restVisual : 0)
                    )
                }
                const factor = visualTotal / item.total
                return values.map(value => value * factor)
            })

            const visualTotals = visualValues.map(values => values.reduce((sum, value) => sum + value, 0))
            const lastVisibleIndex = visualValues.map(values => {
                for (let i = values.length - 1; i >= 0; i--) {
                    if (values[i] > 0) return i
                }
                return -1
            })

            const series = this.categories.map((category, index) => {
                const data = districts.map((item, districtIndex) => {
                    const value = visualValues[districtIndex][index] || 0
                    // 只有铺满轨道时，最右侧可见段才补右圆角；未铺满保持方口
                    const isFirst = index === 0 && value > 0
                    const isLastFull = index === lastVisibleIndex[districtIndex] && visualTotals[districtIndex] >= 799
                    if (!isFirst && !isLastFull) return value

                    const borderRadius = isFirst && isLastFull
                        ? [5, 5, 5, 5]
                        : (isFirst ? [5, 0, 0, 5] : [0, 5, 5, 0])
                    return { value, itemStyle: { color: category.color, borderRadius }}
                })
                return {
                    name: category.name,
                    type: 'bar',
                    stack: 'district',
                    data,
                    // 不固定 barCategoryGap，间隔随容器高度自动分配
                    barWidth: 9,
                    // 第一组画贯穿整行的浅蓝圆角轨道
                    showBackground: index === 0,
                    backgroundStyle: index === 0
                        ? { color: 'rgba(148, 180, 220, 0.3)', borderRadius: 5 }
                        : undefined,
                    itemStyle: { color: category.color },
                    emphasis: { disabled: true },
                    tooltip: { show: this.detailTooltip || index === 0 },
                    ...anim
                }
            })

            // 数值固定在轨道最右侧，不随彩色段长度移动
            series.push({
                type: 'scatter',
                data: districts.map((item, index) => [800, index]),
                // 允许标签画在坐标轴范围外（轨道右侧）
                clip: false,
                symbol: 'circle',
                symbolSize: 1,
                itemStyle: { color: 'transparent' },
                label: {
                    show: true,
                    position: 'right',
                    distance: 8,
                    color: '#1b2438',
                    fontSize: 12,
                    fontWeight: 700,
                    formatter: params => districts[params.dataIndex].total
                },
                tooltip: { show: false },
                z: 10
            })

            const tooltipOptions = {
                formatter: params => {
                    const param = Array.isArray(params) ? params[0] : params
                    const item = districts[param.dataIndex]
                    if (!this.detailTooltip) {
                        return `${item.name}<br/>合计：${item.total}`
                    }
                    const unit = this.data.unit || ''
                    const rows = item.segments
                        .map((part, index) => ({
                            name: this.categories[index] ? this.categories[index].name : part.key,
                            value: part.value,
                            color: part.color
                        }))
                        .filter(row => row.value)
                        .map(row => {
                            const mark = `<span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${row.color};margin-right:6px;vertical-align:middle"></span>`
                            return `${mark}${row.name}：${row.value}${unit}`
                        })
                    return [item.name, ...(rows.length ? rows : ['暂无细分数据'])].join('<br/>')
                }
            }
            if (this.detailTooltip) {
                // 柱段级触发，鼠标落到实际色块上就出浮窗，无需再移到类目轴中心
                tooltipOptions.trigger = 'item'
                tooltipOptions.confine = true
                tooltipOptions.position = this.tooltipPosition
                tooltipOptions.transitionDuration = 0
            } else {
                tooltipOptions.axisPointer = { type: 'none' }
            }

            this.chart.setOption({
                ...anim,
                legend: {
                    type: 'plain',
                    top: 0,
                    left: 0,
                    width: '100%',
                    itemWidth: 8,
                    itemHeight: 8,
                    itemGap: 10,
                    textStyle: { color: '#3a5a8c', fontSize: 12 },
                    data: this.categories.map(item => item.name)
                },
                // 顶部为 ECharts 自带 legend 留出空间
                grid: grid({ left: 4, right: 40, top: 60, bottom: -6 }),
                tooltip: tooltip(tooltipOptions),
                xAxis: {
                    type: 'value',
                    // 轨道固定到 800，彩色段占比与图中一致，右侧留出浅蓝轨道
                    max: 800,
                    show: false
                },
                yAxis: {
                    type: 'category',
                    inverse: true,
                    // 不让类目轴在首尾各留半格空白，让柱子铺满画布高度
                    boundaryGap: false,
                    data: districts.map(item => item.name),
                    axisLine: { show: false },
                    axisTick: { show: false },
                    axisLabel: { color: '#243c60', fontSize: 12, fontWeight: 500 },
                    triggerEvent: this.clickable
                },
                series
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.district-analysis-chart {
    width: 100%;
    height: 100%;

    &.is-clickable {
        cursor: pointer;
    }
}
</style>
