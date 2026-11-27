<template>
    <div class="road-mileage">
        <div class="road-mileage__banner" :style="{ backgroundImage: `url('${bannerBg}')` }">
            <div class="road-mileage__banner-value">
                {{ formatNumber(TOTAL_MILEAGE) }}<em>总里程（km）</em>
            </div>
        </div>

        <section class="road-mileage__section">
            <div class="road-mileage__head">
                <span class="road-mileage__title">
                    <i class="road-mileage__diamond" />里程分析
                    <small>按路线分占比</small>
                </span>
                <ScreenSegmenter
                    v-model="routeLevel"
                    :options="routeTabs"
                    variant="flat"
                    block
                    track-bg="#fff"
                    track-border="1px solid #bcdaff"
                    track-radius="4px"
                    item-radius="3px"
                />
            </div>
            <div class="road-mileage__body">
                <div class="road-mileage__chart">
                    <Pie3DChart :data="routeData" :distance="160" />
                    <div class="road-mileage__center">
                        <strong>{{ formatNumber(TOTAL_MILEAGE) }}</strong>
                        <span>总里程(km)</span>
                    </div>
                </div>
                <ul class="road-mileage__legend">
                    <li v-for="item in routeData" :key="item.name" class="road-mileage__legend-item">
                        <i class="road-mileage__dot" :style="{ backgroundColor: item.color }" />
                        <span class="road-mileage__name">{{ item.name }}</span>
                        <span class="road-mileage__value">{{ formatNumber(item.value) }}</span>
                        <span class="road-mileage__percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </section>

        <section class="road-mileage__section">
            <div class="road-mileage__head">
                <span class="road-mileage__title">
                    <i class="road-mileage__diamond" />区县道路里程占比
                    <small>里程km · 占比%</small>
                </span>
                <ScreenSegmenter
                    v-model="districtChartType"
                    :options="districtChartTabs"
                    variant="flat"
                    block
                    track-bg="#fff"
                    track-border="1px solid #bcdaff"
                    track-radius="4px"
                    item-radius="3px"
                />
            </div>
            <div class="road-mileage__body">
                <div class="road-mileage__chart-col">
                    <div v-if="districtChartType === 'pie'" class="road-mileage__chart">
                        <Pie3DChart :data="districtData" />
                        <div class="road-mileage__center">
                            <strong>{{ formatNumber(TOTAL_MILEAGE) }}</strong>
                            <span>总里程(km)</span>
                        </div>
                    </div>
                    <DistrictBar v-else class="road-mileage__chart" :items="districtData" />
                    <p v-if="districtChartType === 'pie'" class="road-mileage__note">项目数（个） · 占比（%）</p>
                </div>
                <ul class="road-mileage__legend">
                    <li v-for="item in districtData" :key="item.name" class="road-mileage__legend-item">
                        <i class="road-mileage__dot" :style="{ backgroundColor: item.color }" />
                        <span class="road-mileage__name">{{ item.name }}</span>
                        <span class="road-mileage__value">{{ formatNumber(item.value) }}</span>
                        <span class="road-mileage__percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </section>
    </div>
</template>

<script>
import { ScreenSegmenter } from '@/views/screen/components'
import Pie3DChart from '../../Pie3DChart'
import DistrictBar from './DistrictBar'
import bannerBg from '@/assets/page-one/bg-facility-mileage.png'
import {
    TOTAL_MILEAGE,
    routeLevelTabs,
    mileageByRoute,
    mileageByAdministrative,
    mileageByDistrict,
    formatNumber
} from '../../overview'

export default {
    name: 'RoadMileage',
    components: { ScreenSegmenter, Pie3DChart, DistrictBar },
    data() {
        return {
            bannerBg,
            TOTAL_MILEAGE,
            routeLevel: 'technical',
            districtChartType: 'pie',
            routeTabs: routeLevelTabs,
            districtChartTabs: [
                { label: '饼状图', value: 'pie' },
                { label: '柱状图', value: 'bar' }
            ],
            districtData: mileageByDistrict
        }
    },
    computed: {
        routeData() {
            return this.routeLevel === 'administrative' ? mileageByAdministrative : mileageByRoute
        }
    },
    methods: { formatNumber }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
