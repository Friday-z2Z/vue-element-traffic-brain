<template>
    <div class="port-structure">
        <!-- 船闸与待泊区概览 -->
        <section class="port-structure__section port-structure__section--overview">
            <div class="port-structure__overview-grid">
                <div
                    v-for="item in overview"
                    :key="item.key"
                    :class="['port-structure__overview-item', { 'is-red': item.tone === 'red' }]"
                >
                    <div class="port-structure__overview-value">
                        {{ item.value }}<em>{{ item.unit }}</em>
                    </div>
                    <span class="port-structure__overview-label">{{ item.label }}</span>
                </div>
            </div>
        </section>

        <!-- 船闸运行情况 -->
        <section class="port-structure__section port-structure__section--lock">
            <div class="port-structure__head">
                <span class="port-structure__title">
                    <i class="port-structure__diamond" />船闸运行情况
                </span>
                <span class="port-structure__chip">杭甬运河宁波段</span>
            </div>
            <el-scrollbar class="port-structure__lock-list" wrap-class="scrollbar-wrapper">
                <div v-for="lock in shipLocks" :key="lock.code" class="port-structure__lock-item">
                    <div class="port-structure__lock-main">
                        <span class="port-structure__lock-name">{{ lock.name }}</span>
                        <em class="port-structure__lock-grade">{{ lock.grade }}</em>
                        <span class="port-structure__lock-status"><i />{{ lock.status }}</span>
                    </div>
                    <div class="port-structure__lock-location">{{ lock.location }}</div>
                    <div class="port-structure__lock-meta">
                        <span>闸室尺度m:<em>{{ lock.chamber }}</em></span>
                        <span>建成年份:<em>{{ lock.builtYear }}</em></span>
                        <span>最近检修:<em>{{ lock.lastRepair }}</em></span>
                    </div>
                </div>
            </el-scrollbar>
        </section>

        <!-- 待泊区·区县分布 -->
        <section class="port-structure__section port-structure__section--berth">
            <div class="port-structure__head">
                <span class="port-structure__title">
                    <i class="port-structure__diamond" />待泊区·区县分布
                </span>
                <span class="port-structure__chip">点击区县查看清单</span>
            </div>
            <div class="port-structure__berth-body">
                <div class="port-structure__chart">
                    <Pie3DChart :data="berthAreas" :distance="145" unit="" />
                    <div class="port-structure__chart-center">
                        <strong>2<em>处</em></strong>
                        <span>待泊区</span>
                    </div>
                </div>
                <ul class="port-structure__legend">
                    <li v-for="item in berthAreas" :key="item.name" class="port-structure__legend-item">
                        <i class="port-structure__dot" :style="{ backgroundColor: item.color }" />
                        <span class="port-structure__legend-text">
                            <span class="port-structure__legend-name">{{ item.name }}</span>
                            <span class="port-structure__legend-detail">{{ item.detail }}</span>
                        </span>
                        <span class="port-structure__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </section>
    </div>
</template>

<script>
import Pie3DChart from '../../Pie3DChart'
import { structureOverview, shipLocks, berthAreas } from './structure'

export default {
    name: 'PortStructure',
    components: { Pie3DChart },
    data() {
        return {
            overview: structureOverview,
            shipLocks,
            berthAreas
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
