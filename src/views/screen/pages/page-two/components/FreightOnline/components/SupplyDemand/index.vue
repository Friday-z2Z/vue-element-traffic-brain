<template>
    <ScreenPanel title="注册地分析" fill class="supply-demand">
        <template #extra>
            <div class="supply-demand__note">
                <span>按区县日均货运量(万吨)</span>
                <span>卡口 + 电子运单</span>
            </div>
        </template>

        <!-- <div class="supply-demand__stats">
            <div v-for="item in stats" :key="item.key" class="supply-demand__stat">
                <span class="supply-demand__stat-label">{{ item.label }}</span>
                <div class="supply-demand__stat-value">
                    {{ item.value }}<em>{{ item.unit }}</em>
                </div>
            </div>
        </div> -->

        <div class="supply-demand__chart">
            <BarChart :rows="rows" />
        </div>

        <div class="supply-demand__foot">{{ footText }}</div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import BarChart from './BarChart'
import { getSupplyDemand } from '@/api/screen/freight'
import { toNum, toRate, getBusinessYear } from '../../../../utils'

export default {
    name: 'SupplyDemand',
    components: { ScreenPanel, BarChart },
    data() {
        return {
            year: getBusinessYear(),
            stats: [
                { key: 'index', label: '运价指数', value: '0', unit: '点' },
                { key: 'empty', label: '空驶率', value: '0', unit: '%' },
                { key: 'turnover', label: '单车月均周转', value: '0', unit: '次' }
            ],
            rows: [],
            footText: ''
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        fetchData() {
            getSupplyDemand({ year: this.year })
                .then(res => {
                    const data = res.data || {}
                    this.stats = [
                        { key: 'index', label: '运价指数', value: String(toRate(data.priceIndex)), unit: '点' },
                        { key: 'empty', label: '空驶率', value: String(toRate(data.emptyRate)), unit: '%' },
                        { key: 'turnover', label: '单车月均周转', value: String(toRate(data.monthlyTurnovers)), unit: '次' }
                    ]
                    this.rows = (data.districts || []).map(item => ({
                        name: item.name,
                        value: toNum(item.dailyVolume)
                    }))
                    const total = this.rows.reduce((sum, item) => sum + item.value, 0)
                    // TODO 运量单位 volumeUnit 待与后端确认，缺省按万吨展示
                    const volumeUnit = data.volumeUnit || '万吨/日'
                    this.footText = `${this.rows.length} 个区县合计 ${toRate(total).toFixed(1)} ${volumeUnit} · 运价指数以 ${data.baseYear || '-'} 年 = 100`
                })
                .catch(() => {})
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
