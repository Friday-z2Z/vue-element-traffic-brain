<template>
    <ScreenModule hide-icon title="操作量统计分析" gap="6px" fill class="storage-operation-stats">
        <template #extra>
            <div class="industry-extra-group">
                <ScreenSegmenter
                    v-model="period"
                    variant="flat"
                    size="small"
                    track-bg="#fff"
                    track-border="1px solid #bcdaff"
                    track-radius="4px"
                    track-padding="2px"
                    item-radius="3px"
                    :options="periodOptions"
                />
                <button type="button" class="industry-more" @click="drillVisible = true">更多 ›</button>
            </div>
        </template>
        <div ref="chart" class="storage-operation-stats__chart" />
        <div class="storage-operation-stats__note">口径：操作量按装卸作业票统计，同比为 2024 年对 2023 年。</div>
        <IndustryDrill
            :visible.sync="drillVisible"
            title="操作量统计分析"
            subtitle="设施与企业"
            :tabs="drillTabs"
        />
    </ScreenModule>
</template>

<script>
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { barOption, lineBarOption } from '../industryWidgets/chart'
import IndustryDrill from '../IndustryDrill'
import { drillTabs, monthLine, monthSeries, months, yearSeries, years } from './data'

export default {
    name: 'StorageOperationStats',
    components: { ScreenModule, ScreenSegmenter, IndustryDrill },
    mixins: [EChartMixin],
    data() {
        return {
            period: 'year',
            periodOptions: [
                { label: '年份', value: 'year' },
                { label: '月份', value: 'month' }
            ],
            drillVisible: false,
            drillTabs
        }
    },
    watch: {
        period() {
            this.renderChart()
        }
    },
    mounted() {
        this.initChartWhenReady(() => this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            const option = this.period === 'month'
                ? lineBarOption({ categories: months, bars: [monthSeries], line: monthLine, yMax: 500 })
                : barOption({ categories: years, series: [yearSeries], yMax: 5000 })
            this.chart.setOption(option, true)
        }
    }
}
</script>

<style lang="scss" scoped>
@import '../industryWidgets/more.scss';

.storage-operation-stats {
    width: 100%;
    height: 100%;
    min-height: 0;
}

.storage-operation-stats__chart {
    flex: 1 1 auto;
    min-height: 0;
}

.storage-operation-stats__note {
    flex: 0 0 auto;
    color: #7f97bd;
    font-size: 12px;
    line-height: 1.4;
}
</style>
