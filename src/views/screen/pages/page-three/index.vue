<template>
    <div class="page-three view-content">
        <div class="page-three-menu u-flex-x-center">
            <ScreenSecondMenu v-model="activeTab" :options="menuOptions" />
        </div>
        <div class="page-three-content">
            <keep-alive>
                <component :is="currentTab.component" :key="activeTab" />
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
    }
    // 接入真实点位时：覆盖 pageMapConfig() 返回 { group, points }（公共能力见 utils/map 与 mixins/mapPage）
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
