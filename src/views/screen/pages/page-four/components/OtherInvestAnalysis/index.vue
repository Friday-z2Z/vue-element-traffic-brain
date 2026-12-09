<template>
    <ScreenModule hide-icon title="投资数据分析" gap="8px" fill class="other-invest-analysis">
        <template #extra>
            <span class="industry-extra">工程建筑 · 亿元</span>
        </template>
        <div class="other-invest-analysis__kpis">
            <div v-for="item in kpis" :key="item.label" class="other-invest-analysis__kpi">
                <span>{{ item.label }}</span>
                <strong :style="{ color: item.color }">{{ item.value }}<em>{{ item.unit }}</em></strong>
                <i :class="item.down ? 'is-down' : 'is-up'">{{ item.down ? '▼' : '▲' }} {{ item.change }}</i>
            </div>
        </div>
        <div ref="chart" class="other-invest-analysis__chart" />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { barOption } from '../industryWidgets/chart'
import { kpis, series, years } from './data'

export default {
    name: 'OtherInvestAnalysis',
    components: { ScreenModule },
    mixins: [EChartMixin],
    data() {
        return { kpis }
    },
    mounted() {
        this.initChartWhenReady(() => this.$refs.chart, () => this.renderChart())
    },
    methods: {
        renderChart() {
            if (!this.chart) return
            this.chart.setOption(barOption({
                categories: years,
                series,
                stacked: true
            }), true)
        }
    }
}
</script>

<style lang="scss" scoped>
@import '../industryWidgets/more.scss';

.other-invest-analysis {
    width: 100%;
    height: 100%;
    min-height: 0;
}

.other-invest-analysis__kpis {
    flex: 0 0 auto;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
}

.other-invest-analysis__kpi {
    min-width: 0;
    padding: 8px 10px;
    border-radius: 8px;
    background: linear-gradient(180deg, #f8fbff, #eef5fe);
    border: 1px solid #e3ecfb;

    span {
        display: block;
        color: #7f97bd;
        font-size: 12px;
    }

    strong {
        display: block;
        margin-top: 2px;
        font-size: 20px;
        line-height: 1.1;
    }

    em {
        margin-left: 3px;
        color: #7f97bd;
        font-size: 12px;
        font-style: normal;
        font-weight: 400;
    }

    i {
        display: block;
        margin-top: 2px;
        font-size: 12px;
        font-style: normal;
        font-weight: 700;
    }

    .is-up { color: #d32b20; }
    .is-down { color: #3e9e55; }
}

.other-invest-analysis__chart {
    flex: 1 1 auto;
    min-height: 0;
}
</style>
