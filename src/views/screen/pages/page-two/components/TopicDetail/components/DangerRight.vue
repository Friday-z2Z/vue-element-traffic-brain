<template>
    <div class="danger-right">
        <!-- 运行状态：2 统计卡 + 近5年运输趟次折线 -->
        <ScreenPanel title="运行状态" fill>
            <div class="danger-right__cards">
                <div class="danger-right__card">
                    <span class="danger-right__card-icon"><img :src="tripCalendarIcon" alt=""></span>
                    <div class="danger-right__card-info">
                        <span class="danger-right__card-label">2024年运输趟次</span>
                        <div class="danger-right__card-value">
                            29.2<em>万趟</em>
                        </div>
                    </div>
                </div>
                <div class="danger-right__card">
                    <span class="danger-right__card-icon is-sky"><img :src="hazmatDiamondIcon" alt=""></span>
                    <div class="danger-right__card-info">
                        <span class="danger-right__card-label">危险品种类</span>
                        <div class="danger-right__card-value is-sky">
                            5<em>类</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="danger-right__chart-head">
                <span class="danger-right__chart-unit">万趟</span>
                <span class="danger-right__chart-legend">近5年运输趟次</span>
            </div>
            <CruiseTaxiAreaChart
                class="danger-right__chart"
                name="运输趟次"
                :labels="trendYears"
                :values="tripTrend"
                :smooth="false"
                line-color="#706EE7"
                dark-color="#4F4DB0"
                area-from="rgba(112, 110, 231, 0.28)"
                area-to="rgba(112, 110, 231, 0.02)"
            />
        </ScreenPanel>

        <!-- 流量流向：2 统计卡 + 流向占比 3D 环图 -->
        <ScreenPanel title="流量流向" fill>
            <div class="danger-right__cards">
                <div class="danger-right__card">
                    <span class="danger-right__card-icon"><img :src="trafficCarsIcon" alt=""></span>
                    <div class="danger-right__card-info">
                        <span class="danger-right__card-label">日均车流量</span>
                        <div class="danger-right__card-value">
                            1.86<em>万辆</em>
                        </div>
                    </div>
                </div>
                <div class="danger-right__card">
                    <span class="danger-right__card-icon is-sky"><img :src="cargoBoxIcon" alt=""></span>
                    <div class="danger-right__card-info">
                        <span class="danger-right__card-label">日均货运量</span>
                        <div class="danger-right__card-value is-sky">
                            1.28<em>万吨</em>
                        </div>
                    </div>
                </div>
            </div>
            <div class="danger-right__pie">
                <div class="danger-right__pie-wrap">
                    <Pie3DChart :data="flowPie" :distance="120" unit="" />
                    <div class="danger-right__pie-center">
                        <strong>100%</strong>
                        <span>合计</span>
                    </div>
                </div>
                <ul class="danger-right__pie-legend">
                    <li v-for="item in flowPie" :key="item.name">
                        <i class="danger-right__dot" :style="{ backgroundColor: item.color }" />
                        <span class="danger-right__legend-name">{{ item.name }}</span>
                        <span class="danger-right__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </ScreenPanel>

        <!-- 融合分析：2 统计卡 + 四类一致率滑轨 -->
        <ScreenPanel title="融合分析" fill>
            <div class="danger-right__cards">
                <div class="danger-right__card">
                    <span class="danger-right__card-icon danger-right__card-icon--img"><i class="el-icon-setting" /></span>
                    <div class="danger-right__card-info">
                        <span class="danger-right__card-label">四类数据平均一致率</span>
                        <div class="danger-right__card-value">
                            96.6<em>%</em>
                        </div>
                    </div>
                </div>
                <div class="danger-right__card">
                    <span :class="['danger-right__card-icon', 'is-purple']"><i class="el-icon-s-management" /></span>
                    <div class="danger-right__card-info">
                        <span class="danger-right__card-label">参与校验数据项</span>
                        <div class="danger-right__card-value" style="color: #886DF6;">
                            4<em>类</em>
                        </div>
                    </div>
                </div>
            </div>
            <ul class="danger-right__con-list">
                <li
                    v-for="(item, index) in consistencyRows"
                    :key="item.label"
                    class="danger-right__con-row"
                >
                    <img class="danger-right__con-icon" :src="item.icon" alt="">
                    <span class="danger-right__con-name">{{ item.label }}</span>
                    <span class="danger-right__con-track">
                        <span
                            class="danger-right__con-fill"
                            :style="{ width: `${item.value}%`, background: item.gradient, transitionDelay: `${index * 0.08}s` }"
                        />
                        <span
                            class="danger-right__con-knob"
                            :style="{ left: `${item.value}%`, borderColor: item.color, transitionDelay: `${index * 0.08}s` }"
                        />
                    </span>
                    <strong class="danger-right__con-value">{{ item.value }}%</strong>
                </li>
            </ul>
        </ScreenPanel>
    </div>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import CruiseTaxiAreaChart from '@/views/screen/pages/page-three/components/TopicDetail/components/CruiseTaxiAreaChart'
