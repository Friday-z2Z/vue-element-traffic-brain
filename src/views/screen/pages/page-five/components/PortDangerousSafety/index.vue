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
import { getPortWarningsOverview, getResourcesOverview } from '@/api/screen/emergency'
import { formatValue, distributionValues } from '../../constants'

// 「今日预警」按当天区间查询；dateTo 为开区间，需传次日才能取到当天数据
function today() {
    const now = new Date()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const date = String(now.getDate()).padStart(2, '0')
    return `${now.getFullYear()}-${month}-${date}`
}

function tomorrow() {
    const next = new Date()
    next.setDate(next.getDate() + 1)
    const month = String(next.getMonth() + 1).padStart(2, '0')
    const date = String(next.getDate()).padStart(2, '0')
    return `${next.getFullYear()}-${month}-${date}`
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
            // 作业安全预警分项与今日预警：/port/warnings/overview 的 overview.total + distribution.type
            getPortWarningsOverview({ dateFrom: today(), dateTo: tomorrow() }).then(res => {
                const data = res.data || {}
                const overview = data.overview || {}
                const typeDist = distributionValues(data.distribution && data.distribution.type)
                this.warningsTotal = formatValue(overview.total)
                this.warningValues = warningStats.reduce((acc, item) => {
                    acc[item.key] = formatValue(typeDist[item.key] == null && data.dataState === 'AVAILABLE' ? 0 : typeDist[item.key])
                    return acc
                }, {})
            }).catch(() => {})
            // 港口应急力量：/resources/overview?domain=port 的 distribution.type
            getResourcesOverview({ domain: 'port' }).then(res => {
                const data = res.data || {}
                const typeDist = distributionValues(data.distribution && data.distribution.type, 'totalQuantity')
                this.forceValues = forceStats.reduce((acc, item) => {
                    acc[item.key] = formatValue(typeDist[item.key] == null && data.dataState === 'AVAILABLE' ? 0 : typeDist[item.key])
                    return acc
                }, {})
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
