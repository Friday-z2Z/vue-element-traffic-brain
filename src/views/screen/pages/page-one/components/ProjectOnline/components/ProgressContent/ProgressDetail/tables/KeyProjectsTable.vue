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
                        {{ missText(row.name) }}
                    </span>
                    <span class="progress-detail__cell">{{ missText(row.category) }}</span>
                    <span class="progress-detail__cell progress-detail__cell--progress">{{ row.progress == null ? '-' : row.progress + '%' }}</span>
                    <span class="progress-detail__cell">
                        <span v-if="row.status" class="progress-detail__status" :class="'is-' + row.status">{{ statusOf(row.status) }}</span>
                        <span v-else>-</span>
                    </span>
                </div>
                <empty-miss v-if="!keyProjects.length" />
            </div>
        </div>
    </div>
</template>

<script>
import EmptyMiss from '../../../empty-miss'
import { missText } from '../../../../miss-utils'

// 灯色 → 状态文案（接口3 light 字段枚举）
const STATUS_TEXT = { normal: '正常', watch: '关注', lag: '滞后' }

export default {
    name: 'KeyProjectsTable',
    components: { EmptyMiss },
    props: {
        // 接口映射结果（接口3）；请求失败 / NO_DATA 时为 null / 空数组，表格区显示空状态
        projects: { type: Array, default: null }
    },
    computed: {
        keyProjects() {
            return this.projects || []
        }
    },
    methods: {
        missText,
        statusOf(status) {
            return STATUS_TEXT[status] || status
        }
    }
}
</script>
