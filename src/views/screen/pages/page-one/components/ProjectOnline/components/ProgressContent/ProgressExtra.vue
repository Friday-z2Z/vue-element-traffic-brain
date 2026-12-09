<template>
    <span v-loading="loading" class="progress-extra">
        滞后项目 <b>{{ missText(lagCount) }}</b>个 · <a class="progress-extra__link" @click="handleView">查看</a>
    </span>
</template>

<script>
import { missText } from '../../miss-utils'
import { getProjectsOverview } from '@/api/screen/project-online-progress-miss'
import { missBaseParams, missPickData, mapOverviewCounts } from '../../progress-miss'

export default {
    name: 'ProgressExtra',
    data() {
        return {
            // 数据加载中：标题栏 extra 区在请求期间显示 loading
            loading: true,
            // 接口滞后（红灯）数；请求失败 / NO_DATA 时为 null，模板 missText 显示 '-'
            missLagCount: null
        }
    },
    computed: {
        lagCount() {
            return this.missLagCount
        }
    },
    created() {
        this.fetchLagCount()
    },
    methods: {
        missText,
        // 重点项目推进总览查询（接口1）：取 lightCounts 红灯（滞后）数
        fetchLagCount() {
            getProjectsOverview({ ...missBaseParams(), category: 'all' })
                .then(res => {
                    const data = missPickData(res)
                    this.missLagCount = data ? mapOverviewCounts(data).lights.red : null
                })
                .catch(err => {
                    console.warn('[项目进度监管] 重点项目推进总览接口请求失败', err)
                    this.missLagCount = null
                })
                .finally(() => {
                    this.loading = false
                })
        },
        handleView() {
            this.$emit('view')
        }
    }
}
</script>

<style lang="scss" scoped>
.progress-extra {
    font-size: 13px;
    color: #3a5a8c;
    white-space: nowrap;

    b {
        font-weight: bold;
    }

    &__link {
        color: $--color-primary;
        cursor: pointer;

        &:hover {
            text-decoration: underline;
        }
    }
}
</style>
