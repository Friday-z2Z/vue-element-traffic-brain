<template>
    <div class="inspection-content">
        <OverviewSegmenter v-model="roadType" :options="roadTypes" />

        <section class="inspection-content__section">
            <div class="inspection-content__section-head">
                <span class="inspection-content__section-title">
                    <i class="inspection-content__diamond" />路况技术指标
                </span>
            </div>
            <div class="inspection-content__indicators">
                <div
                    v-for="item in data.indicators"
                    :key="item.key"
                    class="inspection-content__indicator"
                    :style="{ '--indicator-accent': item.accent }"
                >
                    <div class="inspection-content__indicator-value">
                        {{ displayValue(item.value) }}
                    </div>
                    <div class="inspection-content__indicator-name">{{ item.code }}（{{ item.name }}）</div>
                    <div
                        v-if="item.change"
                        :class="['inspection-content__indicator-trend', `is-${item.trend}`]"
                    >
                        {{ item.trend === 'up' ? '↑' : '↓' }}{{ item.change }} 较上年
                    </div>
                </div>
            </div>
        </section>

        <section class="inspection-content__section">
            <div class="inspection-content__section-head">
                <span class="inspection-content__section-title">
                    <i class="inspection-content__diamond" />道路优良率
                </span>
            </div>
            <div class="inspection-content__excellence">
                <div class="inspection-content__gauge">
                    <vue-ellipse-progress
                        :progress="Number(data.excellence.value) || 0"
                        line-mode="out 5"
                        :size="140"
                        :thickness="8"
                        :empty-thickness="2"
                        :angle="0"
                        half
                        color="#0088ff"
                        empty-color="rgba(0,136,255,0.2)"
                        line="butt"
                        dash="strict 80 0.5"
                        :legend="true"
                        :font-size="'1rem'"
                        font-color="#0088ff"
                    >
                        <template v-slot:default>
                            <span class="inspection-content__gauge-value">
                                {{ displayValue(data.excellence.value) }}<em v-if="data.excellence.value !== '' && data.excellence.value != null">%</em>
                            </span>
                        </template>
                        <template #legend-caption>
                            <span class="inspection-content__gauge-caption">道路优良率</span>
                        </template>
                    </vue-ellipse-progress>
                </div>
                <div v-if="data.excellence.yoy" class="inspection-content__excellence-yoy">
                    <span>同比去年</span>
                    <strong>{{ data.excellence.yoy }}</strong>
                </div>
            </div>
        </section>

        <section class="inspection-content__section inspection-content__section--bridge">
            <div class="inspection-content__section-head">
                <span class="inspection-content__section-title">
                    <i class="inspection-content__diamond" />桥梁检测情况
                </span>
            </div>
            <div class="inspection-content__bridge-meta">
                数据周期：{{ displayValue(data.bridge.period) }}<span class="inspection-content__sep">|</span>上次更新：{{ displayValue(data.bridge.updated) }}
            </div>
            <div class="inspection-content__bridge-stats">
                <div
                    v-for="item in data.bridge.stats"
                    :key="item.key"
                    :class="['inspection-content__bridge-stat', `is-${item.theme}`]"
                >
                    <span class="inspection-content__bridge-stat-label">{{ item.label }}</span>
                    <span class="inspection-content__bridge-stat-value">
                        {{ displayValue(item.value) }}<em v-if="item.value !== '' && item.value != null">{{ item.unit }}</em>
                    </span>
                </div>
            </div>
            <div class="inspection-content__bridge-table">
                <div class="inspection-content__table-head">
                    <span>序号</span><span>路线名称</span><span>桥梁名称</span><span>检测类型</span><span>状态</span>
                </div>
                <div class="inspection-content__table-body">
                    <div
                        v-for="row in data.bridge.rows"
                        :key="row.no"
                        class="inspection-content__table-row"
                    >
                        <span class="inspection-content__table-no">{{ row.no }}</span>
                        <span class="inspection-content__table-route">{{ displayValue(row.route) }}</span>
                        <span class="inspection-content__table-bridge">{{ displayValue(row.bridge) }}</span>
                        <span class="inspection-content__table-type">{{ displayValue(row.type) }}</span>
                        <span class="inspection-content__status">{{ displayValue(row.status) }}</span>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import OverviewSegmenter from '../../../ProjectOnline/components/OverviewSegmenter'
