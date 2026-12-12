<template>
    <ScreenModule title="从业人员与服务成效" fill :style="{ flexGrow: 0.85 }">
        <template #extra>
            <ScreenSegmenter
                v-model="audience"
                :options="audienceOptions"
                variant="flat"
                class="repair-staff__tabs"
            />
        </template>

        <div v-if="audience === 'staff'" class="repair-staff__body">
            <div class="repair-staff__toolbar">
                <el-select
                    v-model="typeView"
                    size="mini"
                    popper-class="screen-select-dropdown"
                    class="repair-staff__mode"
                >
                    <el-option label="类型占比" value="type" />
                    <el-option label="月度趋势" value="trend" />
                </el-select>
                <ScreenDatePicker
                    v-if="typeView === 'type'"
                    v-model="month"
                    type="month"
                    :clearable="false"
                    :editable="false"
                    class="repair-staff__month"
                />
            </div>
            <RepairTrendChart
                v-if="typeView === 'trend'"
                class="repair-staff__chart"
                :values="staffTrend"
                :months="staffMonths"
                tone="green"
                chart-type="bar"
                fit-axis
                detail-tip
                count-label="从业人员"
                extra-label="新增"
                :show-label="false"
                height="100%"
            />
            <div v-else class="repair-staff__type">
                <div class="repair-staff__type-chart">
                    <TypeDonut :data="activeTypes" />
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

        <div v-else class="repair-platform">
            <RepairTrendChart
                class="repair-platform__chart"
                :values="platformTrend"
                :months="platformMonths"
                tone="green"
                fit-axis
                detail-tip
                :show-label="false"
                height="100%"
            />
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule, ScreenSegmenter, ScreenDatePicker } from '@/views/screen/components'
import RepairTrendChart from '../RepairTrendChart'
import TypeDonut from './TypeDonut'
import { getCurrentMonth } from '@/views/screen/utils/date'
import { loadRepairStaff, yearOf } from '../../../../travel/query'
import { platformMonths, platformTrend } from './data'

const TYPE_COLOR = {
    负责人: '#1f4e99',
    维修员: '#3b82f6',
    业务员: '#f5a623',
    其他人员: '#8ecae6',
    检验员: '#22c7a5'
}

export default {
    name: 'RepairStaff',
    components: { ScreenModule, ScreenSegmenter, ScreenDatePicker, RepairTrendChart, TypeDonut },
    data() {
        return {
            staffTypes: [],
            staffTrend: [],
            staffLabels: [],
            month: getCurrentMonth(),
            audience: 'staff',
            typeView: 'type',
            audienceOptions: [
                { value: 'staff', label: '从业人员' },
                { value: 'platform', label: '平台用户' }
            ],
            platformMonths,
            platformTrend
        }
    },
    computed: {
        activeTypes() {
            return this.staffTypes.map(item => ({
                ...item,
                color: TYPE_COLOR[item.name] || item.color
            }))
        },
        staffLegend() {
            const total = this.activeTypes.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
            return this.activeTypes.map(item => ({
                ...item,
                percent: total ? `${Math.round((Number(item.value) || 0) / total * 100)}%` : '-'
            }))
        },
        staffMonths() {
            return this.staffLabels.map(label => this.monthText(label))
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
        monthText(label) {
            const raw = String(label || '')
            const matched = raw.match(/(?:^|-)(0?[1-9]|1[0-2])$/)
            if (matched) return `${Number(matched[1])}月`
            return raw
        },
        async load() {
            const year = yearOf(this.month)
            const [monthResult, yearResult] = await Promise.all([
                loadRepairStaff(this.month).catch(() => null),
                loadRepairStaff(year ? String(year) : '').catch(() => null)
            ])
            this.staffTypes = monthResult ? monthResult.types : []
            this.staffTrend = yearResult ? yearResult.trend : []
            this.staffLabels = yearResult ? yearResult.labels : []
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
