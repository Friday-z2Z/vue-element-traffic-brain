<template>
    <div class="region-content">
        <OverviewSegmenter @change="handleCategory" />

        <div class="region-content__body">
            <div
                class="region-content__chart-wrap"
                :class="{ 'is-bar': viewType === 'bar' }"
                @click="openDetail"
            >
                <RegionChart :type="viewType" :data="regions" @chart-click="openDetail" />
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
            subtitle="2026年·重点项目39个(续建27/促开工9/促开工转在建3)"
        >
            <RegionDetail @metric="handleDetailMetric" />
            <template #footer>
                <span>分布条按本表最大值（{{ detailMax }} 个）归一</span>
                <span>全部 = 续建 + 促开工 + 促开工转在建，逐区县相加</span>
            </template>
        </ScreenDialog>
    </div>
</template>

<script>
import OverviewSegmenter from '../OverviewSegmenter'
import RegionChart from './RegionChart'
import RegionDetail from './RegionDetail'
import { ScreenDialog } from '@/views/screen/components'
import { regions as baseRegions, categoryTotals, totalOf, percentOf, scaleRegions } from './region'

export default {
    name: 'RegionContent',
    components: { OverviewSegmenter, RegionChart, RegionDetail, ScreenDialog },
    data() {
        return {
            category: 'all',
            viewType: 'pie',
            dialogVisible: false,
            // 明细表“分布条归一”的最大值，随弹窗内所选分类更新
            detailMax: 8
        }
    },
    computed: {
        // 四个分类对应不同项目总数，各区域按原比例缩放
        regions() {
            return scaleRegions(baseRegions, categoryTotals[this.category] || totalOf(baseRegions))
        },
        total() {
            return totalOf(this.regions)
        }
    },
    created() {
        // 标题栏的饼视图/柱状图切换在另一个组件里，通过全局事件总线同步
        this.$EventBus.$on('region:view', this.handleView)
    },
    beforeDestroy() {
        this.$EventBus.$off('region:view', this.handleView)
    },
    methods: {
        percentOf,
        // 点击饼图 / 柱状图打开明细弹窗
        openDetail() {
            this.dialogVisible = true
        },
        handleDetailMetric(payload) {
            if (payload && typeof payload.max === 'number') {
                this.detailMax = payload.max
            }
        },
        handleCategory(payload) {
            if (payload && payload.value) {
                this.category = payload.value
            }
        },
        handleView(type) {
            this.viewType = type
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
