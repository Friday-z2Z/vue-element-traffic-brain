<template>
    <ScreenPanel class="coding-overview" title="企业赋码总览">
        <Empty v-if="!hasData" auto icon-hide description="暂无赋码数据" />

        <template v-else>
            <div class="coding-overview__chart">
                <Pie3DChart :data="pieData" :distance="125" unit="家" />
                <div class="coding-overview__chart-center">
                    <strong>{{ currentData.center }}</strong>
                    <span>红黄码占比</span>
                </div>
            </div>

            <div class="coding-overview__stats">
                <div v-for="item in stats" :key="item.key" class="coding-overview__stat">
                    <div class="coding-overview__stat-label">{{ item.label }}</div>
                    <div class="coding-overview__stat-value">
                        <strong>{{ item.value }}</strong>
                        <span v-if="item.unit" class="coding-overview__stat-unit">{{ item.unit }}</span>
                        <span v-if="item.extra" :class="['coding-overview__stat-extra', `is-${item.key}`]">{{ item.extra }}</span>
                    </div>
                </div>
            </div>
        </template>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import Empty from '@/components/Empty'

export default {
    name: 'CodingOverviewPanel',
    components: { ScreenPanel, Pie3DChart, Empty },
    props: {
        // 接口数据：{ pie: [{ name, value, color }], center, stats }，null 表示接口不可用
        data: {
            type: Object,
            default: null
        }
    },
    computed: {
        currentData() {
            return this.data || {}
        },
        hasData() {
            return Boolean(this.data && this.data.pie && this.data.pie.some(item => Number(item.value) > 0))
        },
        pieData() {
            return (this.data && this.data.pie) || []
        },
        stats() {
            return (this.data && this.data.stats) || []
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
