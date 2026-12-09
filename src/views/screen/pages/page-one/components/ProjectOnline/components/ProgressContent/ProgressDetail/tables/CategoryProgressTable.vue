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

            <div v-if="summary" class="progress-detail__row progress-detail__row--total">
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

            <empty-miss v-if="!rows.length" />
        </div>
    </div>
</template>

<script>
import EmptyMiss from '../../../empty-miss'

export default {
    name: 'CategoryProgressTable',
    components: { EmptyMiss },
    props: {
        // 接口映射结果（接口1 分类别聚合）；请求失败 / NO_DATA 时为 null，表格区显示空状态
        data: { type: Object, default: null }
    },
    computed: {
        rows() {
            return (this.data && this.data.rows) || []
        },
        summary() {
            return (this.data && this.data.summary) || null
        }
    }
}
</script>
