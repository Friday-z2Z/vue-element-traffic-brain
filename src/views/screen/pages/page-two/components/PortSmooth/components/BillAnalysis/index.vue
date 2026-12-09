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
            <BarChart :rows="currentRows" />
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenSegmenter } from '@/views/screen/components'
import BarChart from './BarChart'
import { getBillsOverview, getPortFlows } from '@/api/screen/freight'
import { toNum, toRate, formatNumber, formatPeriodLabel, getBusinessYear, getBusinessMonth, getRegionCode } from '../../../../utils'
import truckIcon from '@/assets/page-two/icon-truck.png'

export default {
    name: 'BillAnalysis',
    components: { ScreenPanel, ScreenSegmenter, BarChart },
    data() {
        return {
            truckIcon,
            activeView: 'flow',
            viewOptions: [
                { label: '电子提箱单', value: 'bill' },
                { label: '流量流向', value: 'flow' }
            ],
            // TODO 业务年度 / 月份预留：当前默认当前年月，待接入统一筛选后替换
            year: getBusinessYear(),
            month: getBusinessMonth(),
            regionCode: getRegionCode(),
            // 两个视图的接口数据缓存：{ stats, rows }
            viewData: {
                bill: { stats: [], rows: [] },
                flow: { stats: [], rows: [] }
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
        this.fetchBill()
        this.fetchFlow()
    },
    methods: {
        // trend 各项还包含与 overview 同名的指标，这里取已完成申报单数作柱值
        fetchBill() {
            getBillsOverview({ year: this.year, month: this.month, regionCode: this.regionCode })
                .then(res => {
                    const data = res.data || {}
                    const overview = data.overview || {}
                    this.viewData.bill = {
                        stats: [
                            { key: 'declared', label: '电子提箱单申报数', value: formatNumber(overview.declaredCount), unit: '单' },
                            { key: 'rate', label: '申报完成率', value: String(toRate(overview.declarationCompletionRate)), unit: '%' }
                        ],
                        rows: (data.trend || []).map(item => ({
                            name: formatPeriodLabel(item.dimension),
                            value: toNum(item.completedDeclarations)
                        }))
                    }
                })
                .catch(() => {})
        },
        fetchFlow() {
            getPortFlows({ year: this.year, month: this.month, regionCode: this.regionCode })
                .then(res => {
                    const data = res.data || {}
                    const overview = data.overview || {}
                    this.viewData.flow = {
                        stats: [
                            { key: 'trips', label: '今日集卡进出港趟次', value: formatNumber(overview.trips), unit: '趟次' },
                            { key: 'turnover', label: '单车进出港周转次数', value: String(toRate(overview.turnover)), unit: '次/月' }
                        ],
                        rows: (data.trend || []).map(item => ({
                            name: formatPeriodLabel(item.dimension),
                            value: toNum(item.trips)
                        }))
                    }
                })
                .catch(() => {})
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
