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
import { monthlyRows, billRows } from './data'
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
            ]
        }
    },
    computed: {
        isBill() {
            return this.activeView === 'bill'
        },
        currentRows() {
            return this.isBill ? billRows : monthlyRows
        },
        chartTitle() {
            return this.isBill ? '电子提箱单申报完成率分析' : '提箱单申报完成率分析'
        },
        stats() {
            return this.isBill
                ? [
                    { key: 'declared', label: '电子提箱单申报数', value: '32,860', unit: '单' },
                    { key: 'rate', label: '申报完成率', value: '96.8', unit: '%' }
                ]
                : [
                    { key: 'trips', label: '今日集卡进出港趟次', value: '38,520', unit: '趟次' },
                    { key: 'turnover', label: '单车进出港周转次数', value: '4.2', unit: '次/月' }
                ]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
