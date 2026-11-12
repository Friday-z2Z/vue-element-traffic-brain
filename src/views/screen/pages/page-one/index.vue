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
    </div>
</template>

<script>
import { ScreenSecondMenu } from '@/views/screen/components'
import { tabs, defaultTab } from './tabs'

export default {
    name: 'PageOne',
    components: { ScreenSecondMenu },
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
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
