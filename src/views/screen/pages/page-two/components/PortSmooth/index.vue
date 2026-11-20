<template>
    <ScreenDualColumn :panel-gap="12">
        <template #left>
            <ScreenPanel
                v-for="panel in leftPanels"
                :key="panel.key"
                :title="panel.title"
                :fill="panel.fill"
            >
                <component :is="panel.component" />
            </ScreenPanel>
        </template>

        <template #right>
            <BillAnalysis />
            <PortTransport />
            <WarningList class="port-smooth__warning" />
        </template>
    </ScreenDualColumn>
</template>

<script>
import { ScreenPanel, ScreenDualColumn } from '@/views/screen/components'
import BillAnalysis from './components/BillAnalysis'
import PortTransport from './components/PortTransport'
import WarningList from './components/WarningList'
import { leftPanels } from './panels'

export default {
    name: 'PortSmooth',
    components: { ScreenPanel, ScreenDualColumn, BillAnalysis, PortTransport, WarningList },
    computed: {
        leftPanels: () => leftPanels
    }
}
</script>

<style lang="scss" scoped>
// 右侧三个面板：表格行数较多，预警清单分配更大的高度权重
.port-smooth__warning {
    flex-grow: 1.25;
}
</style>
