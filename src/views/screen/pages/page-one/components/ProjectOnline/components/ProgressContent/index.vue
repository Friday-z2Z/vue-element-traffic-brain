<template>
    <div v-loading="loading" class="progress-content">
        <div class="progress-content__stats">
            <div v-for="stat in stats" :key="stat.key" class="progress-content__stat">
                <span class="progress-content__stat-label">{{ stat.label }}</span>
                <span class="progress-content__stat-value">{{ missText(stat.value) }}<em>{{ stat.unit }}</em></span>
            </div>
        </div>

        <ProgressBars v-if="bars" class="progress-content__bars" :items="bars" />
        <Empty v-else auto icon-hide class="progress-content__bars" />

        <div v-if="status" class="progress-content__status">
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
        <Empty v-else auto icon-hide class="progress-content__status" />
    </div>
</template>

<script>
import ProgressBars from './ProgressBars'
import Empty from '@/components/Empty'
import { missText } from '../../miss-utils'
import { getProjectsOverview } from '@/api/screen/project-online-progress-miss'
import {
    missBaseParams,
    missPickData,
    mapOverviewCounts,
    buildMissStats,
    buildMissBars,
    buildMissStatus
} from '../../progress-miss'

export default {
    name: 'ProgressContent',
    components: { ProgressBars, Empty },
    data() {
        return {
            // 数据加载中：遮罩盖在骨架之上，请求结束后按数据情况展示内容或空状态
            loading: true,
            // 接口总览数据（请求失败 / NO_DATA 时为 null：统计卡数值 '-'，柱区 / 推进条区显示空状态）
            overview: null
        }
    },
    computed: {
        // 统计卡：无数据时数值为 null（模板 missText 显示 '-'）
        stats() {
            return buildMissStats(this.overview)
        },
        // 伪 3D 类别柱：无数据时不渲染，显示空状态
        bars() {
            return this.overview ? buildMissBars(this.overview) : null
        },
        // 推进灯条：无数据时不渲染，显示空状态
        status() {
            return this.overview ? buildMissStatus(this.overview) : null
        }
    },
    created() {
        this.fetchOverview()
    },
    methods: {
        missText,
        // 重点项目推进总览查询（接口1）：统计卡 / 类别柱 / 推进灯
        fetchOverview() {
            getProjectsOverview({ ...missBaseParams(), category: 'all' })
                .then(res => {
                    const data = missPickData(res)
                    this.overview = data ? mapOverviewCounts(data) : null
                })
                .catch(err => {
                    console.warn('[项目进度监管] 重点项目推进总览接口请求失败', err)
                    this.overview = null
                })
                .finally(() => {
                    this.loading = false
                })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
