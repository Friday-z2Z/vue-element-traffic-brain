<template>
    <div ref="wrap" class="district-bar" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildOption } from '@/views/screen/pages/page-three/components/SmartTravel/components/DistrictStat/chart'

export default {
    name: 'RoadDistrictBar',
    mixins: [EChartMixin],
    props: {
        items: {
            type: Array,
            default: () => []
        }
    },
    watch: {
        items: 'renderChart'
    },
    mounted() {
        // 等切换过渡挂载完成、容器具备实际尺寸后再初始化，保证首次柱状图动画正常播放
        this.$nextTick(() => {
            this.initChart(this.$refs.wrap)
            if (!this.chart) return
            this.chart.resize()
            this.renderChart()
        })
    },
    methods: {
        renderChart() {
            if (!this.chart || !this.items.length) return
            const values = this.items.map(item => item.value)
            const maxValue = Math.max(...values)
            const interval = Math.max(500, Math.ceil(maxValue / 5 / 500) * 500)
            this.chart.setOption(buildOption(
                this.items.map(item => item.name),
                values,
                { max: interval * 5, interval }
            ), true)
        }
    }
}
</script>

<style lang="scss" scoped>
.district-bar {
    width: 100%;
    height: 100%;
}
</style>
