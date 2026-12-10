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

const DATA = {
    registered: {
        district: [22, 21, 14, 12, 9, 6, 5, 5, 3, 3],
        enterprise: [18, 16, 12, 10, 8, 7, 6, 5, 4, 3]
    },
    active: {
        district: [19, 18, 12, 10, 8, 5, 4, 4, 3, 2],
        enterprise: [15, 14, 10, 9, 7, 6, 5, 4, 3, 2]
    }
}

export default {
    name: 'DistributionAnalysis',
    components: { ScreenModule, ScreenSegmenter, EnterpriseCylinderBar },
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
            return [{
                name: '数量',
                color: '#2D7CFF',
                topColor: '#4a9bff',
                data: DATA[this.metric][this.dimension]
            }]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './DistributionAnalysis.scss';
</style>
