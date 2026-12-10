<template>
    <ScreenModule title="里程区县分布" gap="8px" fill class="mileage-district">
        <div ref="chart" class="mileage-district__chart" />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildMileageDistrictOption } from './option'

export default {
    name: 'MileageDistrict',
    components: { ScreenModule },
    mixins: [EChartMixin],
    props: {
        activeType: { type: String, default: 'total' }
    },
    watch: {
        activeType() {
            this.render()
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.render())
    },
    methods: {
        render() {
            if (this.chart) {
                this.chart.setOption(buildMileageDistrictOption(this.activeType), true)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
