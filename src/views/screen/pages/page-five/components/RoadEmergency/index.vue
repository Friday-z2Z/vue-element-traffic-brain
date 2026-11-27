<template>
    <div class="road-emergency">
        <div class="road-emergency__first">
            <EmergencyModule :sections="sections" />
        </div>
        <NumberedModule :number="2" title="公路风险预警">
            <RoadRiskWarning />
        </NumberedModule>
        <NumberedModule :number="3" title="公路应急事件">
            <RoadEmergencyEvent />
        </NumberedModule>
    </div>
</template>

<script>
import EmergencyModule from '../EmergencyModule'
import NumberedModule from '../NumberedModule'
import RoadRiskWarning from './components/RoadRiskWarning'
import RoadEmergencyEvent from './components/RoadEmergencyEvent'
import { situationStats, forceStats } from './data'

export default {
    name: 'RoadEmergency',
    components: { EmergencyModule, NumberedModule, RoadRiskWarning, RoadEmergencyEvent },
    data() {
        return {
            sections: [
                { title: '公路应急态势', stats: situationStats },
                { title: '公路应急力量', stats: forceStats }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
.road-emergency {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 12px;

    &__first {
        flex: 0 0 auto;
    }
}
</style>
