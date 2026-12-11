<template>
    <ScreenModule title="途径线路客流">
        <div ref="chart" class="bus-route-flow__chart" />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { categoryAxis, grid, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'
import { topicState } from '../../../travel/topic'

// 线路名称取线路接口；客流数据暂无接口，先保留零值占位
const LINE_NAMES = ['线路1', '线路2', '线路3', '线路4', '线路5', '线路6']

export default {
    name: 'BusRouteFlow',
    components: { ScreenModule },
    mixins: [EChartMixin],
    data() {
        return { lineNames: LINE_NAMES, flowData: LINE_NAMES.map(() => 0) }
    },
    computed: {
        routeRows() {
            return (topicState.bus.lines || []).slice(0, LINE_NAMES.length)
        }
    },
    watch: {
        routeRows: {
            immediate: true,
            handler(rows) {
                if (!rows.length) return
                this.lineNames = rows.map((row, index) => row.name || row.lineName || row.routeName || LINE_NAMES[index])
            }
        }
    },
    mounted() {
        // 图表创建排进分帧队列：与其他模块图表错峰初始化
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            const yAxisMax = Math.ceil(Math.max(35, ...this.flowData) * 1.3 / 35) * 35
            this.chart.setOption({
                tooltip: tooltip({
                    formatter: params => {
                        const value = Array.isArray(params.value) ? params.value[2] : params.value
                        return `${params.marker}${params.name}：${value} 人次`
                    }
                }),
                grid: grid({ left: 8, right: 8, top: 12, bottom: 0 }),
                xAxis: categoryAxis(this.lineNames, {
                    axisLabel: { color: '#4a5b7d', fontSize: 11, interval: 0 }
                }),
                yAxis: valueAxis({
                    min: 0,
                    max: yAxisMax,
                    interval: 35,
                    axisLabel: { color: '#4a5b7d', fontSize: 11 }
                }),
                series: [
                    bar3DSeries({
                        name: '途径线路客流',
                        data: this.flowData,
                        color: '#2D87FF',
                        barWidth: 22
                    })
                ]
            })
        }
    }
}
</script>

<style lang="scss" scoped>
.bus-route-flow__chart {
    flex: 1 1 auto;
    // 200px 固定高模块内自适应剩余空间，不设最小高度避免撑破模块
    min-height: 0;
}
</style>
