<template>
    <div class="project-online">
        <ScreenDualColumn :panel-gap="12">
            <template #left>
                <ScreenPanel
                    v-for="panel in leftPanels"
                    :key="panel.key"
                    :title="panel.title"
                    :fill="panel.fill"
                    :grow="panel.grow"
                    :auto-height="panel.autoHeight"
                >
                    <template #extra>
                        <component :is="panel.extra" v-if="panel.extra" />
                    </template>
                    <template #default>
                        <!-- 总览弹窗「查看投资监管」→ 右列切换到投资监管 -->
                        <component
                            :is="panel.component"
                            v-if="panel.component"
                            @view-supervise="openRightDetail('progress')"
                            @view-all="openProjectList"
                        />
                        <Empty v-else auto />
                    </template>
                </ScreenPanel>
            </template>

            <template #right>
                <template v-if="!rightDetail">
                    <ScreenPanel
                        v-for="panel in rightPanels"
                        :key="panel.key"
                        :title="panel.title"
                        :fill="panel.fill"
                        :grow="panel.grow"
                        :auto-height="panel.autoHeight"
                    >
                        <template #extra>
                            <component :is="panel.extra" v-if="panel.extra" @view="openRightDetail(panel.key)" />
                        </template>
                        <template #default>
                            <component :is="panel.component" v-if="panel.component" />
                            <Empty v-else auto />
                        </template>
                    </ScreenPanel>
                </template>
                <component
                    :is="rightDetailComponent"
                    v-else
                    @back="rightDetail = null"
                />
            </template>
        </ScreenDualColumn>
        <MapSearch />
        <ProjectListDialog :visible.sync="projectListVisible" :filters="projectListFilters" />
    </div>
</template>

<script>
import { ScreenPanel, ScreenDualColumn } from '@/views/screen/components'
import Empty from '@/components/Empty'
import InvestSupervise from './components/InvestSupervise'
import QualitySupervise from './components/QualitySupervise'
import CreditSupervise from './components/CreditSupervise'
import MapSearch from './components/MapSearch'
import { setMapProjects, PROJECTS_UPDATED_EVENT } from './components/MapSearch/mapProjects'
import { filterState, loadProjects } from './filterStore'
import ProjectListDialog from './components/ProjectListDialog'
import { loadSharedOptions, optionStore } from './optionStore'
import { leftPanels, rightPanels } from './panels'

// 右列详情视图映射：与 panels.js 的 key 对应，新增详情只需在此登记
const rightDetailViews = {
    progress: InvestSupervise,
    quality: QualitySupervise,
    credit: CreditSupervise
}

export default {
    name: 'ProjectOnline',
    components: {
        ScreenPanel,
        ScreenDualColumn,
        Empty,
        InvestSupervise,
        QualitySupervise,
        CreditSupervise,
        MapSearch,
        ProjectListDialog
    },
    data() {
        return {
            filterState,
            optionStore,
            projectListVisible: false,
            projectListFilters: {},
            // 右列整体切换：null 三块面板；'progress' 投资监管；'quality' 甬路品质；'credit' 信用监管
            rightDetail: null
        }
    },
    computed: {
        leftPanels: () => leftPanels,
        rightPanels: () => rightPanels,
        rightDetailComponent() {
            return rightDetailViews[this.rightDetail] || null
        },
        globalYear() {
            return filterState.year
        }
    },
    watch: {
        globalYear() {
            this.loadProjectData()
        }
    },
    created() {
        loadSharedOptions()
        this.loadProjectData()
    },
    methods: {
        async loadProjectData() {
            const projects = await loadProjects()
            if (!projects) return
            setMapProjects(projects)
            if (this.$EventBus) this.$EventBus.$emit(PROJECTS_UPDATED_EVENT)
        },
        // 面板标题栏「查看」/总览跨列事件 → 右列切到对应详情视图
        openRightDetail(key) {
            if (rightDetailViews[key]) this.rightDetail = key
        },
        openProjectList(filters = {}) {
            this.projectListFilters = { ...filters }
            this.projectListVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
.project-online {
    position: relative;
    height: 100%;
}
</style>
