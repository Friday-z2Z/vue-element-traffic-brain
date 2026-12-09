<template>
    <div class="personnel-donut" :style="{ width: size + 'px', height: size + 'px' }">
        <div ref="chart" class="personnel-donut__chart" />
        <div class="personnel-donut__center">
            <strong>{{ centerValue }}</strong>
            <span>{{ centerLabel }}</span>
        </div>
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'

export default {
    name: 'PersonnelDonut',
    mixins: [EChartMixin],
    props: {
        data: {
            type: Array,
            default: () => []
        },
        centerValue: {
            type: String,
            default: ''
        },
        centerLabel: {
            type: String,
            default: ''
        },
        size: {
            type: Number,
            default: 130
        },
        ringWidth: {
            type: Number,
            default: 0
        },
        outerRadius: {
            type: Number,
            default: 84
        }
    },
    computed: {
        innerRadius() {
            if (!this.ringWidth) return '64%'
            const half = this.size / 2
            const outer = half * (this.outerRadius / 100)
            const inner = Math.max(outer - this.ringWidth, 0)
            return `${(inner / half * 100).toFixed(2)}%`
        }
    },
    watch: { data: 'renderChart' },
    mounted() {
        // 图表创建排进分帧队列：首次切换页签时多个图表逐帧出现，不挤在同一帧
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            this.chart.setOption({
                animationDuration: 800,
                series: [
                    {
                        type: 'pie',
                        radius: [this.innerRadius, `${this.outerRadius}%`],
                        center: ['50%', '50%'],
                        startAngle: 90,
                        silent: true,
                        label: { show: false },
                        labelLine: { show: false },
                        data: this.data.map(item => ({
                            name: item.name,
                            value: item.value,
                            itemStyle: { color: item.color }
                        }))
                    }
                ]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.personnel-donut {
    position: relative;
    flex: 0 0 auto;

    &__chart {
        width: 100%;
        height: 100%;
    }

    &__center {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
        pointer-events: none;

        strong {
            font-size: 22px;
            font-weight: 700;
            line-height: 1;
            color: $screen-value-color;
            white-space: nowrap;
        }

        span {
            font-size: 13px;
            color: $screen-text-muted;
            white-space: nowrap;
        }
    }
}
</style>
