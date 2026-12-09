<template>
    <ScreenModule hide-icon title="维修 · 驾培 · 检测" gap="6px" fill class="other-industry-share">
        <template #extra>
            <div class="industry-extra-group">
                <span class="industry-extra">各企业区县占比</span>
                <button type="button" class="industry-more" @click="drillVisible = true">更多 ›</button>
            </div>
        </template>
        <div ref="chart" class="other-industry-share__chart" />
        <div class="other-industry-share__foot">维修 1,246 家 · 驾培 86 家 · 检测 580 家</div>
        <IndustryDrill
            :visible.sync="drillVisible"
            title="维修 · 驾培 · 检测"
            subtitle="点击页签查看子行业明细"
            :width="1180"
            :tabs="drillTabs"
        />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { barOption } from '../industryWidgets/chart'
import IndustryDrill from '../IndustryDrill'
import { categories, drillTabs, series } from './data'

export default {
    name: 'OtherIndustryShare',
    components: { ScreenModule, IndustryDrill },
    mixins: [EChartMixin],
    data() {
        return { drillVisible: false, drillTabs }
    },
    mounted() {
        this.initChartWhenReady(() => this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            this.chart.setOption(barOption({
                categories,
                series,
                yMax: 30
            }), true)
        }
    }
}
</script>

<style lang="scss" scoped>
@import '../industryWidgets/more.scss';

.other-industry-share {
    width: 100%;
    height: 100%;
    min-height: 0;
}

.other-industry-share__chart {
    flex: 1 1 auto;
    min-height: 0;
}

.other-industry-share__foot {
    flex: 0 0 auto;
    color: #7f97bd;
    font-size: 12px;
}
</style>
