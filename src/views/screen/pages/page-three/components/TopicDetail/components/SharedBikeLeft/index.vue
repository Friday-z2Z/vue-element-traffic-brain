<template>
    <ScreenPanel fill class="shared-bike-left">
        <ScreenFilterBar class="shared-bike-left__filters">
            <span>统计日期</span>
            <el-date-picker
                v-model="date"
                type="date"
                value-format="yyyy-MM-dd"
                size="mini"
                placeholder="最新数据日"
                popper-class="screen-date-popper"
                @change="load"
            />
        </ScreenFilterBar>
        <BasicAnalysis
            class="shared-bike-left__analysis"
            :active-key="activeKey"
            :capacity="overview.capacity || {}"
            @enterprises="openList"
            @select="activeKey = $event"
        />
        <DistributionAnalysis class="shared-bike-left__distribution" :distribution="distribution" />
        <MonitoringDistribution class="shared-bike-left__monitoring" :items="monitors" />
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenFilterBar } from '@/views/screen/components'
import { getRentalBikeOverview, getRentalBikeMonitors } from '@/api/screen/travel'
import BasicAnalysis from './BasicAnalysis'
import DistributionAnalysis from './DistributionAnalysis'
import MonitoringDistribution from './MonitoringDistribution'

export default {
    name: 'SharedBikeLeft',
    components: { ScreenPanel, ScreenFilterBar, BasicAnalysis, DistributionAnalysis, MonitoringDistribution },
    data() {
        return { activeKey: 'all', date: '', overview: {}, monitors: [], requestId: 0 }
    },
    computed: {
        distribution() {
            if (this.activeKey === 'all') return this.overview.distribution || {}
            return (this.overview.distributionsByType || {})[this.activeKey] || {}
        }
    },
    mounted() {
        this.load()
        // 监测与日汇总独立发布，展示最新监测日，不能用日汇总的日期代替。
        getRentalBikeMonitors({ page: 1, pageSize: 100 }).then(res => {
            this.monitors = (res.data && res.data.list) || []
        }).catch(() => { this.monitors = [] })
    },
    methods: {
        async load() {
            const id = ++this.requestId
            this.overview = {}
            try {
                const res = await getRentalBikeOverview(this.date ? { asOfDate: this.date } : {})
                if (id !== this.requestId || !res.data || res.data.dataState === 'NO_DATA') return
                this.overview = res.data
                this.date = res.data.date || this.date
            } catch (e) {
                if (id === this.requestId) this.$message.warning('基础分析加载失败')
            }
        },
        openList(group) {
            this.activeKey = group
            const regions = ((this.overview.distribution || {}).byRegion || []).map(row => row.regionName).filter(Boolean)
            this.$emit('enterprises', { group, regions, date: this.date })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
.shared-bike-left__filters { color: #45618c; font-size: 13px; }
</style>
