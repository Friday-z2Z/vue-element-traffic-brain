<template>
    <div class="page-six view-content">
        <div class="page-six-menu u-flex-x-center">
            <ScreenSecondMenu v-model="activeTab" :options="menuOptions" />
        </div>
        <div class="page-six-content">
            <BudgetExecution />
            <AdministrativeApproval />
            <AdministrativeApproval title="行政处罚" :show-stat="false" show-penalty />
            <PartyStylePanel />
        </div>
    </div>
</template>

<script>
import { ScreenSecondMenu } from '@/views/screen/components'
import BudgetExecution from './components/BudgetExecution'
import AdministrativeApproval from './components/AdministrativeApproval'
import PartyStylePanel from './components/PartyStylePanel'

export default {
    name: 'PageSix',
    components: { ScreenSecondMenu, BudgetExecution, AdministrativeApproval, PartyStylePanel },
    data() {
        return {
            activeTab: 'work-style',
            menuOptions: [
                { key: 'work-style', label: '工作风采' },
                { key: 'one-thing', label: '内跑一件事' },
                { key: 'task-tracking', label: '重大任务追踪' }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
