<template>
    <div class="port-dangerous-safety">
        <div class="port-dangerous-safety__first">
            <EmergencyModule :sections="sections" />
        </div>
        <NumberedModule :number="2" title="港口风险态势">
            <PortRiskSituation />
        </NumberedModule>
        <NumberedModule :number="3" title="安全事件/预警动态">
            <PortSafetyDynamic />
        </NumberedModule>
    </div>
</template>

<script>
import EmergencyModule from '../EmergencyModule'
import NumberedModule from '../NumberedModule'
import PortRiskSituation from './components/PortRiskSituation'
import PortSafetyDynamic from './components/PortSafetyDynamic'
import { warningStats, forceStats } from './data'

export default {
    name: 'PortDangerousSafety',
    components: { EmergencyModule, NumberedModule, PortRiskSituation, PortSafetyDynamic },
    data() {
        return {
            sections: [
                { title: '作业安全预警（今日', stats: warningStats },
                { title: '港口应急力量', stats: forceStats }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
.port-dangerous-safety {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 12px;

    &__first {
        flex: 0 0 auto;
    }
}
</style>
