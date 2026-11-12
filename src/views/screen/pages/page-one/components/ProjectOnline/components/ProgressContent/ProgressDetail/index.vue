<template>
    <div class="progress-detail">
        <!-- 筛选：项目阶段 / 项目区域 / 年度 -->
        <div class="progress-detail__filters">
            <span class="progress-detail__label">项目阶段</span>
            <el-select v-model="stage" popper-class="screen-select-dropdown" class="progress-detail__select">
                <el-option v-for="item in stageOptions" :key="item" :label="item" :value="item" />
            </el-select>

            <span class="progress-detail__label">项目区域</span>
            <el-select v-model="region" popper-class="screen-select-dropdown" class="progress-detail__select">
                <el-option v-for="item in regionOptions" :key="item" :label="item" :value="item" />
            </el-select>

            <span class="progress-detail__label">年度</span>
            <el-select v-model="year" popper-class="screen-select-dropdown" class="progress-detail__select is-year">
                <el-option v-for="item in yearOptions" :key="item" :label="item" :value="item" />
            </el-select>
        </div>

        <!-- 项目类别进度 -->
        <div class="progress-detail__section">
            <div class="progress-detail__section-title">
                <i class="progress-detail__diamond" />
                <span>项目类别进度</span>
            </div>
            <div class="progress-detail__section-note">开工率 = 已开工 / 计划开工</div>
        </div>

        <div class="progress-detail__table progress-detail__table--category">
            <div class="progress-detail__row progress-detail__row--head">
                <span class="progress-detail__cell progress-detail__cell--name">项目类别</span>
                <span class="progress-detail__cell">总数（个）</span>
                <span class="progress-detail__cell">计划开工（个）</span>
                <span class="progress-detail__cell">已开工（个）</span>
                <span class="progress-detail__cell">开工率</span>
                <span class="progress-detail__cell">进度</span>
            </div>

            <div v-for="row in rows" :key="row.key" class="progress-detail__row">
                <span class="progress-detail__cell progress-detail__cell--name">{{ row.label }}</span>
                <span class="progress-detail__cell">{{ row.total }}</span>
                <span class="progress-detail__cell">{{ row.plan }}</span>
                <span class="progress-detail__cell">{{ row.started }}</span>
                <span class="progress-detail__cell progress-detail__rate">{{ row.rate }}%</span>
                <span class="progress-detail__cell">
                    <span class="progress-detail__bar">
                        <i class="progress-detail__bar-fill" :style="{ width: row.rate + '%' }" />
                    </span>
                </span>
            </div>

            <div class="progress-detail__row progress-detail__row--total">
                <span class="progress-detail__cell progress-detail__cell--name">合计</span>
                <span class="progress-detail__cell">{{ summary.total }}</span>
                <span class="progress-detail__cell">{{ summary.plan }}</span>
                <span class="progress-detail__cell">{{ summary.started }}</span>
                <span class="progress-detail__cell progress-detail__rate is-total">{{ summary.rate }}%</span>
                <span class="progress-detail__cell">
                    <span class="progress-detail__bar">
                        <i class="progress-detail__bar-fill is-total" :style="{ width: summary.rate + '%' }" />
                    </span>
                </span>
            </div>
        </div>

        <!-- 重点项目清单 -->
        <div class="progress-detail__section">
            <div class="progress-detail__section-title">
                <i class="progress-detail__diamond" />
                <span>重点项目清单</span>
            </div>
            <div class="progress-detail__section-note">共 {{ keyProjects.length }} 条</div>
        </div>

        <div class="progress-detail__table progress-detail__table--list">
            <div class="progress-detail__row progress-detail__row--head">
                <span class="progress-detail__cell progress-detail__cell--index">序号</span>
                <span class="progress-detail__cell progress-detail__cell--name">项目名称</span>
                <span class="progress-detail__cell">所属类别</span>
                <span class="progress-detail__cell">工作进度</span>
                <span class="progress-detail__cell">状态</span>
            </div>

            <div v-for="row in keyProjects" :key="row.id" class="progress-detail__row">
                <span class="progress-detail__cell progress-detail__cell--index">{{ row.id }}</span>
                <span class="progress-detail__cell progress-detail__cell--name progress-detail__cell--ellipsis" :title="row.name">
                    {{ row.name }}
                </span>
                <span class="progress-detail__cell">{{ row.category }}</span>
                <span class="progress-detail__cell progress-detail__cell--progress">{{ row.progress }}%</span>
                <span class="progress-detail__cell">
                    <span class="progress-detail__status" :class="'is-' + row.status">{{ statusOf(row.status) }}</span>
                </span>
            </div>
        </div>
    </div>
</template>

<script>
import {
    stageOptions,
    regionOptions,
    yearOptions,
    categoryProgress,
    keyProjects,
    statusText
} from '../progress'

export default {
    name: 'ProgressDetail',
    data() {
        return {
            stageOptions,
            regionOptions,
            yearOptions,
            keyProjects,
            statusText,
            stage: stageOptions[0],
            region: regionOptions[0],
            year: yearOptions[0]
        }
    },
    computed: {
        // 逐行开工率：已开工 / 计划开工
        rows() {
            return categoryProgress.map(item => ({
                ...item,
                rate: item.plan ? Math.round((item.started / item.plan) * 100) : 0
            }))
        },
        // 合计：总和 + 整体开工率
        summary() {
            const total = this.rows.reduce((sum, row) => sum + row.total, 0)
            const plan = this.rows.reduce((sum, row) => sum + row.plan, 0)
            const started = this.rows.reduce((sum, row) => sum + row.started, 0)
            return {
                total,
                plan,
                started,
                rate: plan ? Math.round((started / plan) * 100) : 0
            }
        }
    },
    methods: {
        statusOf(status) {
            return statusText[status] || status
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
