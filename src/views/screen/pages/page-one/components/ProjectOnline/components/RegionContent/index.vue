<template>
    <div class="region-content">
        <div v-if="loadFailed" class="region-content__error">加载失败</div>
        <template v-else-if="dataReady">
            <OverviewSegmenter v-model="category" :options="segmenterOptions" />

            <div class="region-content__body">
                <div
                    class="region-content__chart-wrap"
                    :class="{ 'is-bar': viewType === 'bar' }"
                    @click="openDetail"
                >
                    <RegionChart
                        :type="viewType"
                        :data="viewType === 'pie' ? chartRegions : regions"
                        @chart-click="openDetail"
                    />
                    <div v-if="viewType === 'pie'" class="region-content__center">
                        <strong>{{ total }}</strong>
                        <span>个项目</span>
                    </div>
                </div>

                <ul v-if="viewType === 'pie'" class="region-content__legend">
                    <li v-for="item in regions" :key="item.name" class="region-content__legend-item">
                        <i class="region-content__dot" :style="{ backgroundColor: item.color }" />
                        <span class="region-content__name">{{ item.name }}</span>
                        <span class="region-content__value">{{ item.value }}</span>
                        <span class="region-content__percent">{{ percentOf(item.value, total) }}%</span>
                    </li>
                </ul>
            </div>

            <p class="region-content__note">项目数（个） · 占比（%）</p>

            <ScreenDialog
                :visible.sync="dialogVisible"
                :width="900"
                title="区域占比 · 分区县分类统计"
                :subtitle="subtitle"
            >
                <RegionDetail @metric="handleDetailMetric" />
                <template #footer>
                    <span>分布条按本表最大值（{{ detailMax }} 个）归一</span>
                    <span>全部 = 续建 + 促开工 + 促开工转在建，逐区县相加</span>
                </template>
            </ScreenDialog>
        </template>
    </div>
</template>

<script>
import OverviewSegmenter from '../OverviewSegmenter'
import RegionChart from './RegionChart'
import RegionDetail from './RegionDetail'
import { ScreenDialog } from '@/views/screen/components'
import { percentOf, REGION_COLORS } from './region'
import { filterState, getRegionFiltered, getCategoryFiltered } from '../../filterStore'
import { aggregate, categoryOptions, REGION_ORDER } from '../../selectors'
import { optionStore } from '../../optionStore'

export default {
    name: 'RegionContent',
    components: { OverviewSegmenter, RegionChart, RegionDetail, ScreenDialog },
    data() {
        return {
            // 本面板自己的类别筛选（与其他面板互不影响）
            category: 'all',
            dialogVisible: false,
            // 明细表“分布条归一”的最大值，随弹窗内所选分类更新
            detailMax: 0
        }
    },
    computed: {
        dataReady() {
            return filterState.dataStatus === 'api'
        },
        loadFailed() {
            return filterState.dataStatus === 'error'
        },
        // 图表类型（饼图/柱状图）来自区域占比面板共享状态
        viewType: {
            get() {
                return filterState.viewType
            },
            set(val) {
                filterState.viewType = val
            }
        },
        // 所在地口径聚合一次，胶囊计数与弹窗副标题复用
        regionAgg() {
            return aggregate(getRegionFiltered())
        },
        // 胶囊计数：始终反映各分类真实分布（受所在地影响，但不被本面板类别收窄）
        segmenterOptions() {
            return categoryOptions(this.regionAgg.categoryTotals)
        },
        // 区域分布：按所选类别展示各区县占比；不受“所在地”筛选收窄（区域占比本身即分区县）
        categoryAgg() {
            return aggregate(getCategoryFiltered(this.category))
        },
        regions() {
            return this.categoryAgg.regionData[this.category] || []
        },
        // 饼图专用：补齐所有区县（含 0 值），保持扇形数量与 id 稳定，
        // 避免切到促开工 / 促开工转在建这类区县较少的分类时重建 3D 场景闪屏。
        chartRegions() {
            const map = new Map(this.regions.map(item => [item.name, item]))
            const order = [...new Set(optionStore.regionOptions.map(item => item.value).concat(REGION_ORDER))]
                .filter(name => name !== '其他')
            return order.map((name, index) => map.get(name) || {
                name,
                value: 0,
                color: REGION_COLORS[name] || ['#4b8bf5', '#22c7a5', '#f4a24a', '#7159e8'][index % 4]
            })
        },
        total() {
            return this.regions.reduce((s, item) => s + item.value, 0)
        },
        // 弹窗副标题：所在地口径下的分类计数（不受本面板类别选择影响）
        subtitle() {
            const t = this.regionAgg.categoryTotals
            return `${filterState.year}年·重点项目${t.all}个(续建${t.continued}/促开工${t.starting}/促开工转在建${t.toBuilding})`
        }
    },
    methods: {
        percentOf,
        openDetail() {
            this.dialogVisible = true
        },
        handleDetailMetric(payload) {
            if (payload && typeof payload.max === 'number') {
                this.detailMax = payload.max
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
