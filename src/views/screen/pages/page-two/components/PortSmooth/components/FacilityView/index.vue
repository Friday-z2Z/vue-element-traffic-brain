<template>
    <div class="facility-view">
        <ScreenModule :title="config.title" fill class="facility-view__situation" @click.native="$emit('drill', 'facility')">
            <!-- 遮罩只盖模块标题以下的内容 -->
            <div v-loading="loading" class="facility-situation">
                <div class="facility-situation__stats">
                    <div
                        v-for="item in config.stats"
                        :key="item.key"
                        :class="['facility-situation__stat', `is-${item.tone}`]"
                    >
                        <span class="facility-situation__stat-label">{{ item.label }}</span>
                        <div class="facility-situation__stat-value">
                            {{ item.value }}<em>{{ item.unit }}</em>
                        </div>
                    </div>
                </div>

                <div v-if="config.chartData.length" class="facility-situation__body">
                    <div class="facility-situation__chart">
                        <Pie3DChart :data="pieData" :distance="110" unit="" />
                    </div>
                    <ul class="facility-situation__legend">
                        <li v-for="item in config.chartData" :key="item.name">
                            <i class="facility-situation__dot" :style="{ backgroundColor: item.color }" />
                            <span class="facility-situation__name">{{ item.name }}</span>
                            <em>{{ item.value }}</em>
                            <span class="facility-situation__percent">{{ item.percent }}</span>
                        </li>
                    </ul>
                </div>
                <Empty v-else icon-hide auto />
            </div>
        </ScreenModule>

        <ReservationPanel :loading="loading" :config="config.reservation" @click.native="$emit('drill', 'reservation')" />

        <DistrictPanel :loading="loading" :config="config.district" class="facility-view__district" @click.native="$emit('drill', 'district')" />
    </div>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import Empty from '@/components/Empty'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import ReservationPanel from './components/ReservationPanel'
import DistrictPanel from './components/DistrictPanel'

export default {
    name: 'FacilityView',
    components: { ScreenModule, Empty, Pie3DChart, ReservationPanel, DistrictPanel },
    props: {
        config: {
            type: Object,
            required: true
        },
        // 数据加载中：遮罩只盖各模块标题以下的内容区
        loading: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        // 3D 饼图绘制用数值（rawValue）；图例展示文案见 chartData 的 value/percent
        pieData() {
            return this.config.chartData.map(item => ({
                name: item.name,
                value: item.rawValue,
                color: item.color
            }))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
