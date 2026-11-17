<template>
    <div class="inspection-content">
        <OverviewSegmenter v-model="roadType" :options="roadTypes" />

        <section class="inspection-content__section">
            <div class="inspection-content__section-head">
                <span class="inspection-content__section-title">
                    <i class="inspection-content__diamond" />路况技术指标
                </span>
                <span class="inspection-content__chip">高速公路</span>
            </div>
            <div class="inspection-content__indicators">
                <div
                    v-for="item in data.indicators"
                    :key="item.key"
                    class="inspection-content__indicator"
                    :style="{ '--indicator-accent': item.accent }"
                >
                    <div class="inspection-content__indicator-value">
                        {{ item.value }}
                    </div>
                    <div class="inspection-content__indicator-name">{{ item.code }}（{{ item.name }}）</div>
                    <div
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
                        :progress="data.excellence.value"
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
                                {{ data.excellence.value }}<em>%</em>
                            </span>
                        </template>
                        <template #legend-caption>
                            <span class="inspection-content__gauge-caption">道路优良率</span>
                        </template>
                    </vue-ellipse-progress>
                </div>
                <div class="inspection-content__excellence-yoy">
                    <span>同比去年</span>
                    <strong>↑ {{ data.excellence.yoy }}</strong>
                </div>
            </div>
        </section>

        <section class="inspection-content__section inspection-content__section--bridge">
            <div class="inspection-content__section-head">
                <span class="inspection-content__section-title">
                    <i class="inspection-content__diamond" />桥梁检测情况
                </span>
                <span class="inspection-content__chip">全市口径</span>
            </div>
            <div class="inspection-content__bridge-meta">
                数据周期：{{ data.bridge.period }}<span class="inspection-content__sep">|</span>上次更新：{{ data.bridge.updated }}
            </div>
            <div class="inspection-content__bridge-stats">
                <div
                    v-for="item in data.bridge.stats"
                    :key="item.key"
                    :class="['inspection-content__bridge-stat', `is-${item.theme}`]"
                >
                    <span class="inspection-content__bridge-stat-label">{{ item.label }}</span>
                    <span class="inspection-content__bridge-stat-value">
                        {{ item.value }}<em>{{ item.unit }}</em>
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
                        <span class="inspection-content__table-route">{{ row.route }}</span>
                        <span class="inspection-content__table-bridge">{{ row.bridge }}</span>
                        <span class="inspection-content__table-type">{{ row.type }}</span>
                        <span class="inspection-content__status">{{ row.status }}</span>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import OverviewSegmenter from '../../../ProjectOnline/components/OverviewSegmenter'
import { roadTypes, inspectionData } from './inspection'

export default {
    name: 'InspectionContent',
    components: { OverviewSegmenter },
    data() {
        return {
            roadType: 'expressway',
            roadTypes
        }
    },
    computed: {
        data() {
            return inspectionData[this.roadType] || inspectionData.expressway
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