import frame1 from '@/assets/page-two/frame1.png'
import frame2 from '@/assets/page-two/frame2.png'
import frame3 from '@/assets/page-two/frame3.png'
import frame4 from '@/assets/page-two/frame4.png'
import tripCalendarIcon from '@/assets/page-two/trip-calendar.png'
import hazmatDiamondIcon from '@/assets/page-two/hazmat-diamond.png'
import trafficCarsIcon from '@/assets/page-two/traffic-cars.png'
import cargoBoxIcon from '@/assets/page-two/cargo-box.png'

// 近5年运输趟次 mock（万趟，待接口确认后替换）
const trendYears = ['2020', '2021', '2022', '2023', '2024']
const tripTrend = [24, 15, 17, 30, 17]

// 流向占比 mock：市域内 / 市外（待接口确认后替换）
const flowPie = [
    { name: '市域内', value: 58, percent: '58', color: '#2D7CFF' },
    { name: '市外', value: 42, percent: '42', color: '#9DC3FF' }
]

// 四类一致率 mock：滑轨渐变与滑块描边按行配色（待接口确认后替换）
const CONSISTENCY_ROWS = [
    {
        label: '企业基础数据一致率',
        value: 96.8,
        color: '#2D7CFF',
        gradient: 'linear-gradient(90deg, #cfe2ff 0%, #2d7cff 100%)',
        icon: frame1
    },
    {
        label: '从业人员基础数据一致率',
        value: 97.5,
        color: '#22C4A3',
        gradient: 'linear-gradient(90deg, #d2f3ea 0%, #22c4a3 100%)',
        icon: frame2
    },
    {
        label: '营运数据一致率',
        value: 96.2,
        color: '#8A5CF6',
        gradient: 'linear-gradient(90deg, #e6dcff 0%, #8a5cf6 100%)',
        icon: frame3
    },
    {
        label: '运行状态一致率',
        value: 95.8,
        color: '#FF8A3D',
        gradient: 'linear-gradient(90deg, #ffe4cf 0%, #ff8a3d 100%)',
        icon: frame4
    }
]

// 危险运输专题·右侧：运行状态 / 流量流向 / 融合分析 三个模块；
// 折线复用 page-three 客运车船在线的 CruiseTaxiAreaChart（甬路品质同款立体球折线），
// 环图复用 Pie3DChart；全部为静态 mock 骨架，无接口请求，待接口确认后替换数据源
export default {
    name: 'FreightDangerRight',
    components: { ScreenPanel, Pie3DChart, CruiseTaxiAreaChart },
    data() {
        return {
            tripCalendarIcon,
            hazmatDiamondIcon,
            trafficCarsIcon,
            cargoBoxIcon,
            trendYears,
            tripTrend,
            flowPie,
            consistencyRows: CONSISTENCY_ROWS
        }
    }
}
</script>

<style lang="scss" scoped>
@import './dangerRight.scss';
</style>
