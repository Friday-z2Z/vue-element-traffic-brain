<template>
    <ScreenModule title="业态分析">
        <div class="format-analysis__body">
            <div class="format-analysis__chart-wrap">
                <Pie3DChart :data="chartData" :distance="135" unit="" @click="$emit('select', $event.name)" />
                <div class="format-analysis__center">
                    <strong>{{ data.total }}</strong>
                    <span>{{ label }}</span>
                </div>
            </div>

            <ul :class="['format-analysis__legend', { 'is-vehicle': isVehicle }]">
                <li v-if="isVehicle" class="format-analysis__head"><span>类型</span><span>总数</span><span>今日活跃</span></li>
                <li v-for="item in data.format" :key="item.key || item.name" @click="$emit('select', item.name)">
                    <i class="format-analysis__dot" :style="{ backgroundColor: item.color }" />
                    <span class="format-analysis__name">{{ item.name }}</span>
                    <em>{{ item.value }}</em>
                    <button v-if="isVehicle" type="button" class="format-analysis__active" @click.stop="$emit('active', item)">{{ activeText(item.key) }}</button>
                    <span v-else class="format-analysis__percent">{{ item.percent }}{{ item.percent === '-' ? '' : '%' }}</span>
                </li>
            </ul>
        </div>
        <div v-if="isVehicle && activityError" class="format-analysis__error">活跃数据接口不可用</div>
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
        },
        isVehicle: { type: Boolean, default: false },
        activeCounts: { type: Object, default: () => ({}) },
        activityError: { type: Boolean, default: false }
    },
    computed: {
        chartData() {
            return this.data.format.map(item => ({
                name: item.name,
                value: item.value,
                color: item.color
            }))
        }
    },
    methods: {
        activeText(key) {
            const value = this.activeCounts[key]
            return value === null || value === undefined ? '—' : Number(value).toLocaleString('zh-CN')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
