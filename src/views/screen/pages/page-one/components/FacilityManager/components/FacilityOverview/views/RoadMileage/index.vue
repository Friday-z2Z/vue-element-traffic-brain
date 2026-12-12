<template>
    <div class="road-mileage">
        <div class="road-mileage__banner" :style="{ backgroundImage: `url('${bannerBg}')` }">
            <div class="road-mileage__banner-value">
                {{ formatCount(totalMileage) }}<em>总里程（km）</em>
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
                        <strong>{{ formatCount(totalMileage) }}</strong>
                        <span>总里程(km)</span>
                    </div>
                </div>
                <ul class="road-mileage__legend">
                    <li v-for="item in routeData" :key="item.name" class="road-mileage__legend-item">
                        <i class="road-mileage__dot" :style="{ backgroundColor: item.color }" />
                        <span class="road-mileage__name">{{ item.name }}</span>
                        <span class="road-mileage__value">{{ formatCount(item.value) }}</span>
                        <span class="road-mileage__percent">{{ item.percent === '' || item.percent == null ? '-' : `${item.percent}%` }}</span>
                    </li>
                </ul>
            </div>
            <p v-if="unlistedMileage > 0" class="road-mileage__grade-warning">其他等级里程 {{ formatCount(unlistedMileage) }} km，未计入分类图</p>
        </section>

        <section class="road-mileage__section">
            <div class="road-mileage__head">
                <span class="road-mileage__title">
                    <i class="road-mileage__diamond" />全市区县道路里程占比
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
                            <strong>{{ formatCount(districtTotal) }}</strong>
                            <span>总里程(km)</span>
                        </div>
                    </div>
                    <DistrictBar v-else class="road-mileage__chart" :items="districtData" />
                    <p v-if="districtChartType === 'pie'" class="road-mileage__note">里程（km） · 占比（%）</p>
                </div>
                <ul class="road-mileage__legend">
                    <li v-for="item in districtData" :key="item.name" class="road-mileage__legend-item">
                        <i class="road-mileage__dot" :style="{ backgroundColor: item.color }" />
                        <span class="road-mileage__name">{{ item.name }}</span>
                        <span class="road-mileage__value">{{ formatCount(item.value) }}</span>
                        <span class="road-mileage__percent">{{ item.percent === '' || item.percent == null ? '-' : `${item.percent}%` }}</span>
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
import { routeLevelTabs, formatNumber } from '../../overview'
import {
    technicalGradeLabels,
    administrativeGradeLabels,
    formatShare,
    formatCount,
    chartColors,
    loadRegions
} from '../../constants'
import { getMileageOverview } from '@/api/facilityManager/facilityOverview'

// 接口 GET /v1/link/facilities/mileage?domain=road
// 总里程 = data.overview.length（km）；技术/行政分级 = data.distribution.technicalGrade / administrativeGrade
// 区县占比 = data.distribution.regionCode（dimension 为地区编码，名称按地区字典匹配）
export default {
    name: 'RoadMileage',
    components: { ScreenSegmenter, Pie3DChart, DistrictBar },
    props: {
        category: {
            type: String,
            default: 'road'
        },
        regionCode: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            bannerBg,
            totalMileage: '',
            regionNames: {},
            routeLevel: 'technical',
            districtChartType: 'pie',
            routeTabs: routeLevelTabs,
            districtChartTabs: [
                { label: '饼状图', value: 'pie' },
                { label: '柱状图', value: 'bar' }
            ],
            technicalData: [],
            administrativeData: [],
            technicalUnlistedMileage: 0,
            administrativeUnlistedMileage: 0,
            districtData: [],
            districtTotal: '',
            requestVersion: 0
        }
    },
    computed: {
        routeData() {
            return this.routeLevel === 'administrative' ? this.administrativeData : this.technicalData
        },
        unlistedMileage() {
            return this.routeLevel === 'administrative' ? this.administrativeUnlistedMileage : this.technicalUnlistedMileage
        }
    },
    watch: {
        regionCode() {
            this.fetchOverview()
        }
    },
    created() {
        this.fetchOverview()
    },
    methods: {
        formatNumber,
        formatCount,
        fetchOverview() {
            const version = ++this.requestVersion
            const regionCode = this.regionCode || undefined
            Promise.all([
                loadRegions(),
                getMileageOverview({ domain: 'road', regionCode }),
                regionCode ? getMileageOverview({ domain: 'road' }) : Promise.resolve(null)
            ]).then(([regions, res, cityRes]) => {
                if (version !== this.requestVersion) return
                this.regionNames = regions.nameMap
                const data = res.data || {}
                this.totalMileage = data.overview ? data.overview.length : ''
                const dist = data.distribution || {}
                this.technicalData = this.mapGradeDistribution(dist.technicalGrade, technicalGradeLabels)
                this.administrativeData = this.mapGradeDistribution(dist.administrativeGrade, administrativeGradeLabels)
                this.technicalUnlistedMileage = this.sumUnlistedMileage(dist.technicalGrade, technicalGradeLabels)
                this.administrativeUnlistedMileage = this.sumUnlistedMileage(dist.administrativeGrade, administrativeGradeLabels)
                const city = cityRes ? (cityRes.data || {}) : data
                this.districtTotal = city.overview ? city.overview.length : ''
                this.districtData = this.mapDistrictDistribution((city.distribution || {}).regionCode)
            }).catch(() => {})
        },
        mapGradeDistribution(items, labels) {
            if (!Array.isArray(items)) return []
            return Object.keys(labels).map((code, index) => {
                const item = items.find(entry => entry.dimension === code)
                return {
                    name: labels[code],
                    value: item ? (Number(item.length) || 0) : 0,
                    percent: item ? formatShare(item.shares && item.shares.length) : formatShare(0),
                    color: chartColors[index % chartColors.length]
                }
            })
        },
        sumUnlistedMileage(items, labels) {
            return (items || []).reduce((total, item) =>
                Object.prototype.hasOwnProperty.call(labels, item.dimension) ? total : total + (Number(item.length) || 0), 0)
        },
        mapDistrictDistribution(items) {
            return (items || []).map((item, index) => ({
                name: this.regionNames[item.dimension] || item.dimension,
                value: Number(item.length) || 0,
                percent: formatShare(item.shares && item.shares.length),
                color: chartColors[index % chartColors.length]
            }))
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
