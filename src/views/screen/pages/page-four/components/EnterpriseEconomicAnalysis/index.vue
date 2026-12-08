<template>
    <div class="enterprise-economic-analysis">
        <div class="enterprise-economic-analysis__top">
            <ScreenModule hide-icon title="经济运行指标" fill>
                <div class="economic-indicator">
                    <div class="economic-indicator__card">
                        <div class="economic-indicator__value">38<span>家</span></div>
                        <div class="economic-indicator__label">企业数</div>
                    </div>
                    <div class="economic-indicator__rest">
                        <EnterpriseCylinderBar
                            :names="years"
                            :series="yearSeries"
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
                    <FinancialIndicators />
                </ScreenModule>
            </div>
            <div class="enterprise-economic-analysis__item">
                <ScreenModule hide-icon title="运营效率" fill>
                    <OperationalEfficiency />
                </ScreenModule>
            </div>
            <div class="enterprise-economic-analysis__item">
                <ScreenModule hide-icon title="人效指标" fill>
                    <EfficiencyIndicators />
                </ScreenModule>
            </div>
        </div>
    </div>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import TabPlaceholder from '../TabPlaceholder'
import EnterpriseCylinderBar from '../EnterpriseCylinderBar'
import FinancialIndicators from '../FinancialIndicators'
import OperationalEfficiency from '../OperationalEfficiency'
import EfficiencyIndicators from '../EfficiencyIndicators'

export default {
    name: 'EnterpriseEconomicAnalysis',
    components: {
        ScreenModule,
        TabPlaceholder,
        EnterpriseCylinderBar,
        FinancialIndicators,
        OperationalEfficiency,
        EfficiencyIndicators
    },
    data() {
        return {
            years: ['2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024'],
            yearSeries: [
                {
                    name: '企业数',
                    color: '#2F6BFF',
                    topColor: '#2F6BFF',
                    data: [2100, 2450, 2780, 3050, 3420, 3680, 3950, 4231]
                }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
