<template>
    <div class="general-left">
        <ScreenPanel
            title="企业底数"
            fill
            class="general-left__panel--clickable"
            @click.native="$emit('drill', 'generalEnterpriseBase')"
        >
            <div class="general-left__cards">
                <div class="general-left__card">
                    <span class="general-left__card-icon"><img :src="enterpriseIcon" alt=""></span>
                    <div class="general-left__card-info">
                        <span class="general-left__card-label">重载普货企业数</span>
                        <div class="general-left__card-value">
                            {{ formatNumber(enterpriseTotal) }}<em>家</em>
                        </div>
                    </div>
                </div>
                <div class="general-left__card">
                    <span class="general-left__card-icon is-sky"><img :src="regionIcon" alt=""></span>
                    <div class="general-left__card-info">
                        <span class="general-left__card-label">分布区县</span>
                        <div class="general-left__card-value is-sky">
                            {{ districtNames.length }}<em>个</em>
                        </div>
                    </div>
                </div>
            </div>

            <div class="general-left__subtitle">
                <i class="general-left__subtitle-bullet" />按区县企业分布
            </div>
            <EnterpriseCylinderBar
                class="general-left__chart"
                :names="districtNames"
                :series="districtSeries"
                :max="districtAxis.max"
                :interval="districtAxis.step"
                :show-legend="false"
            />
        </ScreenPanel>

        <ScreenPanel
            title="车辆结构"
            fill
            class="general-left__panel--clickable"
            @click.native="$emit('drill', 'generalVehicleStructure')"
        >
            <div class="general-left__cards">
                <div class="general-left__card">
                    <span class="general-left__card-icon">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <rect x="3" y="7" width="12" height="9" rx="2" fill="#fff" />
                            <path d="M15 10h3l3 3v3h-6" fill="#fff" />
                            <circle cx="7" cy="18" r="2" fill="#2D87FF" />
                            <circle cx="17" cy="18" r="2" fill="#2D87FF" />
                        </svg>
                    </span>
                    <div class="general-left__card-info">
                        <span class="general-left__card-label">重载普货车辆数</span>
                        <div class="general-left__card-value">
                            {{ formatNumber(vehicleTotal) }}<em>辆</em>
                        </div>
                    </div>
                </div>
                <div class="general-left__card">
                    <span class="general-left__card-icon is-sky">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <rect x="3" y="7" width="16" height="10" rx="2" fill="#fff" />
                            <path d="M19 10h2v4h-2" fill="#fff" />
                            <path d="M11 8l-3 5h3l-1 4 4-6h-3l1-3Z" fill="#1c91ea" />
                        </svg>
                    </span>
                    <div class="general-left__card-info">
                        <span class="general-left__card-label">新能源占比</span>
                        <div class="general-left__card-value is-sky">
                            {{ newEnergyRatio }}<em>%</em>
                        </div>
                    </div>
                </div>
            </div>

            <div class="general-left__pie">
                <div class="general-left__pie-wrap">
                    <Pie3DChart :data="vehicleGroups" :distance="100" unit="" />
                    <div class="general-left__pie-center">
                        <strong>{{ formatNumber(vehicleTotal) }}</strong>
                        <span>合计</span>
                    </div>
                </div>
                <ul class="general-left__pie-legend general-left__pie-legend--vehicle">
                    <li v-for="item in vehicleGroups" :key="item.name">
                        <i class="general-left__dot" :style="{ backgroundColor: item.color }" />
                        <span class="general-left__legend-name">{{ item.name }}</span>
                        <em>{{ formatNumber(item.value) }}</em>
                        <span class="general-left__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </ScreenPanel>

        <ScreenPanel title="从业人员" fill class="general-left__panel--clickable" @click.native="$emit('drill', 'generalStaff')">
            <div class="general-left__cards">
                <div class="general-left__card">
                    <span class="general-left__card-icon">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <circle cx="9" cy="9" r="3" fill="#fff" />
                            <circle cx="16.5" cy="10" r="2.4" fill="#fff" />
                            <path d="M3.5 18c.6-3 2.7-4.5 5.5-4.5s4.9 1.5 5.5 4.5" fill="#fff" />
                            <path d="M16 14c2.4.1 4 1.4 4.5 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" />
                        </svg>
                    </span>
                    <div class="general-left__card-info">
                        <span class="general-left__card-label">从业人员数</span>
                        <div class="general-left__card-value">
                            {{ formatNumber(staffTotal) }}<em>人</em>
                        </div>
                    </div>
                </div>
                <div class="general-left__card">
                    <span class="general-left__card-icon is-sky">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <rect x="3" y="6" width="18" height="12" rx="2" fill="#fff" />
                            <circle cx="8" cy="11" r="2" fill="#1c91ea" />
                            <path d="M13 10h5M13 14h5" stroke="#1c91ea" stroke-width="1.4" stroke-linecap="round" />
                        </svg>
                    </span>
                    <div class="general-left__card-info">
                        <span class="general-left__card-label">持证驾驶员</span>
                        <div class="general-left__card-value is-sky">
                            {{ formatNumber(licensedDriverCount) }}<em>人</em>
                        </div>
                    </div>
                </div>
            </div>

            <div class="general-left__pie">
                <div class="general-left__pie-wrap">
                    <Pie3DChart :data="staffGroups" :distance="100" unit="" />
                    <div class="general-left__pie-center">
                        <strong>{{ formatNumber(staffTotal) }}</strong>
                        <span>合计</span>
                    </div>
                </div>
                <ul class="general-left__pie-legend general-left__pie-legend--vehicle">
                    <li v-for="item in staffGroups" :key="item.name">
                        <i class="general-left__dot" :style="{ backgroundColor: item.color }" />
                        <span class="general-left__legend-name">{{ item.name }}</span>
                        <em>{{ formatNumber(item.value) }}</em>
                        <span class="general-left__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </ScreenPanel>
    </div>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import enterpriseIcon from '@/assets/page-two/enterprise-building.png'
