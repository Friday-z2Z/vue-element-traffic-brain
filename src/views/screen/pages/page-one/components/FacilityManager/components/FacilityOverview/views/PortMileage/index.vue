<template>
    <div class="port-mileage">
        <!-- 水路港航里程概览 -->
        <section class="port-mileage__section port-mileage__section--overview">
            <div class="port-mileage__head">
                <span class="port-mileage__title">
                    <i class="port-mileage__diamond" />水路港航里程概览
                </span>
                <span class="port-mileage__chip">单位：km</span>
            </div>
            <div class="port-mileage__overview-grid">
                <div
                    v-for="item in portOverview"
                    :key="item.key"
                    class="port-mileage__overview-item"
                >
                    <div class="port-mileage__overview-value">
                        {{ displayValue(item.value) }}<em v-if="item.value !== '' && item.value != null">{{ item.unit }}</em>
                    </div>
                    <span class="port-mileage__overview-label">{{ item.label }}</span>
                </div>
            </div>
        </section>

        <!-- 航道等级里程分布 -->
        <section class="port-mileage__section port-mileage__section--grade">
            <div class="port-mileage__head">
                <span class="port-mileage__title">
                    <i class="port-mileage__diamond" />航道等级里程分布
                </span>
                <span class="port-mileage__chip">单位：km</span>
            </div>
            <div class="port-mileage__grade-body">
                <div class="port-mileage__chart">
                    <Pie3DChart :data="channelGrades" :distance="180" />
                    <div class="port-mileage__chart-center">
                        <strong>{{ formatCount(totalMileage) }}</strong>
                        <span>总里程(km)</span>
                    </div>
                </div>
                <ul class="port-mileage__legend">
                    <li v-for="item in channelGrades" :key="item.name" class="port-mileage__legend-item">
                        <i class="port-mileage__dot" :style="{ backgroundColor: item.color }" />
                        <span class="port-mileage__legend-name">{{ item.name }}</span>
                        <span class="port-mileage__legend-value">{{ displayValue(item.value) }}</span>
                        <span class="port-mileage__legend-percent">{{ item.percent === '' || item.percent == null ? '-' : `${item.percent}%` }}</span>
                    </li>
                </ul>
            </div>
        </section>

        <!-- 行政区划里程分布 TOP5 -->
        <section class="port-mileage__section port-mileage__section--top">
            <div class="port-mileage__head">
                <span class="port-mileage__title">
                    <i class="port-mileage__diamond" />行政区划里程分布TOP5
                </span>
            </div>
            <ul class="port-mileage__top-list">
                <li v-for="(item, index) in portTop5" :key="item.name" class="port-mileage__top-item">
                    <span :class="['port-mileage__top-badge', `is-${item.tone}`]">NO.{{ index + 1 }}</span>
                    <span class="port-mileage__top-name">{{ item.name }}</span>
                    <span class="port-mileage__top-track">
                        <i :style="{ width: `${item.width}%` }" />
                    </span>
                    <span class="port-mileage__top-value">{{ displayValue(item.value) }}</span>
                </li>
            </ul>
        </section>
    </div>
</template>

<script>
import Pie3DChart from '../../Pie3DChart'
import { formatNumber } from '../../overview'
import { formatCount, displayValue, loadRegions } from '../../constants'
import { getMileageOverview } from '@/api/facilityManager/facilityOverview'
import { buildPortOverview, buildChannelGrades, buildPortTop5 } from './portMileage'

// 接口 GET /v1/link/facilities/mileage?domain=port
export default {
    name: 'PortMileage',
    components: { Pie3DChart },
    props: {
        category: {
            type: String,
            default: 'port'
        },
        regionCode: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            // 初始骨架：卡片/文案保留，数值置空，接口无数据时模块不消失
            portOverview: buildPortOverview(null, []),
            channelGrades: [],
            portTop5: [],
            totalMileage: ''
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
        displayValue,
        fetchOverview() {
            Promise.all([
                loadRegions(),
                getMileageOverview({ domain: 'port', regionCode: this.regionCode || undefined })
            ]).then(([regions, res]) => {
                const data = res.data || {}
                const dist = data.distribution || {}
                const gradeItems = dist.technicalGrade || []
                this.totalMileage = data.overview ? data.overview.length : ''
                this.portOverview = buildPortOverview(data.overview, gradeItems)
                this.channelGrades = buildChannelGrades(gradeItems)
                this.portTop5 = buildPortTop5(dist.regionCode, regions.nameMap)
            }).catch(() => {})
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
