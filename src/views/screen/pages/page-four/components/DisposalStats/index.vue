<template>
    <div class="disposal-stats">
        <div v-for="item in stats" :key="item.key" class="disposal-stats__item">
            <div class="disposal-stats__base">
                <img :src="item.icon" alt="">
            </div>
            <div class="disposal-stats__content">
                <div class="disposal-stats__label">{{ item.label }}</div>
                <div class="disposal-stats__value">
                    <strong>{{ item.value }}</strong><span>{{ item.unit }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import enterpriseIcon from '@/assets/page-four/stat-enterprise.png'
import issueIcon from '@/assets/page-four/stat-issue.png'
import pendingIcon from '@/assets/page-four/stat-pending.png'
import dispatchedIcon from '@/assets/page-four/stat-dispatched.png'
import doneIcon from '@/assets/page-four/stat-done.png'

const ICONS = {
    enterprise: enterpriseIcon,
    issue: issueIcon,
    pending: pendingIcon,
    dispatched: dispatchedIcon,
    done: doneIcon
}

export default {
    name: 'DisposalStats',
    props: {
        // 接口数据：[{ key, label, value, unit }]，null/空数组表示无数据
        items: {
            type: Array,
            default: () => []
        }
    },
    computed: {
        stats() {
            return this.items.map(item => ({ ...item, icon: ICONS[item.key] || enterpriseIcon }))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
