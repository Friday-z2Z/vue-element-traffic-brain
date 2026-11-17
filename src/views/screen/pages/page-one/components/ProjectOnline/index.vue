<template>
    <div
        class="project-online"
        :class="{ 'is-left-collapsed': leftCollapsed, 'is-right-collapsed': rightCollapsed }"
    >
        <div class="project-online-side project-online-side--left">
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
                    <component :is="panel.component" v-if="panel.component" @view-supervise="rightDetail = 'progress'" />
                    <Empty v-else auto />
                </template>
            </ScreenPanel>
        </div>
        <div class="project-online-side project-online-side--right">
            <template v-if="!rightDetail">
                <ScreenPanel
                    v-for="panel in rightPanels"
                    :key="panel.key"
                    :title="panel.title"
                    :fill="panel.fill"
                    :grow="panel.grow"
                >
                    <template #extra>
                        <component :is="panel.extra" v-if="panel.extra" @view="handlePanelView(panel)" />
                    </template>
                    <template #default>
                        <component :is="panel.component" v-if="panel.component" />
                        <Empty v-else auto />
                    </template>
                </ScreenPanel>
            </template>
            <InvestSupervise v-else-if="rightDetail === 'progress'" @back="rightDetail = null" />
            <QualitySupervise v-else-if="rightDetail === 'quality'" @back="rightDetail = null" />
            <CreditSupervise v-else-if="rightDetail === 'credit'" @back="rightDetail = null" />
        </div>

        <!-- 左右面板折叠把手：左侧固定 184、右侧固定 185 -->
        <button
            type="button"
            class="project-online__handle project-online__handle--left"
            :class="{ 'is-collapsed': leftCollapsed }"
            :style="{ backgroundImage: `url('${handleLeft}')` }"
            :aria-label="leftCollapsed ? '展开左侧面板' : '收起左侧面板'"
            @click="leftCollapsed = !leftCollapsed"
        />
        <button
            type="button"
            class="project-online__handle project-online__handle--right"
            :class="{ 'is-collapsed': rightCollapsed }"
            :style="{ backgroundImage: `url('${handleRight}')` }"
            :aria-label="rightCollapsed ? '展开右侧面板' : '收起右侧面板'"
            @click="rightCollapsed = !rightCollapsed"
        />
    </div>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Empty from '@/components/Empty'
import InvestSupervise from './components/InvestSupervise'
import QualitySupervise from './components/QualitySupervise'
import CreditSupervise from './components/CreditSupervise'
import { leftPanels, rightPanels } from './panels'
import handleLeft from '@/assets/common/handle-panel-left.png'
import handleRight from '@/assets/common/handle-panel-right.png'

export default {
    name: 'ProjectOnline',
    components: { ScreenPanel, Empty, InvestSupervise, QualitySupervise, CreditSupervise },
    data() {
        return {
            // 右列整体切换：null 三块面板；'progress' 投资监管；'quality' 甬路品质
            rightDetail: null,
            // 左右面板折叠状态
            leftCollapsed: false,
            rightCollapsed: false,
            handleLeft,
            handleRight
        }
    },
    computed: {
        leftPanels: () => leftPanels,
        rightPanels: () => rightPanels
    },
    methods: {
        // 面板标题栏「查看」：进度监管 → 投资监管，甬路品质 → 人员履约打卡，信用监管 → 信用详情
        handlePanelView(panel) {
            if (!panel) return
            if (panel.key === 'progress' || panel.key === 'quality' || panel.key === 'credit') {
                this.rightDetail = panel.key
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
