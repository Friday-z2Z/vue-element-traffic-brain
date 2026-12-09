<template>
    <div class="progress-detail__group">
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
                    <span class="progress-detail__cell progress-detail__cell--progress">{{ formatRate(row.progress) }}</span>
                    <span class="progress-detail__cell">
                        <span class="progress-detail__status" :class="'is-' + row.status">{{ statusOf(row.status) }}</span>
                    </span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { buildKeyProjects, statusText } from '../../progress'
import { filterBy } from '../../../../filterStore'

export default {
    name: 'KeyProjectsTable',
    props: {
        category: { type: String, default: 'all' },
        projects: { type: Array, default: null }
    },
    data() {
        return {
            statusText
        }
    },
    computed: {
        keyProjects() {
            const list = this.projects || filterBy()
            return buildKeyProjects(list.filter(item => this.category === 'all' || item.category === this.category))
        }
    },
    methods: {
        statusOf(status) {
            return statusText[status] || status
        },
        formatRate(value) {
            return value === null || value === undefined || !Number.isFinite(Number(value)) ? '—' : `${value}%`
        }
    }
}
</script>
