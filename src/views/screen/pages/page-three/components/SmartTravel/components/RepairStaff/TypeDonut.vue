<template>
    <div ref="chart" class="repair-staff-donut" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'

export default {
    name: 'RepairStaffDonut',
    mixins: [EChartMixin],
    props: {
        data: {
            type: Array,
            default: () => []
        }
    },
    watch: {
        data() {
            this.renderChart()
        }
    },
    mounted() {
        this.initChartWhenReady(() => this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            const slices = (this.data || []).filter(item => Number(item.value) > 0)
            this.chart.setOption({
                animationDuration: 400,
                tooltip: {
                    trigger: 'item',
                    backgroundColor: 'rgba(255,255,255,0.96)',
                    borderColor: '#bcdaff',
                    borderWidth: 1,
                    textStyle: { color: '#243352', fontSize: 12 },
                    formatter: params => `${params.marker}${params.name}：${params.value}人`
                },
                series: [{
                    type: 'pie',
                    radius: ['58%', '80%'],
                    center: ['50%', '50%'],
                    avoidLabelOverlap: false,
                    label: { show: false },
                    labelLine: { show: false },
                    data: slices.map(item => ({
                        name: item.name,
                        value: item.value,
                        itemStyle: { color: item.color }
                    }))
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.repair-staff-donut {
    width: 100%;
    height: 100%;
    min-height: 0;
}
</style>
