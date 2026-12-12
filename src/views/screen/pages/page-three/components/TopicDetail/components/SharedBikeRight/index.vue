<template>
    <ScreenPanel fill mode="sub" title="运行分析" class="shared-bike-right">
        <template #extra>
            <ScreenSegmenter
                v-model="activeType"
                variant="flat"
                track-bg="#fff"
                track-border="1px solid #BCDAFF"
                track-radius="4px"
                track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                :options="typeOptions"
            />
        </template>
        <ScreenFilterBar class="shared-bike-right__filters">
            <el-date-picker
                v-model="dateRange"
                type="daterange"
                value-format="yyyy-MM-dd"
                size="mini"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                popper-class="screen-date-popper"
            />
            <el-button type="primary" size="mini" @click="load">查询</el-button>
        </ScreenFilterBar>
        <BikeChart title="订单趋势" kind="order" :rows="overview.trends || []" :active-type="activeType" />
        <BikeChart title="骑行里程" kind="mileage" :rows="overview.trends || []" :active-type="activeType" />
        <BikeChart title="里程区县分布" kind="region" :rows="overview.mileageByRegion || []" :active-type="activeType" />
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenFilterBar, ScreenSegmenter } from '@/views/screen/components'
import BikeChart from './BikeChart'
import { getRentalBikeOverview } from '@/api/screen/travel'

const typeOptions = [
    { label: '总数', value: 'total' },
    { label: '单车', value: 'bike' },
    { label: '电单车', value: 'electric' }
]

export default {
    name: 'SharedBikeRight',
    components: { ScreenPanel, ScreenFilterBar, ScreenSegmenter, BikeChart },
    data() {
        return {
            activeType: 'total', overview: {}, dateRange: [], requestId: 0,
            typeOptions
        }
    },
    mounted() { this.load() },
    methods: {
        async load() {
            const id = ++this.requestId
            this.overview = {}
            const range = this.dateRange || []
            const params = range.length === 2 ? { dateFrom: range[0], dateTo: range[1] } : {}
            try {
                const { data } = await getRentalBikeOverview(params)
                if (id !== this.requestId || !data || data.dataState === 'NO_DATA') return
                this.overview = data
                const trends = data.trends || []
                if (!range.length && trends.length) this.dateRange = [trends[0].date, trends[trends.length - 1].date]
            } catch (e) {
                if (id === this.requestId) this.$message.warning('运行分析加载失败')
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
