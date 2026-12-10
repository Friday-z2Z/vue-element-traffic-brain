<template>
    <div class="enterprise-economic-analysis">
        <div class="enterprise-economic-analysis__top">
            <ScreenModule hide-icon title="经济运行指标" fill>
                <div class="economic-indicator">
                    <div class="economic-indicator__card">
                        <div class="economic-indicator__value">{{ data.total.value }}<span>{{ data.total.unit }}</span></div>
                        <div class="economic-indicator__label">{{ data.total.label }}</div>
                    </div>
                    <div class="economic-indicator__rest">
                        <EnterpriseCylinderBar
                            v-if="data.chart.names && data.chart.names.length"
                            :names="data.chart.names"
                            :series="data.chart.series"
                            :max="data.chart.max || 0"
                            :show-legend="false"
                            :show-label="true"
                        />
                        <Empty v-else auto description="暂无内容" />
                    </div>
                </div>
            </ScreenModule>
        </div>
        <div class="enterprise-economic-analysis__bottom">
            <div class="enterprise-economic-analysis__item">
                <ScreenModule hide-icon title="财务指标" fill>
                    <FinancialIndicators :indicators="data.finance" @drill="openDrill" />
                </ScreenModule>
            </div>
            <div class="enterprise-economic-analysis__item">
                <ScreenModule hide-icon title="运营效率" fill>
                    <OperationalEfficiency :indicators="data.operation" @drill="openDrill" />
                </ScreenModule>
            </div>
            <div class="enterprise-economic-analysis__item">
                <ScreenModule hide-icon title="人效指标" fill>
                    <EfficiencyIndicators :indicators="data.efficiency" @drill="openDrill" />
                </ScreenModule>
            </div>
        </div>
        <MetricDistrictDialog
            :visible.sync="drillVisible"
            :metric="activeMetric"
            :stat-year="statYear"
            :district-rows="districtRows"
            @year-change="$emit('year-change', $event)"
        />
    </div>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import Empty from '@/components/Empty'
import EnterpriseCylinderBar from '../EnterpriseCylinderBar'
import FinancialIndicators from '../FinancialIndicators'
import OperationalEfficiency from '../OperationalEfficiency'
import EfficiencyIndicators from '../EfficiencyIndicators'
import MetricDistrictDialog from '../CoreBusinessMetrics/MetricDistrictDialog'
import { defaultEconomicData } from './data'
import { districtRowsFor } from '../../industry/load'

export default {
    name: 'EnterpriseEconomicAnalysis',
    components: {
        ScreenModule,
        Empty,
        EnterpriseCylinderBar,
        FinancialIndicators,
        OperationalEfficiency,
        EfficiencyIndicators,
        MetricDistrictDialog
    },
    props: {
        data: {
            type: Object,
            default: () => defaultEconomicData
        },
        enterprises: {
            type: Array,
            default: null
        },
        statYear: {
            type: Number,
            default: 2024
        }
    },
    data() {
        return {
            drillVisible: false,
            activeMetric: null
        }
    },
    computed: {
        districtRows() {
            if (!Array.isArray(this.enterprises)) return null
            if (!this.activeMetric || !this.activeMetric.key) return null
            return districtRowsFor(this.activeMetric, this.enterprises)
        }
    },
    methods: {
        openDrill(metric) {
            this.activeMetric = metric
            this.drillVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
