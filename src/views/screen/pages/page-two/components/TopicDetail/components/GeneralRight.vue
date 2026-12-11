<template>
    <div class="general-right">
        <ScreenPanel
            title="经营资质监管"
            fill
            class="general-right__panel--clickable"
            @click.native="$emit('drill', 'generalQualificationWarning')"
        >
            <div class="general-right__cards">
                <div class="general-right__card">
                    <span class="general-right__card-icon">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6Z" fill="#fff" />
                            <path d="M10 19h4" stroke="#fff" stroke-width="2" stroke-linecap="round" />
                            <circle cx="12" cy="9" r="2" fill="#2D87FF" />
                        </svg>
                    </span>
                    <div class="general-right__card-info">
                        <span class="general-right__card-label">预警总数</span>
                        <div class="general-right__card-value">
                            {{ qualificationTotal }}<em>条</em>
                        </div>
                    </div>
                </div>
                <div class="general-right__card">
                    <span class="general-right__card-icon is-sky">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <path d="M7 3h7l4 4v14H7V3Z" fill="#fff" />
                            <path d="M14 3v5h4" fill="#1c91ea" />
                            <path d="M10 13h5M10 17h5" stroke="#1c91ea" stroke-width="1.5" stroke-linecap="round" />
                        </svg>
                    </span>
                    <div class="general-right__card-info">
                        <span class="general-right__card-label">经营许可证到期</span>
                        <div class="general-right__card-value is-sky">
                            {{ licenseExpireCount }}<em>条</em>
                        </div>
                    </div>
                </div>
            </div>

            <EnterpriseCylinderBar
                class="general-right__chart"
                :names="warningNames"
                :series="warningSeries"
                :max="80000"
                :interval="10000"
                :show-legend="true"
            />
        </ScreenPanel>

        <ScreenPanel
            title="违规营运行为监测"
            fill
            class="general-right__panel--clickable"
            @click.native="$emit('drill', 'generalViolationWarning')"
        >
            <div class="general-right__cards">
                <div class="general-right__card">
                    <span class="general-right__card-icon">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6Z" fill="#fff" />
                            <path d="M10 19h4" stroke="#fff" stroke-width="2" stroke-linecap="round" />
                            <circle cx="12" cy="9" r="2" fill="#2D87FF" />
                        </svg>
                    </span>
                    <div class="general-right__card-info">
                        <span class="general-right__card-label">预警总数</span>
                        <div class="general-right__card-value">
                            {{ violationTotal }}<em>条</em>
                        </div>
                    </div>
                </div>
                <div class="general-right__card">
                    <span class="general-right__card-icon is-sky">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <circle cx="12" cy="12" r="8" fill="#fff" />
                            <path d="M12 12l4-3" stroke="#1c91ea" stroke-width="1.8" stroke-linecap="round" />
                            <circle cx="12" cy="12" r="1.6" fill="#1c91ea" />
                        </svg>
                    </span>
                    <div class="general-right__card-info">
                        <span class="general-right__card-label">超速驾驶</span>
                        <div class="general-right__card-value is-sky">
                            {{ speedingCount }}<em>条</em>
                        </div>
                    </div>
                </div>
            </div>

            <EnterpriseCylinderBar
                class="general-right__chart"
                :names="violationNames"
                :series="violationSeries"
                :max="12000"
                :interval="2000"
                :show-legend="true"
            />
        </ScreenPanel>

        <ScreenPanel
            title="预警处置"
            fill
            class="general-right__panel--clickable"
            @click.native="$emit('drill', 'generalDisposal')"
        >
            <div class="general-right__cards">
                <div class="general-right__card">
                    <span class="general-right__card-icon">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <rect x="5" y="4" width="14" height="16" rx="3" fill="#fff" />
                            <path d="M8 12l3 3 5-6" stroke="#2D87FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </span>
                    <div class="general-right__card-info">
                        <span class="general-right__card-label">已办结</span>
                        <div class="general-right__card-value">
                            {{ disposalDone }}<em>条</em>
                        </div>
                    </div>
                </div>
                <div class="general-right__card">
                    <span class="general-right__card-icon is-sky">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <circle cx="8" cy="8" r="2" fill="#1c91ea" />
                            <circle cx="16" cy="16" r="2" fill="#1c91ea" />
                            <path d="M17 6 7 18" stroke="#1c91ea" stroke-width="1.8" stroke-linecap="round" />
                        </svg>
                    </span>
                    <div class="general-right__card-info">
                        <span class="general-right__card-label">办结率</span>
                        <div class="general-right__card-value is-sky">
                            {{ disposalRate }}<em>%</em>
                        </div>
                    </div>
                </div>
            </div>

            <div class="general-right__pie">
                <div class="general-right__pie-wrap">
                    <Pie3DChart :data="disposalPie" :distance="100" unit="" />
                    <div class="general-right__pie-center">
                        <strong>{{ formatNumber(disposalTotal) }}</strong>
                        <span>合计</span>
                    </div>
                </div>
                <ul class="general-right__pie-legend">
                    <li v-for="item in disposalPie" :key="item.name">
                        <i class="general-right__dot" :style="{ backgroundColor: item.color }" />
                        <span class="general-right__legend-name">{{ item.name }}</span>
                        <span class="general-right__legend-percent">{{ item.percent }}%</span>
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
import { chartAxes, chartOf, heavyState, kvValue, loadHeavyTopic, pieData } from '../../../heavyTopic'

