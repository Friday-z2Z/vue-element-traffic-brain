<template>
    <div class="general-flat-donut">
        <div ref="chart" class="general-flat-donut__chart" />
        <div class="general-flat-donut__center">
            <strong>{{ centerValue }}</strong>
            <span>{{ centerLabel }}</span>
        </div>
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'

export default {
    name: 'GeneralFlatDonut',
    mixins: [EChartMixin],
    props: {
        data: { type: Array, default: () => [] },
        centerValue: { type: String, default: '' },
        centerLabel: { type: String, default: '' },
        showLabel: { type: Boolean, default: true }
    },
    watch: {
        data: 'render',
        centerValue: 'render',
        showLabel: 'render'
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.render())
    },
    methods: {
        render() {
            if (!this.chart) return
            this.chart.setOption({
                animationDuration: 600,
                tooltip: {
                    trigger: 'item',
                    formatter: params => `${params.marker}${params.name}<br />${Number(params.value).toLocaleString('en-US')} · ${params.percent}%`
                },
                series: [{
                    type: 'pie',
                    radius: ['48%', '68%'],
                    center: ['50%', '50%'],
                    startAngle: 90,
                    avoidLabelOverlap: false,
                    itemStyle: {
                        borderColor: '#fff',
                        borderWidth: 2
                    },
                    label: {
                        show: this.showLabel,
                        position: 'outside',
                        color: '#5b7295',
                        fontSize: 12,
                        lineHeight: 18,
                        formatter: params => `${params.name}\n${Number(params.value).toLocaleString('en-US')} · ${params.percent}%`
                    },
                    labelLine: {
                        show: this.showLabel,
                        length: 14,
                        length2: 18,
                        lineStyle: { color: '#9dc3ee', width: 1 }
                    },
                    data: this.data.map(item => ({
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
.general-flat-donut {
    position: relative;
    width: 100%;
    height: 100%;
}

.general-flat-donut__chart {
    width: 100%;
    height: 100%;
}

.general-flat-donut__center {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    pointer-events: none;

    strong {
        font-size: 20px;
        font-weight: 700;
        line-height: 1;
        color: #1b3a63;
    }

    span {
        font-size: 12px;
        color: #6b7c99;
    }
}
</style>
