<template>
    <ScreenPanel title="港口整体运输能力统计" fill class="port-transport">
        <!-- 遮罩只盖内容区，面板标题保持可见 -->
        <div v-loading="loading" class="port-transport__loading" @click="$emit('drill')">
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
                <BarChart v-if="rows.length" :rows="rows" color="#22C7A5" />
                <Empty v-else auto />
            </div>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Empty from '@/components/Empty'
import BarChart from '../BillAnalysis/BarChart'
import { getPortFlows } from '@/api/screen/freight'
import { toNum, formatNumberOrDash, formatPeriodLabel, getBusinessYear, getBusinessMonth, getRegionCode, hasValue, pickData } from '../../../../utils'

// 统计卡初始占位：无数据展示 '-'。
// 货代企业 / 船代企业 / 年业务量过亿企业暂无对应接口字段，接口补充前固定展示 '-'
const EMPTY_STATS = [
    { key: 'freightAgency', label: '货代企业', value: '-', unit: '家' },
    { key: 'shipAgency', label: '船代企业', value: '-', unit: '家' },
    { key: 'volume', label: '本月港口运输量', value: '-', unit: '万吨' },
    { key: 'billion', label: '年业务量过亿企业', value: '-', unit: '家' }
]

export default {
    name: 'PortTransport',
    components: { ScreenPanel, Empty, BarChart },
    data() {
        return {
            // TODO 业务年度 / 月份预留：当前默认当前年月，待接入统一筛选后替换
            year: getBusinessYear(),
            month: getBusinessMonth(),
            regionCode: getRegionCode(),
            // 数据加载中：面板遮罩盖在骨架之上，请求结束后按数据情况展示内容或空状态
            loading: true,
            stats: EMPTY_STATS.map(item => ({ ...item })),
            rows: []
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        showEmpty() {
            this.stats = EMPTY_STATS.map(item => ({ ...item }))
            this.rows = []
        },
        fetchData() {
            this.loading = true
            getPortFlows({ year: this.year, month: this.month, regionCode: this.regionCode })
                .then(res => {
                    const data = pickData(res)
                    if (!data) {
                        // 失败 / NO_DATA：与空状态同语义
                        this.showEmpty()
                        return
                    }
                    const overview = data.overview || {}
                    this.stats = [
                        { key: 'freightAgency', label: '货代企业', value: '-', unit: '家' },
                        { key: 'shipAgency', label: '船代企业', value: '-', unit: '家' },
                        {
                            key: 'volume',
                            label: '本月港口运输量',
                            // 港口运输量 volume 的接口单位为吨，页面按万吨展示
                            value: hasValue(overview.volume)
                                ? formatNumberOrDash(Math.round(toNum(overview.volume) / 1000) / 10)
                                : '-',
                            unit: '万吨'
                        },
                        { key: 'billion', label: '年业务量过亿企业', value: '-', unit: '家' }
                    ]
                    // 运输量缺失的周期不参与柱状图绘制
                    this.rows = (data.trend || [])
                        .filter(item => hasValue(item.volume))
                        .map(item => ({
                            name: formatPeriodLabel(item.dimension),
                            // 接口单位为吨，图表与统计卡统一按万吨展示
                            value: Math.round(toNum(item.volume) / 1000) / 10
                        }))
                })
                .catch(err => {
                    console.warn('[物畅其流] 港口流量流向接口请求失败', err)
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
