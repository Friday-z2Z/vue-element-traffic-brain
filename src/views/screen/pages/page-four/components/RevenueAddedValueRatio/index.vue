<template>
    <div class="revenue-added-value-ratio">
        <div v-for="item in viewGroups" :key="item.label" class="revenue-added-value-ratio__group">
            <div class="revenue-added-value-ratio__group-title">{{ item.label + '占比' }}</div>
            <div class="revenue-added-value-ratio__group-body">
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
        <IndustryDrill
            :visible.sync="drillVisible"
            title="营收与增加值占比"
            subtitle="排名与区域对比"
            :tabs="drillTabs"
        />
    </div>
</template>

<script>
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { clearValues } from '../../industry/present'
import IndustryDrill from '../IndustryDrill'
import { addedValueRatio, drillTabs, revenueRatio } from './data'

export default {
    name: 'RevenueAddedValueRatio',
    components: { Pie3DChart, IndustryDrill },
    props: {
        groups: { type: Array, default: null }
    },
    data() {
        return {
            drillVisible: false,
            drillTabs
        }
    },
    computed: {
        viewGroups() {
            if (Array.isArray(this.groups) && this.groups.length) return this.groups
            return clearValues([revenueRatio, addedValueRatio])
        }
    },
    methods: {
        openDrill() {
            this.drillVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
