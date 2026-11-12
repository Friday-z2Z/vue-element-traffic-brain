<template>
    <div class="progress-detail">
        <!-- 筛选：项目阶段 / 项目区域 / 年度（与页头筛选联动） -->
        <div class="progress-detail__filters">
            <span class="progress-detail__label">项目阶段</span>
            <el-select v-model="stageModel" popper-class="screen-select-dropdown" class="progress-detail__select">
                <el-option v-for="item in stageOptionsMapped" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>

            <span class="progress-detail__label">项目区域</span>
            <el-select v-model="regionModel" popper-class="screen-select-dropdown" class="progress-detail__select">
                <el-option v-for="item in regionOptionsMapped" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>

            <span class="progress-detail__label">年度</span>
            <el-select v-model="yearModel" popper-class="screen-select-dropdown" class="progress-detail__select is-year">
                <el-option v-for="item in yearOptionsMapped" :key="item.value" :label="item.label" :value="item.value" />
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

            <div class="progress-detail__list-body">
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
    </div>
</template>

<script>
import {
    stageOptions,
    regionOptions,
    yearOptions,
    buildCategoryProgress,
    buildKeyProjects,
    statusText
} from '../progress'
import { filterBy } from '../../../filterStore'

const STAGE_MAP = { all: '全部阶段', continued: '续建', starting: '促开工', toBuilding: '促开工转在建' }
const STAGE_INV = { '全部阶段': 'all', '续建': 'continued', '促开工': 'starting', '促开工转在建': 'toBuilding' }

export default {
    name: 'ProgressDetail',
    data() {
        return {
            stageOptions,
            regionOptions,
            yearOptions,
            statusText,
            // 本弹窗自身的筛选（与页头全局筛选互不干扰）
            category: 'all',
            region: 'all',
            year: '2026'
        }
    },
    computed: {
        // —— 三个下拉框仅控制本弹窗内数据 ——
        stageModel: {
            get() {
                return STAGE_MAP[this.category] || '全部阶段'
            },
            set(val) {
                this.category = STAGE_INV[val] || 'all'
            }
        },
        regionModel: {
            get() {
                return this.region
            },
            set(val) {
                this.region = val
            }
        },
        yearModel: {
            get() {
                return this.year
            },
            set(val) {
                this.year = val
            }
        },
        stageOptionsMapped() {
            return stageOptions.map(s => ({ label: s, value: s }))
        },
        regionOptionsMapped() {
            return [{ label: '全市', value: 'all' }].concat(
                regionOptions.filter(r => r !== '全市').map(r => ({ label: r, value: r }))
            )
        },
        yearOptionsMapped() {
            return yearOptions.map(y => ({ label: y, value: y }))
        },
        // 随本弹窗类别实时聚合
        rows() {
            return buildCategoryProgress(filterBy(this.category)).map(item => ({
                ...item,
                rate: item.plan ? Math.round((item.started / item.plan) * 100) : 0
            }))
        },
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
        },
        keyProjects() {
            return buildKeyProjects(filterBy(this.category))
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
