<template>
    <ScreenModule title="业态分析">
        <div class="format-analysis__body">
            <div class="format-analysis__chart-wrap">
                <Pie3DChart :data="chartData" :distance="135" unit="" />
                <div class="format-analysis__center">
                    <strong>{{ data.total }}</strong>
                    <span>{{ label }}</span>
                </div>
            </div>

            <ul class="format-analysis__legend">
                <li v-for="item in data.format" :key="item.name" @click="$emit('select', item.name)">
                    <i class="format-analysis__dot" :style="{ backgroundColor: item.color }" />
                    <span class="format-analysis__name">{{ item.name }}</span>
                    <em>{{ item.value }}</em>
                    <span class="format-analysis__percent">{{ item.percent }}{{ item.percent === '-' ? '' : '%' }}</span>
                </li>
            </ul>
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'

export default {
    name: 'FormatAnalysis',
    components: { ScreenModule, Pie3DChart },
    props: {
        data: {
            type: Object,
            required: true
        },
        label: {
            type: String,
            default: '从业人员'
        }
    },
    computed: {
        chartData() {
            return this.data.format.map(item => ({
                name: item.name,
                value: item.value,
                color: item.color
            }))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
