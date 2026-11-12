<template>
    <div class="region-content">
        <OverviewSegmenter @change="handleCategory" />

        <div class="region-content__body">
            <div class="region-content__chart-wrap" :class="{ 'is-bar': viewType === 'bar' }">
                <RegionChart :type="viewType" :data="regions" />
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
    </div>
</template>

<script>
import OverviewSegmenter from '../OverviewSegmenter'
import RegionChart from './RegionChart'
import { regions as baseRegions, categoryTotals, totalOf, percentOf, scaleRegions } from './region'

export default {
    name: 'RegionContent',
    components: { OverviewSegmenter, RegionChart },
    data() {
        return {
            category: 'all',
            viewType: 'pie'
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
