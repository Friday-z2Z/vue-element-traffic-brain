<template>
    <ScreenModule hide-icon title="运输类型构成" fill class="pipeline-transport-composition">
        <div class="pipeline-transport-composition__body">
            <div class="pipeline-transport-composition__chart-wrap">
                <Pie3DChart :data="viewTypes" :distance="130" unit="" />
                <div class="pipeline-transport-composition__chart-center">
                    <strong>{{ formattedTotal }}<em>万吨</em></strong>
                    <span>合计</span>
                </div>
            </div>
            <div class="pipeline-transport-composition__legend">
                <div v-for="item in viewTypes" :key="item.name" class="pipeline-transport-composition__legend-item">
                    <i :style="{ background: item.color }" />
                    <span class="pipeline-transport-composition__legend-name">{{ item.name }}</span>
                    <strong class="pipeline-transport-composition__legend-value">{{ item.value }}万吨</strong>
                    <span class="pipeline-transport-composition__legend-percent">{{ item.percent }}%</span>
                </div>
            </div>
        </div>
    </ScreenModule>
</template>

<script>
import industryRecords from '../../industry/records'
import { ScreenModule } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { total, types } from './data'

export default {
    name: 'PipelineTransportComposition',
    components: { ScreenModule, Pie3DChart },
    mixins: [industryRecords],
    computed: {
        viewTypes() {
            return this.shell(types)
        },
        formattedTotal() {
            return this.industryEmpty ? '0' : total.toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
