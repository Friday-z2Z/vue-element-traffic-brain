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

export default {
    name: 'PageThree',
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
        // 切回时仍停留在专题页；每个页签切回来都显示各自的默认内容
        handleTabChange(key) {
            this.resetCurrentTopic()
            this.activeTab = key
        },
        // 再次点击当前二级页签：让页面退出专题视图，回到该页签默认内容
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
