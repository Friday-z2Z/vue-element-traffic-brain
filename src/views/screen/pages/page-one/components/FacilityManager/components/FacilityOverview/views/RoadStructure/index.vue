<template>
    <div class="road-structure">
        <!-- 重点结构物概况 -->
        <section class="road-structure__section road-structure__section--overview">
            <div class="road-structure__head">
                <span class="road-structure__title">
                    <i class="road-structure__diamond" />重点结构物概况
                </span>
                <span class="road-structure__chip">公路口径</span>
            </div>
            <div class="road-structure__overview-grid">
                <div
                    v-for="item in structureOverview"
                    :key="item.key"
                    class="road-structure__overview-item"
                >
                    <div class="road-structure__overview-value">
                        {{ item.value }}<em>{{ item.unit }}</em>
                    </div>
                    <span class="road-structure__overview-label">{{ item.label }}</span>
                    <span class="road-structure__overview-focus">
                        <img :src="item.icon" alt="">{{ item.focus }}
                    </span>
                </div>
            </div>
        </section>

        <!-- 技术状况等级分布：桥梁 / 隧道 / 边坡 -->
        <section class="road-structure__section road-structure__section--grade">
            <div class="road-structure__head">
                <span class="road-structure__title">
                    <i class="road-structure__diamond" />技术状况等级分布
                </span>
                <span class="road-structure__chip road-structure__chip--blue">一类最优 → 五类最差</span>
            </div>

            <div
                v-for="section in structureSections"
                :key="section.key"
                class="road-structure__grade-item"
            >
                <div class="road-structure__grade-head">
                    <span class="road-structure__grade-name">{{ section.title }}</span>
                    <span class="road-structure__grade-total">共 {{ section.total }} {{ section.unit }}</span>
                </div>
                <div class="road-structure__grade-body">
                    <div class="road-structure__chart">
                        <Pie3DChart :data="section.data" :distance="130" />
                        <div class="road-structure__chart-center">
                            <strong>{{ section.total }}</strong>
                            <span>{{ section.unit }}</span>
                        </div>
                    </div>
                    <ul class="road-structure__legend">
                        <li v-for="item in section.data" :key="item.name" class="road-structure__legend-item">
                            <i class="road-structure__dot" :style="{ backgroundColor: item.color }" />
                            <span class="road-structure__legend-name">{{ item.name }}</span>
                            <span class="road-structure__legend-value">{{ item.value }}</span>
                            <span class="road-structure__legend-percent">{{ item.percent }}%</span>
                        </li>
                    </ul>
                </div>
                <div class="road-structure__grade-foot">
                    <span>{{ section.gradeLabel }}</span>
                    <span class="road-structure__grade-summary">
                        <strong>{{ section.gradeValue }}</strong>
                        <em>{{ section.gradePercent }}</em>
                    </span>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import Pie3DChart from '../../Pie3DChart'
import { structureOverview, structureSections } from './structure'

export default {
    name: 'RoadStructure',
    components: { Pie3DChart },
    data() {
        return {
            structureOverview,
            structureSections
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
