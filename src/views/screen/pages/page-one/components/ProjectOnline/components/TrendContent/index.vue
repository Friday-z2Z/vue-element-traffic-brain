<template>
    <div class="trend-content">
        <div class="trend-content__toolbar">
            <ScreenSegmenter v-model="activeTab" :options="tabs" class="trend-content__segmenter" />
            <span class="trend-content__note">柱：累计项目数（个） · 线：累计完成率（%）</span>
        </div>
        <div class="trend-content__legend">
            <span v-for="item in legend" :key="item.label" class="trend-content__legend-item">
                <i
                    :class="['trend-content__legend-icon', `is-${item.shape}`]"
                    :style="{ backgroundColor: item.color }"
                />
                {{ item.label }}
            </span>
        </div>
        <TrendChart :data="currentData" @chart-click="openDetail" />

        <ScreenDialog
            :visible.sync="dialogVisible"
            :width="900"
            title="开工完工趋势"
            :subtitle="detailSubtitle"
        >
            <TrendDetail
                :type="detailType"
                :region="detailRegion"
                :year="detailYear"
                :region-options="regionOptions"
                :year-options="yearOptions"
                @update:type="detailType = $event"
                @update:region="detailRegion = $event"
                @update:year="detailYear = $event"
            />

            <template #footer>
                <span>数据口径:本年度开工/完工计划完成情况</span>
                <div class="trend-content__footer-actions">
                    <button type="button" class="trend-content__btn" @click="dialogVisible = false">取消</button>
                    <button type="button" class="trend-content__btn is-primary" @click="handleViewAll">查看全部项目</button>
                </div>
            </template>
        </ScreenDialog>
    </div>
</template>

<script>
import { ScreenSegmenter, ScreenDialog } from '@/views/screen/components'
import TrendChart from './TrendChart'
import TrendDetail from './TrendDetail'
import { tabs, legend, chartData, monthlySummary } from './trend'
import { getCurrentYear } from '@/views/screen/utils/date'

const YEAR = getCurrentYear()

export default {
    name: 'TrendContent',
    components: { ScreenSegmenter, TrendChart, TrendDetail, ScreenDialog },
    data() {
        return {
            tabs,
            legend,
            activeTab: 'start',
            dialogVisible: false,
            // 弹窗内的筛选状态（标题副文案随之联动）
            detailType: 'start',
            detailRegion: '全市',
            detailYear: YEAR,
            regionOptions: ['全市', '北仑', '宁海', '余姚', '慈溪', '海曙', '镇海', '奉化', '象山', '鄞州', '前湾'],
            yearOptions: [YEAR, String(Number(YEAR) - 1), String(Number(YEAR) - 2)]
        }
    },
    computed: {
        currentData() {
            return chartData[this.activeTab] || chartData.start
        },
        detailSubtitle() {
            const word = this.detailType === 'done' ? '完工' : '开工'
            const { rate } = monthlySummary(this.detailType)
            return `${this.detailYear}年 · ${this.detailRegion} · 年度${word}完成率${rate}%`
        }
    },
    methods: {
        // 点击趋势图打开月度明细弹窗，默认对齐面板当前趋势类型
        openDetail() {
            this.detailType = this.activeTab
            this.dialogVisible = true
        },
        handleViewAll() {
            this.dialogVisible = false
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
