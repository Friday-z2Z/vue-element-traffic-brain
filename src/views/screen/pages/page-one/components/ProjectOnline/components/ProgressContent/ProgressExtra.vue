<template>
    <span class="progress-extra">
        滞后项目 <b>{{ lagCount }}</b>个 · <a class="progress-extra__link" @click="handleView">查看</a>
    </span>
</template>

<script>
import { lagCount } from './progress'

export default {
    name: 'ProgressExtra',
    data() {
        return {
            lagCount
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
