<template>
    <div class="revenue-added-value-ratio">
        <div class="revenue-added-value-ratio__chart-wrap">
            <Pie3DChart :data="view.pie" :distance="176" unit="" />
            <div class="revenue-added-value-ratio__chart-center">
                <strong>{{ view.total }}<em>{{ view.unit }}</em></strong>
                <span>{{ view.label }}</span>
            </div>
        </div>
        <div class="revenue-added-value-ratio__legend">
            <div v-for="(row, index) in view.pie" :key="row.name + index" class="revenue-added-value-ratio__legend-item">
                <i :style="{ background: row.color }" />
                <span>{{ row.name }}</span>
                <strong>{{ row.percent }}</strong>
            </div>
        </div>
        <IndustryDrill
            :visible.sync="drillVisible"
            :title="title"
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
        groups: { type: Array, default: null },
        kind: { type: String, default: '营收' },
        title: { type: String, default: '营收占比' }
    },
    data() {
        return {
            drillVisible: false,
            drillTabs
        }
    },
    computed: {
        view() {
            const list = Array.isArray(this.groups) ? this.groups : []
            const hit = list.find(item => item && item.label === this.kind) ||
                (this.kind === '增加值' ? list[1] : list[0])
            if (hit && Array.isArray(hit.pie) && hit.pie.length) return hit
            const fallback = this.kind === '增加值' ? addedValueRatio : revenueRatio
            return clearValues(fallback)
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
