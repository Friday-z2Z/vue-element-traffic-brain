<template>
    <div class="port-dangerous-safety">
        <div class="port-dangerous-safety__first">
            <EmergencyModule :sections="sections" />
        </div>
        <NumberedModule :number="2" title="港口风险态势">
            <PortRiskSituation :warnings-total="warningsTotal" />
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
import { getEmergencyWarnings, getEmergencyResources } from '@/api/screen/emergency'
import { sumResourceByType, formatValue } from '../../constants'

function today() {
    const now = new Date()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const date = String(now.getDate()).padStart(2, '0')
    return `${now.getFullYear()}-${month}-${date}`
}

export default {
    name: 'PortDangerousSafety',
    components: { EmergencyModule, NumberedModule, PortRiskSituation, PortSafetyDynamic },
    data() {
        return {
            warningValues: {},
            forceValues: {},
            warningsTotal: ''
        }
    },
    computed: {
        sections() {
            const warningList = warningStats.map(item => ({
                ...item,
                value: formatValue(this.warningValues[item.key])
            }))
            const forceList = forceStats.map(item => ({
                ...item,
                value: formatValue(this.forceValues[item.key])
            }))
            return [
                { title: '作业安全预警（今日）', stats: warningList },
                { title: '港口应急力量', stats: forceList }
            ]
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        fetchData() {
            // 作业安全预警分项：总览接口无分类型数量，按类型分别查询计数
            Promise.all(warningStats.map(item =>
                getEmergencyWarnings({ domain: 'port', type: item.key, asOfDate: today(), page: 1, pageSize: 1 })
            )).then(results => {
                const values = {}
                results.forEach((res, index) => {
                    const data = res.data || {}
                    values[warningStats[index].key] = formatValue(data.total)
                })
                this.warningValues = values
            }).catch(() => {})
            getEmergencyWarnings({ domain: 'port', asOfDate: today(), page: 1, pageSize: 1 }).then(res => {
                this.warningsTotal = formatValue((res.data && res.data.total) || '')
            }).catch(() => {})
            getEmergencyResources({ domain: 'port', pageSize: 100 }).then(res => {
                const data = res.data || {}
                this.forceValues = sumResourceByType(data.list)
            }).catch(() => {})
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
