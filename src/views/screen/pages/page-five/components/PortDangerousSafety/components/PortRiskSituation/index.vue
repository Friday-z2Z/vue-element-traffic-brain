<template>
    <div class="port-risk-situation">
        <div class="port-risk-situation__stats">
            <div
                v-for="item in statList"
                :key="item.key"
                :class="['port-risk-situation__stat', `is-${item.tone}`]"
            >
                <div class="port-risk-situation__stat-head">
                    <img class="port-risk-situation__stat-icon" :src="item.icon" alt="">
                    <span class="port-risk-situation__stat-label">{{ item.label }}</span>
                </div>
                <div class="port-risk-situation__stat-value">
                    <strong>{{ item.value }}</strong><em>{{ item.unit }}</em>
                </div>
            </div>
        </div>

        <div class="port-risk-situation__section-title">重大风险类型分布（按数量）</div>

        <div class="port-risk-situation__body">
            <div class="port-risk-situation__chart-wrap">
                <Pie3DChart :data="pieData" :distance="100" unit="" />
                <div class="port-risk-situation__chart-center">
                    <strong>{{ total }}</strong>
                    <span>总数</span>
                </div>
            </div>

            <ul class="port-risk-situation__legend">
                <li v-for="item in riskTypes" :key="item.key" class="port-risk-situation__legend-item">
                    <i class="port-risk-situation__dot" :style="{ backgroundColor: item.color }" />
                    <span class="port-risk-situation__name">{{ item.name }}</span>
                    <strong class="port-risk-situation__value">{{ item.value }}</strong>
                    <span class="port-risk-situation__percent">{{ item.percent }}%</span>
                </li>
            </ul>
        </div>
    </div>
</template>

<script>
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { riskStats } from './data'
import { getPortRisksOverview } from '@/api/screen/emergency'
import { RISK_TYPE_LABELS, RISK_TYPE_COLORS, RISK_TYPE_OTHER_COLOR, formatValue, distributionValues } from '../../../../constants'

export default {
    name: 'PortRiskSituation',
    components: { Pie3DChart },
    props: {
        warningsTotal: {
            type: [String, Number],
            default: ''
        }
    },
    data() {
        return {
            statValues: {},
            riskTypes: []
        }
    },
    computed: {
        statList() {
            return riskStats.map(item => ({
                ...item,
                value: item.key === 'warning' ? this.warningsTotal : formatValue(this.statValues[item.key])
            }))
        },
        pieData() {
            return this.riskTypes.map(item => ({
                name: item.name,
                value: item.value,
                color: item.color
            }))
        },
        total() {
            return this.riskTypes.reduce((sum, item) => sum + item.value, 0)
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        fetchData() {
            // 统计卡：/port/risks/overview 的三个企业/危险源指标
            getPortRisksOverview().then(res => {
                const data = res.data || {}
                this.statValues = {
                    company: formatValue(data.overview && data.overview.highRiskEnterpriseCount),
                    source: formatValue(data.majorHazardCount),
                    transport: formatValue(data.dangerousGoodsEnterpriseCount)
                }
            }).catch(() => {})
            // 重大风险类型分布：level=high 过滤后取 distribution.type，weather/water/device 归并为「其他」
            getPortRisksOverview({ level: 'high' }).then(res => {
                const data = res.data || {}
                this.riskTypes = this.mapRiskDistribution(data)
            }).catch(() => {})
        },
        mapRiskDistribution(data) {
            const typeDist = distributionValues(data.distribution && data.distribution.type)
            const otherValue = ['weather', 'water', 'device'].reduce((sum, key) => sum + (Number(typeDist[key]) || 0), 0)
            const entries = ['tank', 'fall', 'yard', 'warehouse'].map(key => ({
                key,
                name: RISK_TYPE_LABELS[key] || key,
                value: Number(typeDist[key]) || 0,
                color: RISK_TYPE_COLORS[key]
            }))
            entries.push({
                key: 'other',
                name: RISK_TYPE_LABELS.other,
                value: otherValue,
                color: RISK_TYPE_OTHER_COLOR
            })
            const list = entries.filter(item => item.value > 0)
            const sum = list.reduce((acc, item) => acc + item.value, 0)
            return list.map(item => ({
                ...item,
                percent: sum ? Math.round((item.value / sum) * 100) : 0
            }))
        }
    }
}
</script>

<style lang="scss" scoped>
.port-risk-situation {
    height: 100%;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;

    &__stats {
        flex: 0 0 auto;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
    }

    &__stat {
        min-width: 0;
        height: 64px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 12px 6px 12px 12px;
        border-radius: 8px;
        color: #fff;
        background: linear-gradient(145deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0)), var(--stat-color);
        box-shadow: 0px 8px 16px -14px rgba(31, 72, 140, 0.7);

        &.is-orange {
            --stat-color: #ff8f1f;
        }

        &.is-blue {
            --stat-color: #2f7ef5;
        }

        &.is-light-blue {
            --stat-color: #4a9df8;
        }

        &.is-red {
            --stat-color: #f5483b;
        }
    }

    &__stat-head {
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 2px;
    }

    &__stat-icon {
        flex: 0 0 auto;
        width: 12px;
        height: 12px;
    }

    &__stat-label {
        min-width: 0;
        font-size: 12px;
        opacity: 0.92;
        @include screen-ellipsis;
    }

    &__stat-value {
        display: flex;
        align-items: baseline;
        white-space: nowrap;

        strong {
            font-size: 18px;
            font-weight: 700;
            line-height: 1;
        }

        em {
            margin-left: 2px;
            font-size: 12px;
            font-style: normal;
            font-weight: 400;
        }
    }

    &__section-title {
        position: relative;
        flex: 0 0 auto;
        text-align: center;
        color: $screen-text-aux-2;

        &::before,
        &::after {
            content: '';
            position: absolute;
            top: 50%;
            width: calc(50% - 112px);
            height: 1px;
            background: #b3cdec;
        }

        &::before {
            left: 0;
        }

        &::after {
            right: 0;
        }
    }

    &__body {
        flex: 1 1 auto;
        min-height: 0;
        display: flex;
        align-items: center;
        gap: 12px;
    }

    &__chart-wrap {
        position: relative;
        flex: 0 0 50%;
        height: 100%;
        min-height: 0;
    }

    &__chart-center {
        position: absolute;
        left: 50%;
        top: 48%;
        transform: translate(-50%, calc(-50% - 10px));
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        pointer-events: none;

        strong {
            font-size: 24px;
            font-weight: 700;
            line-height: 1;
        }

        span {
            font-size: 13px;
        }
    }

    &__legend {
        flex: 1 1 auto;
        min-width: 0;
        margin: 0;
        padding: 0;
        list-style: none;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 8px;
    }

    &__legend-item {
        display: grid;
        grid-template-columns: 8px minmax(0, 1fr) 42px 44px;
        align-items: center;
        gap: 8px;
    }

    &__dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
    }

    &__name {
        min-width: 0;
        color: $screen-text-dark;
        @include screen-ellipsis;
    }

    &__value {
        font-weight: 700;
        color: $screen-value-color;
        text-align: right;
    }

    &__percent {
        color: $screen-text-muted;
        text-align: right;
    }
}
</style>
