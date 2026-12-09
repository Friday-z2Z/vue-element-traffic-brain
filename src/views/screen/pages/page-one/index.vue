<template>
    <div class="page-one view-content">
        <div class="page-one-menu u-flex-x-center">
            <ScreenSecondMenu v-model="activeTab" :options="menuOptions" />
        </div>
        <div class="page-one-content">
            <keep-alive>
                <component :is="currentTab.component" :key="activeTab" />
            </keep-alive>
        </div>
        <!-- 地图 POI / 搜索结果点击 → 投资进度详情弹窗（与投资监管-投资进度列表详情共用） -->
        <InvestProjectDetail
            :visible.sync="investDetailVisible"
            :project-id="investDetailProjectId"
            :project-name="investDetailProject && investDetailProject.name"
            :project-code="investDetailProject && investDetailProject.code"
        />
    </div>
</template>

<script>
import { ScreenSecondMenu } from '@/views/screen/components'
import MapPageMixin from '../../mixins/mapPage'
import {
    MAP_PROJECT_GROUP,
    PROJECT_DETAIL_EVENT,
    PROJECTS_UPDATED_EVENT,
    mapState,
    buildMapPoints,
    matchInvestProjectId
} from './components/ProjectOnline/components/MapSearch/mapProjects'
import InvestProjectDetail from './components/ProjectOnline/components/InvestSupervise/InvestProjectDetail'
import { tabs, defaultTab } from './tabs'

export default {
    name: 'PageOne',
    components: { ScreenSecondMenu, InvestProjectDetail },
    mixins: [MapPageMixin],
    data() {
        return {
            activeTab: defaultTab,
            // 投资进度详情弹窗
            investDetailVisible: false,
            investDetailProjectId: null,
            investDetailProject: null
        }
    },
    computed: {
        menuOptions() {
            return tabs.map(({ key, label }) => ({ key, label }))
        },
        currentTab() {
            return tabs.find(tab => tab.key === this.activeTab) || tabs[0]
        }
    },
    watch: {
        activeTab() {
            this.$nextTick(() => {
                if (this.pageMapConfig()) this.renderPageMap()
                else this.clearPageMap(MAP_PROJECT_GROUP)
            })
        }
    },
    mounted() {
        if (this.$EventBus) {
            this.$EventBus.$on(PROJECT_DETAIL_EVENT, this.onOpenProjectDetail)
            this.$EventBus.$on(PROJECTS_UPDATED_EVENT, this.renderPageMap)
        }
    },
    beforeDestroy() {
        if (this.$EventBus) {
            this.$EventBus.$off(PROJECT_DETAIL_EVENT, this.onOpenProjectDetail)
            this.$EventBus.$off(PROJECTS_UPDATED_EVENT, this.renderPageMap)
        }
    },
    methods: {
        // 工程在线：地图撒点、悬浮卡片与搜索结果共用同一批项目点位
        pageMapConfig() {
            if (this.activeTab !== 'project-online') return null
            return {
                group: MAP_PROJECT_GROUP,
                points: buildMapPoints(mapState.projects),
                options: { iconSize: 28, labelOffsetY: 20 }
            }
        },
        // 地图 POI / 搜索结果点击：按项目名匹配投资台账，打开「投资进度详情」弹窗
        onOpenProjectDetail(project) {
            this.investDetailProject = project || null
            this.investDetailProjectId = project && project.id !== null && project.id !== undefined
                ? project.id
                : matchInvestProjectId(project && project.name)
            this.investDetailVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
