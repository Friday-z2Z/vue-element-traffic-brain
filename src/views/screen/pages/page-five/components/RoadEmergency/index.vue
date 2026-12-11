<template>
    <div class="road-emergency">
        <div class="road-emergency__first">
            <EmergencyModule :sections="sections" />
        </div>
        <NumberedModule :number="2" title="公路风险预警">
            <RoadRiskWarning :overview="overview" />
        </NumberedModule>
        <NumberedModule :number="3" title="公路应急事件">
            <RoadEmergencyEvent :overview="overview" />
        </NumberedModule>
    </div>
</template>

<script>
import EmergencyModule from '../EmergencyModule'
import NumberedModule from '../NumberedModule'
import RoadRiskWarning from './components/RoadRiskWarning'
import RoadEmergencyEvent from './components/RoadEmergencyEvent'
import { situationStats, forceStats } from './data'
import { getRoadEmergencyOverview } from '@/api/screen/emergency'
import { formatValue, distributionValues } from '../../constants'

export default {
    name: 'RoadEmergency',
    components: { EmergencyModule, NumberedModule, RoadRiskWarning, RoadEmergencyEvent },
    data() {
        return {
            overview: {},
            situationValues: {
                response: '',
                warning: '',
                roadAffected: '',
                roadAffectedLength: '',
                disposalRate: ''
            },
            forceValues: {}
        }
    },
    computed: {
        sections() {
            const values = this.situationValues
            const situationList = situationStats.map(item => ({
                ...item,
                value: values[item.key],
                extra: item.key === 'roadAffected' && values.roadAffectedLength !== '' ? `${values.roadAffectedLength}km` : ''
            }))
            const forceList = forceStats.map(item => ({
                ...item,
                value: formatValue(this.forceValues[item.key])
            }))
            return [
                { title: '公路应急态势', stats: situationList },
                { title: '公路应急力量', stats: forceList }
            ]
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        fetchData() {
            // 当前响应口径（已与后端确认）：未闭环事件数 = pendingCount + processingCount；
            // responseCount 是 sum(response_count) 应急响应次数，不能用于统计卡
            getRoadEmergencyOverview().then(res => {
                const data = res.data || {}
                this.overview = data
                const events = (data.events && data.events.overview) || {}
                const warnings = (data.warnings && data.warnings.overview) || {}
                const resourceTypes = distributionValues(data.resources && data.resources.distribution && data.resources.distribution.type, 'totalQuantity')
                this.situationValues = {
                    response: formatValue((Number(events.pendingCount) || 0) + (Number(events.processingCount) || 0)),
                    warning: formatValue(warnings.pendingCount),
                    roadAffected: formatValue(data.affectedRoadSectionCount),
                    roadAffectedLength: formatValue(data.affectedRoadSectionLength),
                    disposalRate: formatValue(events.disposalRate)
                }
                this.forceValues = forceStats.reduce((acc, item) => {
                    acc[item.key] = formatValue(resourceTypes[item.key] == null && data.resources && data.resources.dataState === 'AVAILABLE' ? 0 : resourceTypes[item.key])
                    return acc
                }, {})
            }).catch(() => {})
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
