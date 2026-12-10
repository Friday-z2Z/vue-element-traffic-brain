<template>
    <ScreenPanel :title="title" fill class="district-bar-panel">
        <template #extra>
            <el-select
                v-model="dimension"
                size="mini"
                popper-class="screen-select-dropdown"
                class="district-bar-panel__select"
            >
                <el-option label="区县分布" value="district" />
                <el-option label="月份趋势" value="month" />
            </el-select>
        </template>
        <EnterpriseCylinderBar
            v-if="dimension === 'district'"
            class="district-bar-panel__chart"
            :names="districts"
            :series="series"
            :max="max"
            :interval="interval"
            :show-legend="false"
            :show-label="true"
        />
        <DistrictTrendChart
            v-else
            class="district-bar-panel__chart"
            :name="title"
            :values="values"
            :color="color"
            :max="max"
            :interval="interval"
        />
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import DistrictTrendChart from './DistrictTrendChart'

const districts = ['海曙区', '鄞州区', '镇海区', '江北区', '北仑区', '奉化区', '余姚市', '慈溪市', '宁海县', '象山县']

export default {
    name: 'DistrictBarPanel',
    components: { ScreenPanel, EnterpriseCylinderBar, DistrictTrendChart },
    props: {
        title: { type: String, required: true },
        values: { type: Array, required: true },
        color: { type: String, default: '#2D7CFF' },
        topColor: { type: String, default: '#4a9bff' },
        max: { type: Number, default: 57 },
        interval: { type: Number, default: 14.25 }
    },
    data() {
        return { dimension: 'district', districts }
    },
    computed: {
        series() {
            return [{ name: this.title, color: this.color, topColor: this.topColor, data: this.values }]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './DistrictBarPanel.scss';
</style>
