<template>
    <span class="quality-extra">
        本月打卡 <b>{{ checkinCount }}</b>次 · <a class="quality-extra__link" @click="handleView">查看</a>
    </span>
</template>

<script>
import { loadQualityOverview } from './overviewStore'

export default {
    name: 'QualityExtra',
    data() {
        return {
            checkinCount: '-'
        }
    },
    mounted() {
        this.fetchOverview()
    },
    methods: {
        fetchOverview() {
            return loadQualityOverview()
                .then(data => {
                    this.checkinCount = data?.monthlyPunches?.overview?.total ?? '-'
                })
                .catch(() => {})
        },
        handleView() {
            this.$emit('view')
        }
    }
}
</script>

<style lang="scss" scoped>
.quality-extra {
    font-size: 13px;
    color: #3a5a8c;
    white-space: nowrap;

    b {
        font-weight: 700;
        color: #17509e;
    }

    &__link {
        color: #2b7cf3;
        cursor: pointer;

        &:hover {
            text-decoration: underline;
        }
    }
}
</style>
