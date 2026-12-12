<template>
    <ScreenModule title="分布分析" gap="8px" class="distribution-analysis">
        <template #extra>
            <div class="distribution-analysis__controls">
                <el-select
                    v-model="metric"
                    size="mini"
                    popper-class="screen-select-dropdown"
                    class="distribution-analysis__select"
                >
                    <el-option
                        v-for="option in metricOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                    />
                </el-select>
                <ScreenSegmenter
                    v-model="dimension"
                    variant="flat"
                    track-bg="#fff"
                    track-border="1px solid #BCDAFF"
                    track-radius="4px"
                    track-shadow="0 1px 4px rgba(70, 120, 200, 0.08)"
                    :options="dimensionOptions"
                />
            </div>
        </template>
        <div v-if="!activeSeries[0].data.some(value => value != null)" style="text-align:center; flex:1; padding-top:45px">-</div>
        <EnterpriseSharePie v-else-if="dimension === 'enterprise'" :items="pieItems" />
        <EnterpriseCylinderBar
            v-else
            class="distribution-analysis__chart"
            :names="names"
            :series="activeSeries"
            :show-legend="false"
            :max="0"
            :show-label="true"
        />
    </ScreenModule>
</template>

<script>
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import EnterpriseSharePie from './EnterpriseSharePie'

const metricOptions = [
    { label: '备案车辆', value: 'registered' },
    { label: '活跃车辆', value: 'active' }
]
const dimensionOptions = [
    { label: '区县分布', value: 'district' },
    { label: '企业占比', value: 'enterprise' }
]

export default {
    name: 'DistributionAnalysis',
    components: { ScreenModule, ScreenSegmenter, EnterpriseCylinderBar, EnterpriseSharePie },
    props: {
        distribution: { type: Object, default: () => ({}) }
    },
    data() {
        return {
            metricOptions,
            dimensionOptions,
            metric: 'registered',
            dimension: 'district'
        }
    },
    computed: {
        rows() {
            if (this.dimension === 'enterprise') return this.distribution.enterpriseShares || []
            return this.distribution.byRegion || []
        },
        names() { return this.rows.map(row => (this.dimension === 'enterprise' ? row.enterpriseName : row.regionName) || '-') },
        pieItems() {
            const colors = ['#2D87FF', '#22BFA0', '#FF9D35', '#8061ED', '#E85F83', '#42B8DF']
            return this.rows.map((row, index) => {
                const value = this.metric === 'active' ? row.activeShare : row.share
                return { name: row.enterpriseName || '-', value: value == null ? null : Number(value), color: colors[index % colors.length] }
            })
        },
        activeSeries() {
            const field = this.dimension === 'enterprise' ? (this.metric === 'active' ? 'activeShare' : 'share') : (this.metric === 'active' ? 'activeCount' : 'filedCount')
            return [{ name: this.dimension === 'enterprise' ? '占比(%)' : '数量', color: '#2D7CFF', topColor: '#4a9bff', data: this.rows.map(row => row[field] == null ? null : Number(row[field])) }]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './DistributionAnalysis.scss';
</style>
