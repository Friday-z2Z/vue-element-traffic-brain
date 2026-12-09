<template>
    <ScreenPanel class="coding-trend" title="近30日红黄码变化">
        <div class="coding-trend__legend">
            <span class="coding-trend__legend-item">
                <i class="coding-trend__dot is-red" />红码
            </span>
            <span class="coding-trend__legend-item">
                <i class="coding-trend__dot is-yellow" />黄码
            </span>
        </div>
        <div class="coding-trend__chart-wrap">
            <span class="coding-trend__unit">单位/家</span>
            <CodingTrendChart :data="trendData" />
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import CodingTrendChart from './CodingTrendChart'

export default {
    name: 'CodingTrendPanel',
    components: { ScreenPanel, CodingTrendChart },
    props: {
        // 接口数据：{ dates, red, yellow }，null 表示接口不可用
        data: {
            type: Object,
            default: null
        }
    },
    computed: {
        trendData() {
            return this.data || { dates: [], red: [], yellow: [] }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
