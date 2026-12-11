<template>
    <ScreenModule :title="data.formatTitle">
        <div v-loading="loading" class="format-analysis__body">
            <template v-if="data.format.length">
                <div class="format-analysis__chart-wrap">
                    <Pie3DChart :data="chartData" :distance="135" unit="" />
                    <div class="format-analysis__center">
                        <strong>{{ data.total }}</strong>
                        <span>{{ data.categoryLabel }}</span>
                    </div>
                </div>

                <ul class="format-analysis__legend">
                    <li v-for="item in data.format" :key="item.name">
                        <i class="format-analysis__dot" :style="{ backgroundColor: item.color }" />
                        <span class="format-analysis__name">{{ item.name }}</span>
                        <em>{{ item.value }}</em>
                        <span class="format-analysis__percent">{{ item.percent }}</span>
                    </li>
                </ul>
            </template>
            <Empty v-else icon-hide auto class="u-flex-fill-important" />
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import Empty from '@/components/Empty'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'

export default {
    name: 'FormatAnalysis',
    components: { ScreenModule, Empty, Pie3DChart },
    props: {
        data: {
            type: Object,
            required: true
        },
        loading: {
            type: Boolean,
            required: true,
            default: true
        }
    },
    computed: {
        // 3D 饼图绘制用数值（rawValue），图例展示文案见 data.format 的 value/percent
        chartData() {
            return this.data.format.map(item => ({
                name: item.name,
                value: item.rawValue,
                color: item.color
            }))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
