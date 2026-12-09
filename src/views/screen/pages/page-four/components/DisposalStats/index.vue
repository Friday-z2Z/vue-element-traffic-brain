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

// 接口无数据时只保留卡片结构，数值归零，不展示演示数字
const EMPTY_STATS = [
    { key: 'enterprise', label: '清单企业', value: 0, unit: '家' },
    { key: 'issue', label: '问题事项', value: 0, unit: '项' },
    { key: 'pending', label: '待核查', value: 0, unit: '条' },
    { key: 'dispatched', label: '已派单', value: 0, unit: '条' },
    { key: 'done', label: '已办结', value: 0, unit: '条' }
]

export default {
    name: 'DisposalStats',
    props: {
        items: {
            type: Array,
            default: null
        }
    },
    computed: {
        stats() {
            const list = this.items && this.items.length ? this.items : EMPTY_STATS
            return list.map(item => ({ ...item, icon: ICONS[item.key] }))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
