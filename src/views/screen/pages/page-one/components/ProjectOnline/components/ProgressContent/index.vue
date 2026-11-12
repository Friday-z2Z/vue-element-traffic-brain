<template>
    <div class="progress-content">
        <div class="progress-content__stats">
            <div v-for="stat in stats" :key="stat.key" class="progress-content__stat">
                <span class="progress-content__stat-label">{{ stat.label }}</span>
                <span class="progress-content__stat-value">{{ stat.value }}<em>{{ stat.unit }}</em></span>
            </div>
        </div>

        <ProgressBars class="progress-content__bars" :items="bars" @click.native="openDetail" />

        <div class="progress-content__status">
            <div class="progress-content__status-bar">
                <div
                    v-for="item in status"
                    :key="item.key"
                    :class="['progress-content__status-fill', `is-${item.type}`]"
                    :style="{ flex: `${item.value} 1 0` }"
                >
                    {{ item.label }} {{ item.value }}
                </div>
            </div>
        </div>

        <ScreenDialog
            :visible.sync="dialogVisible"
            :width="900"
            title="项目进度"
            subtitle="全市 · 共 39 个项目"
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
    </div>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import ProgressBars from './ProgressBars'
import ProgressDetail from './ProgressDetail'
import { stats, bars, status } from './progress'

export default {
    name: 'ProgressContent',
    components: { ProgressBars, ProgressDetail, ScreenDialog },
    data() {
        return {
            stats,
            bars,
            status,
            dialogVisible: false
        }
    },
    methods: {
        // 点击柱状图打开项目进度明细弹窗
        openDetail() {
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
