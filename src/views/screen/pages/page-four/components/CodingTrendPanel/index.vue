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
import { getCodingTrendData } from './data'

export default {
    name: 'CodingTrendPanel',
    components: { ScreenPanel, CodingTrendChart },
    props: {
        code: {
            type: String,
            default: 'port-safety'
        }
    },
    computed: {
        trendData() {
            return getCodingTrendData(this.code)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
