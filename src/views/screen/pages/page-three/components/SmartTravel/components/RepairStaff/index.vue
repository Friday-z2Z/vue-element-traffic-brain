<template>
    <ScreenModule title="从业人员" fill :style="{ flexGrow: 0.85 }">
        <template #extra>
            <div class="repair-staff__extra">
                <ScreenSegmenter
                    v-model="viewType"
                    :options="viewOptions"
                    variant="flat"
                    track-bg="#fff"
                    track-border="1px solid #BCDAFF"
                    track-radius="4px"
                    track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                    class="repair-staff__tabs"
                />
                <ScreenFilterBar v-if="viewType === 'type'" class="repair-staff__month-bar">
                    <ScreenDatePicker v-model="month" type="month" :clearable="false" :editable="false" class="repair-staff__month" />
                </ScreenFilterBar>
            </div>
        </template>

        <div class="repair-staff__chart">
            <RepairTrendChart v-if="viewType === 'trend'" :values="trend" :months="trendLabels" height="100%" />
            <div v-else class="repair-staff__type">
                <div class="repair-staff__type-chart">
                    <Pie3DChart :data="staffTypes" :distance="120" unit="人" />
                </div>
                <ul class="repair-staff__type-legend">
                    <li v-for="item in staffLegend" :key="item.name">
                        <i class="repair-staff__type-dot" :style="{ backgroundColor: item.color }" />
                        <span class="repair-staff__type-name">{{ item.name }}</span>
                        <em>{{ item.value }}<small>{{ item.unit }}</small></em>
                        <span class="repair-staff__type-percent">{{ item.percent }}</span>
                    </li>
                </ul>
            </div>
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenFilterBar, ScreenModule, ScreenSegmenter, ScreenDatePicker } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import RepairTrendChart from '../RepairTrendChart'
import { getCurrentMonth } from '@/views/screen/utils/date'
import { loadRepairStaff } from '../../../../travel/query'

export default {
    name: 'RepairStaff',
    components: { ScreenFilterBar, ScreenModule, ScreenSegmenter, ScreenDatePicker, Pie3DChart, RepairTrendChart },
    data() {
        return {
            trend: [],
            trendLabels: [],
            staffTypes: [],
            month: getCurrentMonth(),
            viewType: 'trend',
            viewOptions: [
                { value: 'trend', label: '月度趋势图' },
                { value: 'type', label: '类型占比' }
            ]
        }
    },
    computed: {
        staffLegend() {
            const total = this.staffTypes.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
            return this.staffTypes.map(item => ({
                ...item,
                percent: total ? `${((Number(item.value) || 0) / total * 100).toFixed(1)}%` : '-'
            }))
        }
    },
    watch: {
        month() {
            this.load()
        }
    },
    created() {
        this.load()
    },
    methods: {
        async load() {
            const result = await loadRepairStaff(this.month).catch(() => null)
            this.trend = result ? result.trend : []
            this.trendLabels = result ? result.labels : []
            this.staffTypes = result ? result.types : []
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
