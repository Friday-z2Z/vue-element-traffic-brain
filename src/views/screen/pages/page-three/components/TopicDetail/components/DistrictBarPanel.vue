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
            :max="axis.max"
            :interval="axis.step"
            :show-legend="false"
            :show-label="true"
        />
        <DistrictTrendChart
            v-else
            class="district-bar-panel__chart"
            :name="title"
            :values="monthlyValues"
            :labels="monthlyLabels"
            :color="color"
            :max="axis.max"
            :interval="axis.step"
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
        // 区县分布数值（顺序与 districts 一致）
        values: { type: Array, required: true },
        color: { type: String, default: '#2D7CFF' },
        topColor: { type: String, default: '#4a9bff' },
        // max/interval 为 0 时按数据自适应（4 等分向上取整）
        max: { type: Number, default: 0 },
        interval: { type: Number, default: 0 },
        // 月份趋势数据
        monthlyLabels: { type: Array, default: () => [] },
        monthlyValues: { type: Array, default: () => [] }
    },
    data() {
        return { dimension: 'district', districts }
    },
    computed: {
        series() {
            return [{ name: this.title, color: this.color, topColor: this.topColor, data: this.values }]
        },
        axis() {
            if (this.max > 0 && this.interval > 0) {
                return { max: this.max, step: this.interval }
            }
            const peak = Math.max(...this.values, ...this.monthlyValues, 0)
            const step = Math.max(Math.ceil(peak / 4), 1)
            return { max: step * 4, step }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './DistrictBarPanel.scss';
</style>
