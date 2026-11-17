<template>
    <div class="port-structure">
        <!-- 重点结构物概览 -->
        <section class="port-structure__section port-structure__section--overview">
            <div class="port-structure__overview-grid">
                <div
                    v-for="item in overview"
                    :key="item.key"
                    :class="['port-structure__overview-item', { 'is-orange': item.tone === 'orange' }]"
                >
                    <div class="port-structure__overview-value">
                        {{ item.value }}<em>{{ item.unit }}</em>
                    </div>
                    <span class="port-structure__overview-label">{{ item.label }}</span>
                </div>
            </div>
        </section>

        <!-- 跨航桥梁·按航道等级 -->
        <section class="port-structure__section port-structure__section--grade">
            <div class="port-structure__head">
                <span class="port-structure__title">
                    <i class="port-structure__diamond" />跨航桥梁·按航道等级
                </span>
                <span class="port-structure__chip">单位 <em>座</em></span>
            </div>
            <div class="port-structure__grade-body">
                <div class="port-structure__chart">
                    <Pie3DChart :data="bridgeGrades" :distance="125" />
                    <div class="port-structure__chart-center">
                        <strong>324</strong>
                        <span>座</span>
                    </div>
                </div>
                <ul class="port-structure__legend">
                    <li v-for="item in bridgeGrades" :key="item.name" class="port-structure__legend-item">
                        <i class="port-structure__dot" :style="{ backgroundColor: item.color }" />
                        <span class="port-structure__legend-name">{{ item.name }}</span>
                        <span class="port-structure__legend-value">{{ formatNumber(item.value) }}</span>
                        <span class="port-structure__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </section>

        <!-- 主要通航水域桥区一览 -->
        <section class="port-structure__section port-structure__section--water">
            <div class="port-structure__head">
                <span class="port-structure__title">
                    <i class="port-structure__diamond" />主要通航水域桥区一览
                </span>
                <span class="port-structure__chip">单位 <em>座</em></span>
            </div>
            <div class="port-structure__table">
                <div class="port-structure__table-head">
                    <span>通航水域</span>
                    <span>航道等级</span>
                    <span>跨航桥梁</span>
                    <span>其中限制性</span>
                </div>
                <div v-for="row in waterways" :key="row.name" class="port-structure__table-row">
                    <span>{{ row.name }}</span>
                    <span>{{ row.grade }}</span>
                    <span>{{ row.bridge }}</span>
                    <span>{{ row.limit }}</span>
                </div>
            </div>
        </section>

        <!-- 行政区划里程分布 TOP5 -->
        <section class="port-structure__section port-structure__section--top">
            <div class="port-structure__head">
                <span class="port-structure__title">
                    <i class="port-structure__diamond" />行政区划里程分布TOP5
                </span>
            </div>
            <ul class="port-structure__top-list">
                <li v-for="(item, index) in top5" :key="item.name" class="port-structure__top-item">
                    <span :class="['port-structure__top-badge', `is-${item.tone}`]">NO.{{ index + 1 }}</span>
                    <span class="port-structure__top-name">{{ item.name }}</span>
                    <span class="port-structure__top-track">
                        <i :style="{ width: `${item.width}%` }" />
                    </span>
                    <span class="port-structure__top-value">{{ item.value }}</span>
                </li>
            </ul>
        </section>
    </div>
</template>

<script>
import Pie3DChart from '../../Pie3DChart'
import { formatNumber } from '../../overview'
import { structureOverview, bridgeGrades, waterways, portTop5 } from './structure'

export default {
    name: 'PortStructure',
    components: { Pie3DChart },
    data() {
        return {
            overview: structureOverview,
            bridgeGrades,
            waterways,
            top5: portTop5
        }
    },
    methods: { formatNumber }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
