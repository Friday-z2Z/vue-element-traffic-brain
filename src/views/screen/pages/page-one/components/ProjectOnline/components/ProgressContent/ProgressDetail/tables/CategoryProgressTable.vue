<template>
    <div class="progress-detail__group">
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
    </div>
</template>

<script>
import { buildCategoryProgress } from '../../progress'
import { filterBy } from '../../../../filterStore'

export default {
    name: 'CategoryProgressTable',
    props: {
        // 本弹窗选中的类别（all / continued / starting / toBuilding）
        category: { type: String, default: 'all' },
        projects: { type: Array, default: null }
    },
    computed: {
        sourceList() {
            const list = this.projects || filterBy()
            return list.filter(item => this.category === 'all' || item.category === this.category)
        },
        rows() {
            return buildCategoryProgress(this.sourceList).map(item => ({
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
        }
    }
}
</script>
