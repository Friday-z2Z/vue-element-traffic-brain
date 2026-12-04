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

export default {
    name: 'DisposalStats',
    data() {
        return {
            stats: [
                { key: 'enterprise', label: '清单企业', value: '137', unit: '家', icon: enterpriseIcon },
                { key: 'issue', label: '问题事项', value: '139', unit: '项', icon: issueIcon },
                { key: 'pending', label: '待核查', value: '73', unit: '项', icon: pendingIcon },
                { key: 'dispatched', label: '已派单', value: '38', unit: '项', icon: dispatchedIcon },
                { key: 'done', label: '已办结', value: '28', unit: '项', icon: doneIcon }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
