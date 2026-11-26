<template>
    <div ref="chart" class="passenger-trend" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildTrendOption } from '../../trend'

export default {
    name: 'PassengerTrend',
    mixins: [EChartMixin],
    props: {
        data: {
            type: Object,
            required: true
        }
    },
    watch: {
        data() {
            this.render()
        }
    },
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => this.render())
    },
    methods: {
        render() {
            if (this.chart) {
                this.chart.setOption(buildTrendOption(this.data), true)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.passenger-trend {
    flex: 1 1 auto;
    width: 100%;
    min-height: 220px;
    height: 100%;
}
</style>
