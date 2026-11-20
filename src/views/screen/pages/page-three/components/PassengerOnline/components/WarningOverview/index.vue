<template>
    <div class="warning-overview">
        <div class="warning-overview__stats">
            <div
                v-for="item in warningStats"
                :key="item.key"
                :class="['warning-overview__stat', `is-${item.tone}`, { 'is-active': item.active }]"
            >
                <span class="warning-overview__stat-label">{{ item.label }}</span>
                <div class="warning-overview__stat-value">
                    {{ item.value }}<em>{{ item.unit }}</em>
                </div>
            </div>
        </div>

        <section class="warning-overview__types">
            <div class="warning-overview__types-head">
                <span class="warning-overview__types-title">
                    <i />预警种类占比
                </span>
                <span class="warning-overview__types-hint">点击扇区查看该类事件</span>
            </div>

            <div class="warning-overview__types-body">
                <div class="warning-overview__chart">
                    <Pie3DChart :data="warningTypes" :distance="125" unit="" />
                    <div class="warning-overview__chart-center">
                        <strong>{{ warningTotal }}</strong>
                        <span>预警总数</span>
                    </div>
                </div>

                <el-scrollbar class="warning-overview__legend-scroll" wrap-class="scrollbar-wrapper">
                    <ul class="warning-overview__legend">
                        <li v-for="item in warningTypes" :key="item.name">
                            <i :style="{ backgroundColor: item.color }" />
                            <span class="warning-overview__legend-name">{{ item.name }}</span>
                            <em>{{ item.value }}起</em>
                        </li>
                    </ul>
                </el-scrollbar>
            </div>
        </section>
    </div>
</template>

<script>
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { warningTotal, warningStats, warningTypes } from './warning'

export default {
    name: 'WarningOverview',
    components: { Pie3DChart },
    data() {
        return {
            warningTotal,
            warningStats,
            warningTypes
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
