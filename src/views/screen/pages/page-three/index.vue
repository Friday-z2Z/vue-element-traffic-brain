<template>
    <div class="page-three view-content">
        <div class="page-three-menu u-flex-x-center">
            <ScreenSecondMenu
                :value="activeTab"
                :options="menuOptions"
                @input="handleTabChange"
                @reclick="handleTabReclick"
            />
        </div>
        <div class="page-three-content">
            <keep-alive>
                <component :is="currentTab.component" ref="currentPage" :key="activeTab" />
            </keep-alive>
        </div>
    </div>
</template>

<script>
import { ScreenSecondMenu } from '@/views/screen/components'
import MapPageMixin from '../../mixins/mapPage'
import { tabs, defaultTab } from './tabs'
import { SMART_MAP_GROUP, stationMapPoints } from './mapLocate'
import { loadAllStations, loadMapFeatures, stationRowsFrom } from './travel/query'

export default {
    name: 'PageThree',
    components: { ScreenSecondMenu },
    mixins: [MapPageMixin],
    data() {
        return { activeTab: defaultTab, mapPoints: [] }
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
            this.refreshMap()
        }
    },
    mounted() {
        this.refreshMap()
    },
    methods: {
        // 切换页签前先把当前页退出专题，避免 keep-alive 缓存专题状态
        handleTabChange(key) {
            this.resetCurrentTopic()
            this.activeTab = key
        },
        handleTabReclick() {
            this.resetCurrentTopic()
        },
        resetCurrentTopic() {
            const page = this.$refs.currentPage
            if (page && typeof page.resetTopic === 'function') {
                page.resetTopic()
            }
        },
        async refreshMap() {
            const tab = this.activeTab
            this.clearPageMap(SMART_MAP_GROUP)
            this.mapPoints = []
            try {
                if (tab === 'smart-travel') {
                    const rows = await loadAllStations()
                    if (this.activeTab !== tab) return
                    this.mapPoints = stationMapPoints(stationRowsFrom(rows))
                } else if (tab === 'passenger-online') {
                    const points = await loadMapFeatures()
                    if (this.activeTab !== tab) return
                    this.mapPoints = points
                }
            } catch (e) {
                this.mapPoints = []
            }
            if (this.activeTab === tab) this.renderPageMap()
        },
        pageMapConfig() {
            if (!this.mapPoints.length) return null
            if (this.activeTab !== 'smart-travel' && this.activeTab !== 'passenger-online') return null
            return {
                group: SMART_MAP_GROUP,
                points: this.mapPoints,
                options: { iconSize: 26 }
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
