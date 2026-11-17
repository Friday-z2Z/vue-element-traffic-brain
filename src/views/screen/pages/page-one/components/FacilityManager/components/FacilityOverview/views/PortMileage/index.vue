<template>
    <div class="port-mileage">
        <!-- 水路港航里程概览 -->
        <section class="port-mileage__section port-mileage__section--overview">
            <div class="port-mileage__head">
                <span class="port-mileage__title">
                    <i class="port-mileage__diamond" />水路港航里程概览
                </span>
                <span class="port-mileage__chip">单位：km</span>
            </div>
            <div class="port-mileage__overview-grid">
                <div
                    v-for="item in portOverview"
                    :key="item.key"
                    class="port-mileage__overview-item"
                >
                    <div class="port-mileage__overview-value">
                        {{ item.value }}<em>{{ item.unit }}</em>
                    </div>
                    <span class="port-mileage__overview-label">{{ item.label }}</span>
                </div>
            </div>
        </section>

        <!-- 航道等级里程分布 -->
        <section class="port-mileage__section port-mileage__section--grade">
            <div class="port-mileage__head">
                <span class="port-mileage__title">
                    <i class="port-mileage__diamond" />航道等级里程分布
                </span>
                <span class="port-mileage__chip">单位：km</span>
            </div>
            <div class="port-mileage__grade-body">
                <div class="port-mileage__chart">
                    <Pie3DChart :data="channelGrades" :distance="180" />
                    <div class="port-mileage__chart-center">
                        <strong>1,247</strong>
                        <span>总里程(km)</span>
                    </div>
                </div>
                <ul class="port-mileage__legend">
                    <li v-for="item in channelGrades" :key="item.name" class="port-mileage__legend-item">
                        <i class="port-mileage__dot" :style="{ backgroundColor: item.color }" />
                        <span class="port-mileage__legend-name">{{ item.name }}</span>
                        <span class="port-mileage__legend-value">{{ item.value }}</span>
                        <span class="port-mileage__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </section>

        <!-- 行政区划里程分布 TOP5 -->
        <section class="port-mileage__section port-mileage__section--top">
            <div class="port-mileage__head">
                <span class="port-mileage__title">
                    <i class="port-mileage__diamond" />行政区划里程分布TOP5
                </span>
            </div>
            <ul class="port-mileage__top-list">
                <li v-for="(item, index) in portTop5" :key="item.name" class="port-mileage__top-item">
                    <span :class="['port-mileage__top-badge', `is-${item.tone}`]">NO.{{ index + 1 }}</span>
                    <span class="port-mileage__top-name">{{ item.name }}</span>
                    <span class="port-mileage__top-track">
                        <i :style="{ width: `${item.width}%` }" />
                    </span>
                    <span class="port-mileage__top-value">{{ item.value }}</span>
                </li>
            </ul>
        </section>
    </div>
</template>

<script>
import Pie3DChart from '../../Pie3DChart'
import { portOverview, channelGrades, portTop5 } from './portMileage'

export default {
    name: 'PortMileage',
    components: { Pie3DChart },
    data() {
        return {
            portOverview,
            channelGrades,
            portTop5
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
