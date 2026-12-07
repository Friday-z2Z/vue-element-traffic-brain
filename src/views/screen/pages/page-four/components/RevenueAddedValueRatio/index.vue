<template>
    <div class="revenue-added-value-ratio">
        <div v-for="item in groups" :key="item.label" class="revenue-added-value-ratio__group">
            <div class="revenue-added-value-ratio__chart-wrap">
                <Pie3DChart :data="item.pie" :distance="130" unit="" />
                <div class="revenue-added-value-ratio__chart-center">
                    <strong>{{ item.total }}<em>{{ item.unit }}</em></strong>
                    <span>{{ item.label }}</span>
                </div>
            </div>

            <div class="revenue-added-value-ratio__legend">
                <div v-for="row in item.pie" :key="row.name + row.percent" class="revenue-added-value-ratio__legend-item">
                    <i :style="{ background: row.color }" />
                    <span>{{ row.name }}</span>
                    <strong>{{ row.percent }}</strong>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { addedValueRatio, revenueRatio } from './data'

export default {
    name: 'RevenueAddedValueRatio',
    components: { Pie3DChart },
    data() {
        return {
            groups: [revenueRatio, addedValueRatio]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
