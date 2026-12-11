<template>
    <div class="road-risk-warning">
        <div class="road-risk-warning__stats">
            <div v-for="item in statList" :key="item.key" class="road-risk-warning__stat">
                <span class="road-risk-warning__label">{{ item.label }}</span>
                <div class="road-risk-warning__value" :class="`is-${item.tone}`">
                    <strong>{{ item.value }}</strong>
                    <em v-if="item.unit">{{ item.unit }}</em>
                </div>
            </div>
        </div>

        <el-scrollbar class="road-risk-warning__scroll" wrap-class="scrollbar-wrapper">
            <ul class="road-risk-warning__list">
                <li v-for="item in warningList" :key="item.key" class="road-risk-warning__row">
                    <i class="road-risk-warning__dot" :style="dotStyle(item.color)" />
                    <strong class="road-risk-warning__type">{{ item.label }}</strong>
                    <span class="road-risk-warning__road">{{ item.road }}</span>
                    <span class="road-risk-warning__time">{{ item.time }}</span>
                </li>
            </ul>
        </el-scrollbar>
    </div>
</template>

<script>
import { riskStats } from './data'
import { getEmergencyWarnings } from '@/api/screen/emergency'
import { WARNING_TYPE_LABELS, LEVEL_COLORS, formatValue, formatTimeHM, distributionValues } from '../../../../constants'

export default {
    name: 'RoadRiskWarning',
    props: {
        overview: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        return {
            riskValues: {},
            warningList: []
        }
    },
    computed: {
        statList() {
            return riskStats.map(item => ({
                ...item,
                value: formatValue(this.riskValues[item.key])
            }))
        }
    },
    watch: {
        overview: {
            immediate: true,
            handler() {
                this.mapRiskValues()
            }
        }
    },
    created() {
        this.fetchWarnings()
    },
    methods: {
        mapRiskValues() {
            const risks = this.overview.risks || {}
            const typeDist = distributionValues(risks.distribution && risks.distribution.type)
            this.riskValues = {
                point: formatValue((risks.overview && risks.overview.total)),
                weather: formatValue(typeDist.weather == null && risks.dataState === 'AVAILABLE' ? 0 : typeDist.weather),
                drought: formatValue(typeDist.water == null && risks.dataState === 'AVAILABLE' ? 0 : typeDist.water),
                device: formatValue(typeDist.device == null && risks.dataState === 'AVAILABLE' ? 0 : typeDist.device)
            }
        },
        fetchWarnings() {
            getEmergencyWarnings({
                domain: 'road',
                page: 1,
                pageSize: 20,
                sortBy: 'triggeredAt',
                sortDirection: 'desc'
            }).then(res => {
                const list = (res.data && res.data.list) || []
                this.warningList = list.map(item => ({
                    key: item.id,
                    label: WARNING_TYPE_LABELS[item.type] || item.name,
                    road: item.location || item.regionName || '',
                    time: formatTimeHM(item.triggeredAt),
                    color: LEVEL_COLORS[item.level] || LEVEL_COLORS.low
                }))
            }).catch(() => {})
        },
        dotStyle(color) {
            return {
                backgroundColor: color,
                boxShadow: `0 0 0 3px ${color}33, 0 0 8px 2px ${color}66`
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.road-risk-warning {
    height: 100%;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;

    &__stats {
        flex: 0 0 auto;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
    }

    &__stat {
        min-width: 0;
        border-radius: 8px;
        background: rgba(255,255,255,1);
        box-shadow: 0px 8px 16px -14px rgba(31,72,140,0.7);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        height: 56px;
    }

    &__label {
        font-size: 13px;
        color: $screen-text-muted;
        white-space: nowrap;
    }

    &__value {
        display: flex;
        align-items: baseline;
        gap: 2px;
        white-space: nowrap;

        strong {
            font-size: 22px;
            font-weight: 700;
            line-height: 1;
        }

        em {
            font-size: 13px;
            font-style: normal;
            font-weight: 400;
        }

        &.is-red {
            color: #f5483b;
        }

        &.is-blue {
            color: $screen-blue;
        }

        &.is-orange {
            color: #ff8f1f;
        }
    }

    &__scroll {
        flex: 1 1 auto;
        min-height: 0;
        overflow: hidden;

        @include screen-el-scrollbar-view($fill: true);
        @include screen-el-scrollbar-thumb;

        ::v-deep .el-scrollbar__wrap {
            overflow-x: hidden;
        }
    }

    &__list {
        margin: 0;
        padding: 0;
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    &__row {
        height: 40px;
        box-sizing: border-box;
        display: grid;
        grid-template-columns: 12px 108px minmax(0, 1fr) 52px;
        align-items: center;
        gap: 8px;
        padding: 0 12px;
        border-radius: 8px;
        background: linear-gradient(145deg, rgba(255, 255, 255, 0.93) 0%, rgba(246, 250, 255, 0.66) 100%);
        box-shadow: 0 2px 6px rgba(70, 120, 200, 0.06);
        @include screen-project-card-hover;
    }

    &__dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
    }

    &__type {
        font-size: 15px;
        font-weight: 700;
        color: $screen-value-color;
        white-space: nowrap;
    }

    &__road {
        min-width: 0;
        font-size: 15px;
        color: $screen-text-muted;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    &__time {
        font-size: 15px;
        color: $screen-text-dark;
        text-align: right;
        white-space: nowrap;
    }
}
</style>
