<template>
    <div class="warning-district">
        <div class="warning-district__top">
            <div class="warning-district__chart">
                <Pie3DChart :data="pie" :distance="100" unit="条" />
                <div class="warning-district__chart-center">
                    <strong>{{ total }}</strong>
                    <span>预警总数</span>
                </div>
            </div>

            <div class="warning-district__legend">
                <div v-for="item in pie" :key="item.name" class="warning-district__legend-item">
                    <i class="warning-district__legend-dot" :style="{ background: item.color }" />
                    <span class="warning-district__legend-name">{{ item.name }}</span>
                    <strong class="warning-district__legend-count">{{ item.value }}条</strong>
                    <span class="warning-district__legend-percent">{{ item.percent }}</span>
                </div>
            </div>
        </div>

        <div class="warning-district__section">
            <div class="warning-district__section-title">
                <i class="warning-district__diamond" />
                <span>预警企业注册地划分</span>
            </div>
            <span class="warning-district__section-unit">涉及企业/家</span>
        </div>

        <div class="warning-district__districts">
            <div
                v-for="item in districts"
                :key="item.name"
                :class="['warning-district__district', { 'is-active': active === item.name }]"
                :title="`${item.name} · 涉及企业 ${item.count} 家`"
                @click="select(item.name)"
            >
                <span>{{ item.name }}</span>
                <strong>{{ item.count }}<span class="warning-district__district-unit">家</span></strong>
            </div>
        </div>

        <div class="warning-district__hint">同一企业只计1家  点击方块与地图联动筛选</div>
    </div>
</template>

<script>
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'

export default {
    name: 'WarningDistrictPanel',
    components: { Pie3DChart },
    props: {
        // 当前选中的区县（已去后缀），空串表示全市；点击方块时与地图联动
        active: {
            type: String,
            default: ''
        },
        // 接口数据 { total, pie, districts }，null 表示接口不可用（显示空，不回落演示数据）
        source: {
            type: Object,
            default: null
        }
    },
    computed: {
        total() {
            return (this.source && this.source.total) || 0
        },
        pie() {
            return (this.source && this.source.pie) || []
        },
        districts() {
            return (this.source && this.source.districts) || []
        }
    },
    methods: {
        // 点击区县方块：选中该区县，再次点击取消（与底部「区县预警数」横条同一口径）
        select(name) {
            this.$emit('select', this.active === name ? '' : name)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
