<template>
    <span class="progress-extra">
        滞后项目 <b>{{ lagCount }}</b>个 · <a class="progress-extra__link" @click="handleView">查看</a>
    </span>
</template>

<script>
import { filterBy } from '../../filterStore'

export default {
    name: 'ProgressExtra',
    computed: {
        // 滞后（红灯）项目数，随本面板所在地筛选变化（类别默认全部）
        lagCount() {
            return filterBy().filter(p => p.light === 'red').length
        }
    },
    methods: {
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
