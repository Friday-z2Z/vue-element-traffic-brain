<template>
    <ScreenPanel title="安全预警总览" fill class="safety-warning">
        <template #extra>
            <ScreenFilterBar>
                <el-select v-model="period" size="mini" popper-class="screen-select-dropdown" class="safety-warning__period">
                    <el-option label="近7天" value="week" />
                    <el-option label="近30天" value="month" />
                </el-select>
            </ScreenFilterBar>
        </template>

        <div class="safety-warning__stats">
            <div
                v-for="item in stats"
                :key="item.key"
                :class="['safety-warning__stat', `is-${item.tone}`]"
            >
                <span class="safety-warning__stat-label">{{ item.label }}</span>
                <div class="safety-warning__stat-value">
                    {{ item.value }}<em>{{ item.unit }}</em>
                </div>
            </div>
        </div>

        <section class="safety-warning__split">
            <div class="safety-warning__split-head">
                <span class="safety-warning__split-title"><i />按方案两类拆分</span>
                <span class="safety-warning__split-note">经营资质 <b>4</b> 项 <i /> 违规营运 <b>4</b> 项</span>
            </div>

            <div class="safety-warning__split-body">
                <div class="safety-warning__chart">
                    <Pie3DChart :data="types" :distance="125" unit="" />
                    <div class="safety-warning__chart-center">
                        <strong>{{ total }}</strong>
                        <span>预警总数</span>
                    </div>
                </div>

                <ul class="safety-warning__legend">
                    <li v-for="item in types" :key="item.name">
                        <i class="safety-warning__dot" :style="{ backgroundColor: item.color }" />
                        <span class="safety-warning__legend-name">{{ item.name }}</span>
                        <em>{{ item.value }}起</em>
                        <span class="safety-warning__legend-percent">{{ item.percent }}</span>
                    </li>
                </ul>
            </div>
        </section>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenFilterBar } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { warningStats, warningTotal, warningTypes } from './data'

export default {
    name: 'SafetyWarning',
    components: { ScreenPanel, ScreenFilterBar, Pie3DChart },
    data() {
        return {
            period: 'week',
            stats: warningStats,
            total: warningTotal,
            types: warningTypes
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
