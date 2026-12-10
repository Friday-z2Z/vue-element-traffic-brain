<template>
    <ScreenModule title="月度趋势" gap="8px" fill class="monthly-trend">
        <template #extra>
            <el-select
                v-model="year"
                size="mini"
                popper-class="screen-select-dropdown"
                class="monthly-trend__year"
            >
                <el-option
                    v-for="option in yearOptions"
                    :key="option.value"
                    :label="option.label"
                    :value="option.value"
                />
            </el-select>
        </template>
        <div ref="chart" class="monthly-trend__chart" />
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildMonthlyTrendOption } from './option'

const yearOptions = [
    { label: '2026年', value: '2026' },
    { label: '2025年', value: '2025' },
    { label: '2024年', value: '2024' }
]

export default {
    name: 'MonthlyTrend',
    components: { ScreenModule },
    mixins: [EChartMixin],
    data() {
        return { year: '2026', yearOptions }
    },
    watch: {
        year() {
            this.render()
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.render())
    },
    methods: {
        render() {
            if (this.chart) {
                this.chart.setOption(buildMonthlyTrendOption(this.year), true)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
