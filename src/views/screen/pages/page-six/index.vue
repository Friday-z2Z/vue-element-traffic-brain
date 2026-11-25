<template>
    <div class="page-six view-content">
        <div class="page-six-menu u-flex-x-center">
            <ScreenSecondMenu v-model="activeTab" :options="menuOptions" />
        </div>
        <!-- 三个页签叠在同一个网格单元内，首次访问后保持挂载，切换只改 visibility -->
        <div class="page-six-content-stack">
            <div
                v-if="visitedTabs.includes('work-style')"
                :class="['page-six-content', { 'is-hidden': activeTab !== 'work-style' }]"
            >
                <BudgetExecution />
                <AdministrativeApproval />
                <AdministrativeApproval title="行政处罚" :show-stat="false" show-penalty />
                <PartyStylePanel />
            </div>

            <div
                v-if="visitedTabs.includes('one-thing')"
                :class="['page-six-content', 'page-six-content--three', { 'is-hidden': activeTab !== 'one-thing' }]"
            >
                <SubmitOneThingPanel />
                <InspectOneThingPanel />
                <PersonnelChangePanel />
            </div>

            <div
                v-if="visitedTabs.includes('task-tracking')"
                :class="['page-six-content', 'page-six-content--full', { 'is-hidden': activeTab !== 'task-tracking' }]"
            >
                <MajorTasksPanel />
            </div>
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
            visitedTabs: ['work-style'],
            menuOptions: [
                { key: 'work-style', label: '工作风采' },
                { key: 'one-thing', label: '内跑一件事' },
                { key: 'task-tracking', label: '重大任务追踪' }
            ]
        }
    },
    mounted() {
        this.preloadTimers = []
        this.preloadTabs()
    },
    beforeDestroy() {
        this.preloadTimers.forEach(timer => clearTimeout(timer))
    },
    watch: {
        activeTab(val) {
            // 切换前清掉旧页签里输入控件的焦点，避免 select / date-picker 箭头残留重影
            if (document.activeElement && typeof document.activeElement.blur === 'function') {
                document.activeElement.blur()
            }
            if (!this.visitedTabs.includes(val)) {
                this.visitedTabs.push(val)
            }
        }
    },
    methods: {
        // 首次渲染完成后在后台逐个预挂载其余页签，避免第一次点击时才同步创建大量图表
        preloadTabs() {
            const queue = ['one-thing', 'task-tracking']
            const next = () => {
                const key = queue.shift()
                if (!key) return
                if (!this.visitedTabs.includes(key)) {
                    this.visitedTabs.push(key)
                }
                this.preloadTimers.push(setTimeout(next, 700))
            }
            this.preloadTimers.push(setTimeout(next, 900))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
