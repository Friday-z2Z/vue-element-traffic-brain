<template>
    <div class="page-two view-content">
        <div class="page-two-menu u-flex-x-center">
            <ScreenSecondMenu
                :value="activeTab"
                :options="menuOptions"
                @input="handleTabChange"
                @reclick="handleTabReclick"
            />
        </div>
        <div class="page-two-content">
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

export default {
    name: 'PageTwo',
    components: { ScreenSecondMenu },
    mixins: [MapPageMixin],
    data() {
        return { activeTab: defaultTab }
    },
    computed: {
        menuOptions() {
            return tabs.map(({ key, label }) => ({ key, label }))
        },
        currentTab() {
            return tabs.find(tab => tab.key === this.activeTab) || tabs[0]
        }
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
        }
    }
    // 接入真实点位时：覆盖 pageMapConfig() 返回 { group, points }（公共能力见 utils/map 与 mixins/mapPage）
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
