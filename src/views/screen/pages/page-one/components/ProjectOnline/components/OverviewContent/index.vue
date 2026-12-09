<template>
    <div class="overview-content">
        <div v-if="loadFailed" class="overview-content__error">加载失败</div>
        <template v-else-if="dataReady">
            <OverviewSegmenter v-model="category" :options="segmenterOptions" />
            <div class="overview-content__board">
                <ProgressGroup v-for="group in groups" :key="group.key" :group="group" @title-click="openDetail" />
            </div>

            <!-- 项目进度弹窗：点击总览中的“项目进度”醒目卡片打开（原项目进度监管柱状图入口已移除） -->
            <ScreenDialog
                :visible.sync="dialogVisible"
                :width="900"
                title="项目进度"
                :subtitle="`全市 · 共 ${categoryTotals.all} 个项目`"
            >
                <ProgressDetail />

                <template #footer>
                    <span>数据口径：本年度计划完成情况</span>
                    <div class="progress-content__footer-actions">
                        <button type="button" class="progress-content__btn" @click="dialogVisible = false">关闭</button>
                        <button type="button" class="progress-content__btn is-primary" @click="handleViewAll">查看全部项目</button>
                    </div>
                </template>
            </ScreenDialog>

            <!-- 投资进度弹窗：点击总览中的“投资进度”醒目卡片打开 -->
            <InvestDetail :visible.sync="investVisible" @view-supervise="$emit('view-supervise')" />
        </template>
    </div>
</template>

<script>
import OverviewSegmenter from '../OverviewSegmenter'
import ProgressGroup from './ProgressGroup'
import ProgressDetail from '../ProgressContent/ProgressDetail'
import InvestDetail from './InvestDetail'
import { ScreenDialog } from '@/views/screen/components'
import { buildProgressGroups } from './progress'
import { getRegionFiltered, filterBy, filterState } from '../../filterStore'
import { aggregate, categoryOptions } from '../../selectors'

export default {
    name: 'OverviewContent',
    components: { OverviewSegmenter, ProgressGroup, ProgressDetail, InvestDetail, ScreenDialog },
    data() {
        return {
            // 本面板自己的类别筛选（与其他面板互不影响）
            category: 'all',
            // 项目进度弹窗显隐
            dialogVisible: false,
            // 投资进度弹窗显隐
            investVisible: false
        }
    },
    computed: {
        dataReady() {
            return filterState.dataStatus === 'api'
        },
        loadFailed() {
            return filterState.dataStatus === 'error'
        },
        // 胶囊上的数字：始终反映各分类真实分布（受所在地影响，但不被本面板类别收窄）
        regionAgg() {
            return aggregate(getRegionFiltered())
        },
        segmenterOptions() {
            return categoryOptions(this.regionAgg.categoryTotals)
        },
        // 本面板类别 + 全局所在地聚合一次，下游复用，避免重复遍历大数组
        agg() {
            return aggregate(filterBy(this.category))
        },
        // 两列总览卡片：只随【本面板】类别（及全局所在地）聚合
        groups() {
            return buildProgressGroups(this.agg.overview, filterState.year, this.recordMonth)
        },
        recordMonth() {
            const record = filterBy(this.category).map(item => item.recordDate).filter(Boolean).sort().pop()
            const matched = record && String(record).match(/^\d{4}-(\d{2})/)
            return matched ? Number(matched[1]) : null
        },
        // 弹窗副标题用的项目总数
        categoryTotals() {
            return this.agg.categoryTotals
        }
    },
    methods: {
        // 点击总览卡片：项目进度 → 项目进度弹窗；投资进度 → 投资进度弹窗
        openDetail(key) {
            if (key === 'project') this.dialogVisible = true
            if (key === 'invest') this.investVisible = true
        },
        handleViewAll() {
            this.dialogVisible = false
            this.$emit('view-all', {
                year: filterState.year,
                region: filterState.region,
                category: this.category
            })
        }
    }
}
</script>

<style lang="scss" scoped>
.overview-content {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;

    &__board {
        flex: 1 1 auto;
        display: flex;
        gap: 10px;
    }

    &__error {
        min-height: 92px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #6b86ad;
        font-size: 14px;
    }
}

// 弹窗底栏右侧操作按钮（与项目进度监管弹窗保持一致）
.progress-content__footer-actions {
    display: flex;
    align-items: center;
    gap: 10px;
}

.progress-content__btn {
    height: 30px;
    padding: 0 18px;
    border: 1px solid #dbe6f6;
    border-radius: 6px;
    background: #fff;
    color: #5b7290;
    font-size: 12px;
    font-weight: 500;
    line-height: 1;
    cursor: pointer;
    transition: color 0.15s ease, border-color 0.15s ease, filter 0.15s ease;

    &:hover {
        color: #2b7cf3;
        border-color: #8cc5ff;
    }

    &.is-primary {
        color: #fff;
        border-color: transparent;
        background: linear-gradient(180deg, #5596ff 0%, #3d7df6 100%);
        box-shadow: 0 4px 10px -4px rgba(61, 125, 246, 0.7);

        &:hover {
            color: #fff;
            filter: brightness(1.06);
        }
    }
}
</style>
