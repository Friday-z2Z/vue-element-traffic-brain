<template>
    <ScreenPanel title="港口整体运输能力统计" fill class="port-transport">
        <div class="port-transport__stats">
            <div v-for="item in stats" :key="item.key" class="port-transport__stat">
                <div class="port-transport__stat-value">
                    {{ item.value }}<em>{{ item.unit }}</em>
                </div>
                <div class="port-transport__stat-label">{{ item.label }}</div>
            </div>
        </div>

        <div class="port-transport__chart-title">
            <span>港口运输量分析</span>
        </div>

        <div class="port-transport__chart">
            <BarChart :rows="rows" color="#22C7A5" />
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import BarChart from '../BillAnalysis/BarChart'
import { getPortFlows } from '@/api/screen/freight'
import { toNum, formatNumber, formatPeriodLabel, getBusinessYear, getBusinessMonth, getRegionCode } from '../../../../utils'

export default {
    name: 'PortTransport',
    components: { ScreenPanel, BarChart },
    data() {
        return {
            // TODO 业务年度 / 月份预留：当前默认当前年月，待接入统一筛选后替换
            year: getBusinessYear(),
            month: getBusinessMonth(),
            regionCode: getRegionCode(),
            stats: [
                { key: 'freightAgency', label: '货代企业', value: '240', unit: '家' },
                { key: 'shipAgency', label: '船代企业', value: '96', unit: '家' },
                { key: 'volume', label: '本月港口运输量', value: '0', unit: '万吨' },
                { key: 'billion', label: '年业务量过亿企业', value: '50', unit: '家' }
            ],
            rows: []
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        fetchData() {
            getPortFlows({ year: this.year, month: this.month, regionCode: this.regionCode })
                .then(res => {
                    const data = res.data || {}
                    // 港口运输量 volume 的接口单位为吨，页面按万吨展示
                    const volumeTons = toNum(data.overview && data.overview.volume)
                    this.stats = [
                        { key: 'freightAgency', label: '货代企业', value: '240', unit: '家' },
                        { key: 'shipAgency', label: '船代企业', value: '96', unit: '家' },
                        { key: 'volume', label: '本月港口运输量', value: formatNumber(Math.round(volumeTons / 1000) / 10), unit: '万吨' },
                        { key: 'billion', label: '年业务量过亿企业', value: '50', unit: '家' }
                    ]
                    this.rows = (data.trend || []).map(item => ({
                        name: formatPeriodLabel(item.dimension),
                        // 接口单位为吨，图表与统计卡统一按万吨展示
                        value: Math.round(toNum(item.volume) / 1000) / 10
                    }))
                })
                .catch(() => {})
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
