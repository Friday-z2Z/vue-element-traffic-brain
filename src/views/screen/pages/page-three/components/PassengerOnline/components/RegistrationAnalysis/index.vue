<template>
    <div ref="chart" class="registration-analysis__chart" />
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import CylinderBarMixin from '@/views/screen/mixins/cylinderBar'
import { buildOption } from './chart'

export default {
    name: 'RegistrationAnalysis',
    mixins: [EChartMixin, CylinderBarMixin],
    mounted() {
        this.initBarChart(this.$refs.chart, buildOption)
    },
    activated() {
        // 大屏菜单切换走 keep-alive：首次的生长动画早播完了，切回来时重播
        this.$nextTick(() => {
            if (!this.chart) return
            this.renderBarChart(buildOption())
        })
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