export default {
    name: 'FreightGeneralRight',
    components: { ScreenPanel, Pie3DChart, EnterpriseCylinderBar },
    computed: {
        qualificationCard() {
            return heavyState.cards['qualification-warnings']
        },
        violationCard() {
            return heavyState.cards['operation-warnings']
        },
        disposalCard() {
            return heavyState.cards.disposals
        },
        qualificationAxes() {
            return chartAxes(chartOf(this.qualificationCard, ['资质', '到期'], 0))
        },
        warningNames() {
            return this.qualificationAxes.labels
        },
        warningSeries() {
            const chart = chartOf(this.qualificationCard, ['资质', '到期'], 0)
            const name = chart && chart.series && chart.series[0] && chart.series[0].name ? chart.series[0].name : '经营资质预警'
            return [{ name, data: this.qualificationAxes.values, color: '#F5A623', topColor: '#F5A623' }]
        },
        violationAxes() {
            return chartAxes(chartOf(this.violationCard, ['违规', '营运'], 0))
        },
        violationNames() {
            return this.violationAxes.labels
        },
        violationSeries() {
            const chart = chartOf(this.violationCard, ['违规', '营运'], 0)
            const name = chart && chart.series && chart.series[0] && chart.series[0].name ? chart.series[0].name : '违规营运行为监测'
            return [{ name, data: this.violationAxes.values, color: '#FF5C6C', topColor: '#FF5C6C' }]
        },
        disposalPie() {
            return pieData(chartOf(this.disposalCard, ['处置', '状态'], 0))
        },
        disposalTotal() {
            return this.disposalPie.reduce((sum, item) => sum + (Number(item.value) || 0), 0) || '—'
        },
        qualificationTotal() {
            const overview = heavyState.overview && heavyState.overview.warningBreakdown
            return kvValue(this.qualificationCard, ['总数', '预警'], (overview && overview.qualificationCount) || '—')
        },
        licenseExpireCount() {
            return kvValue(this.qualificationCard, ['许可证', '到期'])
        },
        violationTotal() {
            const overview = heavyState.overview && heavyState.overview.warningBreakdown
            return kvValue(this.violationCard, ['总数', '预警'], (overview && overview.operationCount) || '—')
        },
        speedingCount() {
            return kvValue(this.violationCard, ['超速'])
        },
        disposalDone() {
            const item = this.disposalPie.find(row => row.name.indexOf('已办结') >= 0)
            return item ? item.value : '—'
        },
        disposalRate() {
            const item = this.disposalPie.find(row => row.name.indexOf('已办结') >= 0)
            return item ? item.percent : '—'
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
@import './generalRight.scss';
</style>
