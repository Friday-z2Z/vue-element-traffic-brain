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
                :class="['page-six-content', 'page-six-content--three', { 'is-hidden': activeTab !== 'one-thing', 'is-two-columns': !inspectVisible }]"
            >
                <SubmitOneThingPanel @title-click="handleSubmitTitleClick" />
                <InspectOneThingPanel :class="{ 'is-collapsed': !inspectVisible }" />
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
import settings from '@/settings'

// 验收模式默认值（settings.js 配置），实际取值以 store 里的 settings.acceptanceMode 为准
const DEFAULT_ACCEPTANCE_MODE = settings.acceptanceMode !== false

const readAcceptanceMode = store => {
    const stored = store ? store.getters.acceptanceMode : undefined
    return typeof stored === 'boolean' ? stored : DEFAULT_ACCEPTANCE_MODE
}

export default {
    name: 'PageSix',
    components: { ScreenSecondMenu, BudgetExecution, AdministrativeApproval, PartyStylePanel, SubmitOneThingPanel, InspectOneThingPanel, PersonnelChangePanel, MajorTasksPanel },
    data() {
        return {
            activeTab: 'work-style',
            visitedTabs: ['work-style'],
            submitTitleClicks: 0,
            menuOptions: [
                { key: 'work-style', label: '工作风采' },
                { key: 'one-thing', label: '内跑一件事' },
                { key: 'task-tracking', label: '重大任务追踪' }
            ]
        }
    },
    computed: {
        // 验收模式跟随 store（可运行时通过 changeSetting 切换）
        acceptanceMode() {
            return readAcceptanceMode(this.$store)
        },
        // 「检查一件事」显隐即验收模式本身：acceptanceMode 为 true 时显示
        inspectVisible() {
            return this.acceptanceMode
        }
    },
    mounted() {
        this.preloadTimers = []
        this.submitTitleTimer = null
        // 顶部大标题「宁波交通大脑」的三连击由布局头部统一派发
        this.$EventBus.$on('header-title-click', this.handleHeaderTitleClick)
        this.preloadTabs()
    },
    beforeDestroy() {
        this.preloadTimers.forEach(timer => clearTimeout(timer))
        if (this.submitTitleTimer) clearTimeout(this.submitTitleTimer)
        this.$EventBus.$off('header-title-click', this.handleHeaderTitleClick)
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
        // 报送标题入口：仅非验收模式响应
        handleSubmitTitleClick() {
            if (this.acceptanceMode) return
            this.handleTitleTripleClick()
        },
        // 顶部大标题入口：两种状态都可切换（收起后仍能从这里展开）
        handleHeaderTitleClick() {
            this.handleTitleTripleClick()
        },
        // 连续点击 3 下（间隔 600ms 内）显隐「检查一件事」
        handleTitleTripleClick() {
            this.submitTitleClicks += 1
            if (this.submitTitleTimer) clearTimeout(this.submitTitleTimer)
            if (this.submitTitleClicks >= 3) {
                this.submitTitleClicks = 0
                // 显隐即验收模式开关，写回 settings 后由 vuex-persistedstate 统一落盘
                this.$store.dispatch('settings/changeSetting', {
                    key: 'acceptanceMode',
                    value: !this.acceptanceMode
                })
                return
            }
            this.submitTitleTimer = setTimeout(() => {
                this.submitTitleClicks = 0
            }, 600)
        },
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
