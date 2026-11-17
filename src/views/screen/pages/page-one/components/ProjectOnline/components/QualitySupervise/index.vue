<template>
    <ScreenPanel :fill="true" :body-padding="0">
        <div class="quality-supervise">
            <!-- 顶部页签 + 返回 -->
            <div class="quality-supervise__header">
                <ScreenSegmenter
                    :value="activeTab"
                    :options="tabs"
                    block
                    class="quality-supervise__tabs"
                    @change="handleTabChange"
                />
                <button
                    type="button"
                    class="quality-supervise__back"
                    :style="{ backgroundImage: `url(${backIcon})` }"
                    aria-label="返回"
                    @click="$emit('back')"
                />
            </div>

            <component :is="activeComponent" v-if="activeComponent" />
            <Empty v-else auto image-size="0px" description="该模块建设中" />
        </div>
    </ScreenPanel>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'
import { ScreenPanel, ScreenSegmenter } from '@/views/screen/components'
import Empty from '@/components/Empty'
import CheckinTab from './tabs/CheckinTab'
import TestTab from './tabs/TestTab'
import OrderTab from './tabs/OrderTab'
import WarningTab from './tabs/WarningTab'
import { qualityTabs } from './quality-supervise'

// 页签 value → 子组件映射；新增页签只需在此登记并实现对应子组件
const tabViews = {
    checkin: CheckinTab,
    test: TestTab,
    order: OrderTab,
    warning: WarningTab
}

export default {
    name: 'QualitySupervise',
    components: { ScreenPanel, ScreenSegmenter, Empty, CheckinTab, TestTab, OrderTab, WarningTab },
    data() {
        return {
            backIcon,
            tabs: qualityTabs,
            activeTab: 'checkin'
        }
    },
    computed: {
        activeComponent() {
            return tabViews[this.activeTab] || null
        }
    },
    methods: {
        handleTabChange(payload) {
            if (payload && payload.value) this.activeTab = payload.value
        }
    }
}
</script>

<!-- 非 scoped：所有选择器均以 .quality-supervise 限定，安全的组件级作用域；
     4 个页签子组件复用同一份类名，需共享此样式 -->
<style lang="scss">
@import './index.scss';
</style>
