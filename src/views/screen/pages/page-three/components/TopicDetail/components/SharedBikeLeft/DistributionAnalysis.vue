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
        <EnterpriseCylinderBar
            class="distribution-analysis__chart"
            :names="districts"
            :series="activeSeries"
            :max="60"
            :interval="14"
            :show-legend="false"
            :show-label="true"
        />
    </ScreenModule>
</template>

<script>
import { ScreenModule, ScreenSegmenter } from '@/views/screen/components'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'

const districts = ['海曙区', '鄞州区', '镇海区', '江北区', '北仑区', '奉化区', '余姚市', '慈溪市', '宁海县', '象山县']
const metricOptions = [
    { label: '备案车辆', value: 'registered' },
    { label: '活跃车辆', value: 'active' }
]
const dimensionOptions = [
    { label: '区县分布', value: 'district' },
    { label: '企业占比', value: 'enterprise' }
]

// 基础分析三块（总览/单车/电单车）各自对应一组区县数据
const DATA_BY_KEY = {
    all: [22, 21, 14, 12, 9, 6, 5, 5, 3, 3],
    bike: [35, 30, 24, 20, 18, 15, 12, 10, 8, 6],
    electric: [28, 25, 20, 16, 14, 11, 9, 7, 5, 4]
}

export default {
    name: 'DistributionAnalysis',
    components: { ScreenModule, ScreenSegmenter, EnterpriseCylinderBar },
    props: {
        activeKey: { type: String, default: 'all' }
    },
    data() {
        return {
            districts,
            metricOptions,
            dimensionOptions,
            metric: 'registered',
            dimension: 'district'
        }
    },
    computed: {
        activeSeries() {
            const base = DATA_BY_KEY[this.activeKey] || DATA_BY_KEY.all
            const metricFactor = this.metric === 'active' ? 0.86 : 1
            const dimensionFactor = this.dimension === 'enterprise' ? 0.82 : 1
            return [{
                name: '数量',
                color: '#2D7CFF',
                topColor: '#4a9bff',
                data: base.map(value => Math.round(value * metricFactor * dimensionFactor))
            }]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './DistributionAnalysis.scss';
</style>
