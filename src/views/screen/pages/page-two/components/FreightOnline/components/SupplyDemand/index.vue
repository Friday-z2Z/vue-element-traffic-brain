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

        <!-- 遮罩只盖内容区，面板标题保持可见 -->
        <div v-loading="loading" class="supply-demand__loading" @click="$emit('drill')">
            <div class="supply-demand__chart">
                <BarChart v-if="rows.length" :rows="rows" />
                <Empty v-else icon-hide auto />
            </div>

            <div class="supply-demand__foot">{{ footText }}</div>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Empty from '@/components/Empty'
import BarChart from './BarChart'
import { getSupplyDemand } from '@/api/screen/freight'
import { formatRateOrDash, toNum, getBusinessYear, hasValue, pickData } from '../../../../utils'

// 统计卡初始占位：无数据展示 '-'，接口返回后回填
const EMPTY_STATS = [
    { key: 'index', label: '运价指数', value: '-', unit: '点' },
    { key: 'empty', label: '空载率', value: '-', unit: '%' },
    { key: 'turnover', label: '单车月均周转', value: '-', unit: '次' }
]

export default {
    name: 'SupplyDemand',
    components: { ScreenPanel, Empty, BarChart },
    data() {
        return {
            // 数据加载中：面板遮罩盖在骨架之上，请求结束后按数据情况展示内容或空状态
            loading: true,
            year: getBusinessYear(),
            stats: EMPTY_STATS.map(item => ({ ...item })),
            rows: [],
            footText: '-'
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        showEmpty() {
            this.stats = EMPTY_STATS.map(item => ({ ...item }))
            this.rows = []
            this.footText = '-'
        },
        fetchData() {
            this.loading = true
            getSupplyDemand({ year: this.year })
                .then(res => {
                    const data = pickData(res)
                    if (!data) {
                        // 失败 / NO_DATA：与空状态同语义
                        this.showEmpty()
                        return
                    }
                    this.stats = [
                        { key: 'index', label: '运价指数', value: formatRateOrDash(data.priceIndex), unit: '点' },
                        { key: 'empty', label: '空载率', value: formatRateOrDash(data.emptyRate), unit: '%' },
                        { key: 'turnover', label: '单车月均周转', value: formatRateOrDash(data.monthlyTurnovers), unit: '次' }
                    ]
                    // 日均货运量缺失的区县不参与柱状图绘制
                    this.rows = (data.districts || [])
                        .filter(item => hasValue(item.dailyVolume))
                        .map(item => ({
                            name: hasValue(item.name) ? item.name : '-',
                            value: toNum(item.dailyVolume)
                        }))
                    const allVolumesPresent = (data.districts || []).every(item => hasValue(item.dailyVolume) && Number.isFinite(Number(item.dailyVolume)))
                    const total = allVolumesPresent ? this.rows.reduce((sum, item) => sum + item.value, 0).toFixed(1) : '-'
                    const volumeUnit = hasValue(data.volumeUnit) ? data.volumeUnit : '-'
                    this.footText = this.rows.length
                        ? `${this.rows.length} 个区县合计 ${total} ${volumeUnit} · 运价指数以 ${data.baseYear || '-'} 年 = 100`
                        : '-'
                })
                .catch(err => {
                    console.warn('[物畅其流] 供需运行接口请求失败', err)
                    this.showEmpty()
                })
                .finally(() => {
                    this.loading = false
                })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