import { getMaintenanceOverview, getBridgePlansList } from '@/api/facilityManager/inspectionContent'
import { displayValue } from '../FacilityOverview/constants'
import {
    roadTypes,
    buildIndicators,
    buildExcellence,
    buildBridgeStats,
    buildBridgeRows
} from './inspection'
// 接口：GET /v1/link/maintenance/overview（路况指标 + roadAssessments 优良率 + bridgePlans 检测统计）
//       GET /v1/link/bridge-plans（桥梁检测列表，按 roadType 过滤）
export default {
    name: 'InspectionContent',
    components: { OverviewSegmenter },
    props: {
        // 顶部区县下拉选中的编码，透传给巡检养护接口
        regionCode: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            roadType: 'expressway',
            roadTypes,
            overviewVersion: 0,
            roadConditionVersion: 0,
            bridgeVersion: 0,
            // 初始骨架：卡片/文案保留，数值置空，接口无数据时模块不消失
            viewData: {
                indicators: buildIndicators(null, null),
                excellence: buildExcellence(null),
                bridge: {
                    period: '',
                    updated: '',
                    stats: buildBridgeStats(null),
                    rows: []
                }
            }
        }
    },
    computed: {
        data() {
            return this.viewData
        }
    },
    watch: {
        roadType() {
            // maintenance/overview 支持 roadType，会透传给 inspections/roadAssessments/bridgePlans
            this.fetchOverview()
            this.fetchRoadCondition()
            this.fetchBridgeRows()
        },
        regionCode() {
            this.fetchOverview()
            this.fetchBridgeRows()
        }
    },
    created() {
        this.fetchOverview()
        this.fetchRoadCondition()
        this.fetchBridgeRows()
    },
    methods: {
        displayValue,
        fetchOverview() {
            const version = ++this.overviewVersion
            getMaintenanceOverview({
                regionCode: this.regionCode || undefined,
                roadType: this.roadType
            }).then((res) => {
                if (version !== this.overviewVersion) return
                const data = res.data || {}
                const bridge = this.viewData.bridge
                bridge.stats = buildBridgeStats(data.bridgePlans)
                // 周期为查询范围，不代表来源报表的数据周期。
                bridge.period = (data.statisticalPeriod && data.statisticalPeriod.label) || ''
                bridge.updated = (res.meta && res.meta.asOfDate) || ''
            }).catch(() => {})
        },
        fetchRoadCondition() {
            const version = ++this.roadConditionVersion
            getMaintenanceOverview({ roadType: this.roadType }).then((res) => {
                if (version !== this.roadConditionVersion) return
                const data = res.data || {}
                this.viewData.indicators = buildIndicators(data.overview, data.indexChangePoints)
                this.viewData.excellence = buildExcellence(data.roadAssessments)
            }).catch(() => {
                if (version === this.roadConditionVersion) {
                    this.viewData.indicators = buildIndicators(null, null)
                    this.viewData.excellence = buildExcellence(null)
                }
            })
        },
        fetchBridgeRows() {
            const version = ++this.bridgeVersion
            getBridgePlansList({
                page: 1,
                pageSize: 10,
                regionCode: this.regionCode || undefined,
                roadType: this.roadType
            }).then((res) => {
                if (version !== this.bridgeVersion) return
                const data = res.data || {}
                this.viewData.bridge.rows = buildBridgeRows(data.list)
            }).catch(() => {})
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