import regionIcon from '@/assets/page-two/region-location.png'
import { chartAxes, chartOf, heavyState, kvValue, loadHeavyTopic, pieData } from '../../../heavyTopic'

const asNumber = (value, fallback = 0) => {
    const num = Number(value)
    return Number.isNaN(num) ? fallback : num
}

export default {
    name: 'FreightGeneralLeft',
    components: { ScreenPanel, Pie3DChart, EnterpriseCylinderBar },
    data() {
        return { enterpriseIcon, regionIcon }
    },
    computed: {
        enterpriseCard() {
            return heavyState.cards.enterprises
        },
        vehicleCard() {
            return heavyState.cards.vehicles
        },
        staffCard() {
            return heavyState.cards.practitioners
        },
        enterpriseTotal() {
            return kvValue(this.enterpriseCard, ['企业数'], (heavyState.overview && heavyState.overview.subjectCounts && heavyState.overview.subjectCounts.enterprise) || '—')
        },
        districtAxes() {
            return chartAxes(chartOf(this.enterpriseCard, ['区县', '分布']))
        },
        districtNames() {
            return this.districtAxes.labels
        },
        districtSeries() {
            const chart = chartOf(this.enterpriseCard, ['区县', '分布'])
            const name = chart && chart.series && chart.series[0] && chart.series[0].name ? chart.series[0].name : '企业数'
            return [{ name, data: this.districtAxes.values, color: '#2D87FF' }]
        },
        districtAxis() {
            const max = Math.max(1, ...this.districtAxes.values.map(value => asNumber(value)))
            const step = Math.max(1, Math.ceil(max / 4 / 5) * 5)
            return { max: step * 4, step }
        },
        vehicleTotal() {
            return kvValue(this.vehicleCard, ['车辆数'], (heavyState.overview && heavyState.overview.subjectCounts && heavyState.overview.subjectCounts.vehicle) || '—')
        },
        newEnergyRatio() {
            return kvValue(this.vehicleCard, ['新能源'])
        },
        vehicleGroups() {
            return pieData(chartOf(this.vehicleCard, ['车辆类型', '能源', '吨位'], 0))
        },
        staffTotal() {
            return kvValue(this.staffCard, ['从业人员'], (heavyState.overview && heavyState.overview.subjectCounts && heavyState.overview.subjectCounts.practitioner) || '—')
        },
        licensedDriverCount() {
            return kvValue(this.staffCard, ['持证', '驾驶员'])
        },
        staffGroups() {
            return pieData(chartOf(this.staffCard, ['持证', '岗位', '资格证'], 0))
        }
    },
    mounted() {
        loadHeavyTopic()
    },
    methods: {
        formatNumber(value) {
            const num = Number(value)
            return Number.isNaN(num) ? (value === undefined || value === null ? '—' : value) : num.toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './generalLeft.scss';
</style>
