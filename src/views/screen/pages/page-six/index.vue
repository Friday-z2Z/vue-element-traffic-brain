<template>
    <div class="page-six view-content">
        <div class="page-six-menu u-flex-x-center">
            <ScreenSecondMenu v-model="activeTab" :options="menuOptions" />
        </div>
        <div
            :class="[
                'page-six-content',
                {
                    'page-six-content--three': activeTab === 'one-thing',
                    'page-six-content--full': activeTab === 'task-tracking'
                }
            ]"
        >
            <template v-if="activeTab === 'work-style'">
                <BudgetExecution />
                <AdministrativeApproval />
                <AdministrativeApproval title="行政处罚" :show-stat="false" show-penalty />
                <PartyStylePanel />
            </template>

            <template v-else-if="activeTab === 'one-thing'">
                <SubmitOneThingPanel />
                <InspectOneThingPanel />
                <PersonnelChangePanel />
            </template>

            <template v-else-if="activeTab === 'task-tracking'">
                <MajorTasksPanel />
            </template>
        </div>
    </div>
</template>

<script>
import { ScreenSecondMenu } from '@/views/screen/components'
import BudgetExecution from './components/BudgetExecution'
import AdministrativeApproval from './components/AdministrativeApproval'
import PartyStylePanel from './components/PartyStylePanel'
import SubmitOneThingPanel from './components/SubmitOneThingPanel'
import InspectOneThingPanel from './components/InspectOneThingPanel'
import PersonnelChangePanel from './components/PersonnelChangePanel'
import MajorTasksPanel from './components/MajorTasksPanel'

export default {
    name: 'PageSix',
    components: { ScreenSecondMenu, BudgetExecution, AdministrativeApproval, PartyStylePanel, SubmitOneThingPanel, InspectOneThingPanel, PersonnelChangePanel, MajorTasksPanel },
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
