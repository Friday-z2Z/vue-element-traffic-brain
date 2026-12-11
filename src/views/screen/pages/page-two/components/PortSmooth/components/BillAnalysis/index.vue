<template>
    <ScreenPanel title="提箱单情况分析" fill class="bill-analysis">
        <template #extra>
            <ScreenSegmenter
                v-model="activeView"
                :options="viewOptions"
                variant="flat"
                :block="false"
                track-bg="#fff"
                track-border="1px solid #BCDAFF"
                track-radius="4px"
                track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
            />
        </template>

        <!-- 遮罩只盖内容区，面板标题与视图切换保持可见 -->
        <div v-loading="loading" class="bill-analysis__loading" @click="$emit('drill', 'bills', activeView === 'flow' ? 'flows' : 'bills')">
            <div class="bill-analysis__stats">
                <div v-for="item in stats" :key="item.key" class="bill-analysis__stat">
                    <span class="bill-analysis__stat-icon">
                        <img :src="truckIcon" alt="">
                    </span>
                    <div class="bill-analysis__stat-info">
                        <span class="bill-analysis__stat-label">{{ item.label }}</span>
                        <div class="bill-analysis__stat-value">
                            {{ item.value }}<em>{{ item.unit }}</em>
                        </div>
                    </div>
                </div>
            </div>

            <div class="bill-analysis__chart-title">
                <span>{{ chartTitle }}</span>
            </div>

            <div class="bill-analysis__chart">
                <BarChart v-if="currentRows.length" :rows="currentRows" />
                <Empty v-else icon-hide auto />
            </div>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenSegmenter } from '@/views/screen/components'
import Empty from '@/components/Empty'
import BarChart from './BarChart'
import { getBillsOverview, getPortFlows, getPortRecords } from '@/api/screen/freight'
import { toNum, formatNumberOrDash, formatPeriodLabel, getBusinessYear, getBusinessMonth, getRegionCode, hasValue, pickData } from '../../../../utils'
import truckIcon from '@/assets/page-two/icon-truck.png'
import { getCurrentDate } from '@/views/screen/utils/date'

// 统计卡初始占位：无数据展示 '-'，接口返回后回填
const BILL_EMPTY_STATS = [
    { key: 'declared', label: '电子提箱单申报数', value: '-', unit: '单' },
    { key: 'rate', label: '申报完成率', value: '-', unit: '%' }
]
const FLOW_EMPTY_STATS = [
    { key: 'trips', label: '今日集卡进出港趟次', value: '-', unit: '趟次' },
    { key: 'turnover', label: '单车进出港周转次数', value: '-', unit: '次/月' }
]

const buildEmptyView = (stats) => ({ stats: stats.map(item => ({ ...item })), rows: [] })

export default {
    name: 'BillAnalysis',
    components: { ScreenPanel, ScreenSegmenter, Empty, BarChart },
    data() {
        return {
            truckIcon,
            activeView: 'bill',
            viewOptions: [
                { label: '电子提箱单', value: 'bill' },
                { label: '流量流向', value: 'flow' }
            ],
            // TODO 业务年度 / 月份预留：当前默认当前年月，待接入统一筛选后替换
            year: getBusinessYear(),
            month: getBusinessMonth(),
            regionCode: getRegionCode(),
            // 数据加载中：提箱单/流量流向两个请求都结束后统一关闭
            loading: true,
            // 两个视图的接口数据缓存：{ stats, rows }；初始为空状态占位
            viewData: {
                bill: buildEmptyView(BILL_EMPTY_STATS),
                flow: buildEmptyView(FLOW_EMPTY_STATS)
            }
        }
    },
    computed: {
        isBill() {
            return this.activeView === 'bill'
        },
        currentView() {
            return this.viewData[this.activeView] || { stats: [], rows: [] }
        },
        currentRows() {
            return this.currentView.rows
        },
        chartTitle() {
            return this.isBill ? '电子提箱单申报完成率分析' : '提箱单申报完成率分析'
        },
        stats() {
            return this.currentView.stats
        }
    },
    created() {
        // 电子提箱单 / 流量流向都结束后统一关闭 loading
        Promise.all([this.fetchBill(), this.fetchFlow()]).finally(() => {
            this.loading = false
        })
    },
    methods: {
        // (4).md 不再声明 trend 项包含与 overview 同名的指标，按实际返回取已完成申报单数作柱值，
        // 缺失周期不绘制；柱值取不到时图表展示空状态
        fetchBill() {
            return getBillsOverview({ year: this.year, month: this.month, regionCode: this.regionCode })
                .then(res => {
                    const data = pickData(res)
                    if (!data) {
                        // 失败 / NO_DATA：与空状态同语义
                        this.viewData.bill = buildEmptyView(BILL_EMPTY_STATS)
                        return
                    }
                    const overview = data.overview || {}
                    this.viewData.bill = {
                        stats: [
                            { key: 'declared', label: '电子提箱单申报数', value: formatNumberOrDash(overview.declaredCount), unit: '单' },
                            { key: 'rate', label: '申报完成率', value: hasValue(overview.declarationCompletionRate) ? toNum(overview.declarationCompletionRate).toFixed(1) : '-', unit: '%' }
                        ],
                        // 申报单数缺失的周期不参与柱状图绘制
                        rows: (data.trend || [])
                            .filter(item => hasValue(item.completedDeclarations))
                            .map(item => ({
                                name: formatPeriodLabel(item.dimension),
                                value: toNum(item.completedDeclarations)
                            }))
                    }
                })
                .catch(err => {
                    console.warn('[物畅其流] 电子提箱单总览接口请求失败', err)
                    this.viewData.bill = buildEmptyView(BILL_EMPTY_STATS)
                })
        },
        async fetchFlow() {
            try {
                const params = { year: this.year, month: this.month }
                if (this.regionCode) params.regionCode = this.regionCode
                const results = await Promise.allSettled([
                    getPortFlows(params),
                    getPortRecords('/v1/freight/port/gate-statistics', params),
                    getPortRecords('/v1/freight/port/efficiency-statistics', params)
                ])
                const data = results[0].status === 'fulfilled' ? pickData(results[0].value) : null
                const gates = results[1].status === 'fulfilled' ? results[1].value.records.filter(item => item.recordDate === getCurrentDate()) : []
                const efficiency = results[2].status === 'fulfilled' ? results[2].value.records : []
                const latestDate = efficiency.map(item => item.recordDate).filter(Boolean).sort().slice(-1)[0]
                const latest = efficiency.filter(item => item.recordDate === latestDate)
                const avg = latest.length === 1 ? latest[0].avgTrips : null
                this.viewData.flow = {
                    stats: [
                        { key: 'trips', label: '今日集卡进出港趟次', value: gates.length ? formatNumberOrDash(gates.reduce((sum, item) => sum + Number(item.inboundTrips) + Number(item.outboundTrips), 0)) : '-', unit: '趟次' },
                        { key: 'turnover', label: '单车进出港周转次数', value: avg == null ? '-' : avg, unit: '次/月' }
                    ],
                    rows: ((data && data.trend) || []).filter(item => hasValue(item.trips)).map(item => ({ name: formatPeriodLabel(item.dimension), value: toNum(item.trips) }))
                }
            } catch (err) {
                console.warn('[甬港畅通] 港口流量流向接口请求失败', err)
                this.viewData.flow = buildEmptyView(FLOW_EMPTY_STATS)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
