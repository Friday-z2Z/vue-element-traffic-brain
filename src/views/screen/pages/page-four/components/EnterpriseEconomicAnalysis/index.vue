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
                            :names="data.chart.names"
                            :series="data.chart.series"
                            :max="5000"
                            :interval="1000"
                            :show-legend="false"
                            :show-label="true"
                        />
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
        <MetricDistrictDialog :visible.sync="drillVisible" :metric="activeMetric" />
    </div>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import EnterpriseCylinderBar from '../EnterpriseCylinderBar'
import FinancialIndicators from '../FinancialIndicators'
import OperationalEfficiency from '../OperationalEfficiency'
import EfficiencyIndicators from '../EfficiencyIndicators'
import MetricDistrictDialog from '../CoreBusinessMetrics/MetricDistrictDialog'
import { defaultEconomicData } from './data'

export default {
    name: 'EnterpriseEconomicAnalysis',
    components: {
        ScreenModule,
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
        }
    },
    data() {
        return {
            drillVisible: false,
            activeMetric: null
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
