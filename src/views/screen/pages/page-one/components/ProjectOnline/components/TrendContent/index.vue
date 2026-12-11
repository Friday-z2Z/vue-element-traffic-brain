<template>
    <div class="trend-content">
        <div v-if="mainStatus === 'error'" class="trend-content__error">加载失败</div>
        <template v-else-if="mainStatus === 'api'">
            <div class="trend-content__toolbar">
                <ScreenSegmenter v-model="activeTab" :options="tabs" class="trend-content__segmenter" />
                <span class="trend-content__note">柱：累计项目数（个） · 线：累计完成率（%）</span>
            </div>
            <div class="trend-content__legend">
                <span v-for="item in currentLegend" :key="item.label" class="trend-content__legend-item">
                    <i :class="['trend-content__legend-icon', `is-${item.shape}`]" :style="{ backgroundColor: item.color }" />
                    {{ item.label }}
                </span>
            </div>
            <TrendChart :data="currentData" @chart-click="openDetail" />
        </template>

        <ScreenDialog :visible.sync="dialogVisible" :width="900" title="开工完工趋势" :subtitle="detailSubtitle">
            <div v-if="detailStatus === 'error'" class="trend-content__error">加载失败</div>
            <TrendDetail
                v-else-if="detailStatus === 'api'"
                :type="detailType"
                :region="detailRegion"
                :year="detailYear"
                :trend="detailData"
                :region-options="regionOptions"
                :year-options="yearOptions"
                @update:type="detailType = $event"
                @update:region="detailRegion = $event"
                @update:year="detailYear = $event"
            />

            <template v-if="detailStatus === 'api'" #footer>
                <span>数据口径：本年度开工/完工计划完成情况</span>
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
import { tabs, monthlySummary, adaptTrend } from './trend'
import { getCurrentYear } from '@/views/screen/utils/date'
import { getProjectTrends } from '@/api/projectOnline'
import { filterState } from '../../filterStore'
import { toRegionName } from '../../region-adapter'
import { fullRegionNames } from '../../optionStore'

const YEAR = getCurrentYear()
const emptyTrends = () => ({ start: null, done: null })

export default {
    name: 'TrendContent',
    components: { ScreenSegmenter, TrendChart, TrendDetail, ScreenDialog },
    data() {
        return {
            tabs,
            activeTab: 'start',
            mainTrends: emptyTrends(),
            detailTrends: emptyTrends(),
            mainStatus: 'loading',
            detailStatus: 'loading',
            dialogVisible: false,
            detailType: 'start',
            detailRegion: '全市',
            detailYear: YEAR,
            yearOptions: [YEAR, String(Number(YEAR) - 1), String(Number(YEAR) - 2)],
            mainRequestId: 0,
            detailRequestId: 0
        }
    },
    computed: {
        regionOptions() {
            return ['全市'].concat(fullRegionNames())
        },
        currentData() {
            return this.mainTrends[this.activeTab]
        },
        detailData() {
            return this.detailTrends[this.detailType]
        },
        currentLegend() {
            const word = this.activeTab === 'done' ? '完工' : '开工'
            return [
                { label: `累计${word}计划`, shape: 'square', color: '#24B5FD' },
                { label: `累计已${word}`, shape: 'square', color: '#2D93FA' },
                { label: '累计完成率', shape: 'dot', color: '#f5a623' }
            ]
        },
        detailSubtitle() {
            if (this.detailStatus !== 'api') return ''
            const word = this.detailType === 'done' ? '完工' : '开工'
            const { rate } = monthlySummary(this.detailType, this.detailData)
            return `${this.detailYear}年 · ${this.detailRegion} · 年度${word}完成率${rate === null ? '-' : rate + '%'}`
        },
        globalYear() {
            return filterState.year
        },
        globalRegion() {
            return filterState.region
        }
    },
    watch: {
        globalYear() {
            this.loadMainTrends()
        },
        globalRegion() {
            this.loadMainTrends()
        },
        detailType() {
            if (this.dialogVisible) this.loadDetailTrend()
        },
        detailRegion() {
            if (this.dialogVisible) this.loadDetailTrend()
        },
        detailYear() {
            if (this.dialogVisible) this.loadDetailTrend()
        }
    },
    created() {
        this.loadMainTrends()
    },
    methods: {
        async fetchTrend(type, params) {
            const response = await getProjectTrends({
                year: Number(params.year),
                eventType: type === 'done' ? 'finish' : 'start',
                category: 'all',
                regionName: toRegionName(params.region)
            })
            return adaptTrend(response, type)
        },
        async loadMainTrends() {
            const requestId = ++this.mainRequestId
            this.mainStatus = 'loading'
            this.mainTrends = emptyTrends()
            const params = { year: this.globalYear, region: this.globalRegion }
            const results = await Promise.all(['start', 'done'].map(type =>
                this.fetchTrend(type, params).then(data => ({ type, data })).catch(() => null)
            ))
            if (requestId !== this.mainRequestId) return
            if (results.some(result => !result)) {
                this.mainStatus = 'error'
                return
            }
            results.forEach(result => {
                this.$set(this.mainTrends, result.type, result.data)
            })
            this.mainStatus = 'api'
        },
        async loadDetailTrend() {
            const type = this.detailType
            const requestId = ++this.detailRequestId
            this.detailStatus = 'loading'
            this.$set(this.detailTrends, type, null)
            try {
                const data = await this.fetchTrend(type, {
                    year: this.detailYear,
                    region: this.detailRegion
                })
                if (requestId !== this.detailRequestId) return
                this.$set(this.detailTrends, type, data)
                this.detailStatus = 'api'
            } catch (error) {
                if (requestId === this.detailRequestId) this.detailStatus = 'error'
            }
        },
        openDetail() {
            this.detailType = this.activeTab
            this.dialogVisible = true
            this.loadDetailTrend()
        },
        handleViewAll() {
            this.dialogVisible = false
            this.$emit('view-all', {
                year: this.detailYear,
                region: this.detailRegion,
                eventType: this.detailType === 'done' ? 'finish' : 'start'
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
