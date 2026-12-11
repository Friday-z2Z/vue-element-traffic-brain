<template>
    <div class="road-facility">
        <!-- 设备概览 -->
        <section class="road-facility__section road-facility__section--overview">
            <div class="road-facility__head">
                <span class="road-facility__title">
                    <i class="road-facility__diamond" />设备概览
                </span>
                <span class="road-facility__chip">本年度累计</span>
            </div>
            <div class="road-facility__overview-grid">
                <div
                    v-for="item in deviceOverview"
                    :key="item.key"
                    :class="['road-facility__overview-item', 'is-clickable', { 'is-orange': item.tone === 'orange' }]"
                    :style="{ backgroundImage: `url('${statBg}')` }"
                    @click="openDeviceList(item.key)"
                >
                    <div class="road-facility__overview-value">
                        {{ formatCount(item.value) }}<em>{{ item.unit }}</em>
                    </div>
                    <span class="road-facility__overview-label">{{ item.label }}</span>
                </div>
            </div>
        </section>

        <!-- 设备在线情况分析 -->
        <section class="road-facility__section road-facility__section--online">
            <div class="road-facility__head">
                <span class="road-facility__title">
                    <i class="road-facility__diamond" />设备在线情况分析
                </span>
                <span class="road-facility__chip">当前在线率 {{ displayValue(onlineRate) }}{{ onlineRate === '' || onlineRate == null ? '' : '%' }}</span>
            </div>
            <div class="road-facility__online-body">
                <div class="road-facility__online-chart">
                    <Pie3DChart :data="onlinePie" />
                    <div class="road-facility__online-center">
                        <strong>{{ displayValue(onlineRate) }}{{ onlineRate === '' || onlineRate == null ? '' : '%' }}</strong>
                        <span>当前在线率</span>
                    </div>
                </div>
                <ul class="road-facility__state-list">
                    <li v-for="item in onlineStates" :key="item.key" class="road-facility__state">
                        <div class="road-facility__state-top">
                            <span class="road-facility__state-label">
                                <i class="road-facility__state-dot" :style="{ backgroundColor: item.color }" />{{ item.label }}
                            </span>
                            <span v-if="item.count !== ''" class="road-facility__state-count">{{ item.count }} 类</span>
                        </div>
                        <div class="road-facility__state-main">
                            <span class="road-facility__state-value">
                                {{ formatCount(item.value) }}<em>处</em>
                            </span>
                            <span v-if="item.percent" class="road-facility__state-percent">{{ item.percent }}%</span>
                        </div>
                        <span class="road-facility__state-track">
                            <i :style="{ width: `${item.width}%`, backgroundColor: item.color }" />
                        </span>
                    </li>
                </ul>
            </div>
            <p class="road-facility__tip">
                <i class="road-facility__tip-dot" />
                离线设备 <strong>{{ formatCount(offlineCount) }} 处</strong>
            </p>
        </section>

        <!-- 设备分布 -->
        <section class="road-facility__section road-facility__section--district">
            <div class="road-facility__head">
                <span class="road-facility__title">
                    <i class="road-facility__diamond" />设备分布
                </span>
                <span class="road-facility__chip">全市各区县 · 当前在线率</span>
            </div>
            <div class="road-facility__district-grid">
                <div
                    v-for="item in deviceDistribution"
                    :key="item.name"
                    class="road-facility__district"
                >
                    <div class="road-facility__district-head">
                        <span class="road-facility__district-name">
                            <img class="road-facility__district-icon" :src="districtIcon" alt="">{{ item.name }}
                        </span>
                        <span
                            v-if="item.percent"
                            :class="['road-facility__district-percent', Number(item.percent) >= 99 ? 'is-good' : 'is-warn']"
                        >● {{ item.percent }}%</span>
                    </div>
                    <div class="road-facility__district-value">{{ formatCount(item.value) }}<em>处</em></div>
                    <span class="road-facility__district-track">
                        <i :style="{ width: `${item.width}%` }" />
                    </span>
                </div>
            </div>
        </section>

        <!-- 设备概览卡片入口：点击任一项打开设施设备清单 -->
        <DeviceListDialog
            :visible.sync="deviceListVisible"
            :category="category"
            :region-code="regionCode"
            :active-key="deviceListKey"
        />
    </div>
</template>

<script>
import DeviceListDialog from './DeviceListDialog'
import Pie3DChart from '../../Pie3DChart'
import { formatNumber } from '../../overview'
import { formatCount, displayValue, loadRegions } from '../../constants'
import statBg from '@/assets/page-one/bg-pre-stat.png'
import districtIcon from '@/assets/page-one/icon-device-layer.png'
import { getDevicesOverview } from '@/api/facilityManager/facilityOverview'
import {
    buildDeviceOverview,
    buildOnlineData,
    buildDeviceDistribution
} from './facility'

// 接口 GET /v1/link/devices/overview?domain=road|port（公路/港航共用本视图）
export default {
    name: 'RoadFacility',
    components: { Pie3DChart, DeviceListDialog },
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
            statBg,
            districtIcon,
            // 初始骨架：卡片/文案保留，数值置空，接口无数据时模块不消失
            deviceOverview: buildDeviceOverview({}, ''),
            onlineRate: '',
            onlinePie: [],
            onlineStates: buildOnlineData({}).onlineStates,
            deviceDistribution: [],
            requestVersion: 0,
            offlineCount: '',
            deviceListVisible: false,
            deviceListKey: 'total'
        }
    },
    watch: {
        regionCode() {
            this.fetchOverview()
        },
        category() {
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
            const version = ++this.requestVersion
            const domain = this.category
            const regionCode = this.regionCode || undefined
            Promise.all([
                loadRegions(),
                getDevicesOverview({ domain, regionCode }),
                regionCode ? getDevicesOverview({ domain }) : Promise.resolve(null)
            ]).then(([regions, res, cityRes]) => {
                if (version !== this.requestVersion) return
                const data = res.data || {}
                const overview = data.overview || {}
                const dist = data.distribution || {}
                this.offlineCount = overview.offlineCount == null ? '' : overview.offlineCount
                this.deviceOverview = buildDeviceOverview(overview, (dist.type || []).length)
                const online = buildOnlineData(overview, dist)
                this.onlineRate = online.onlineRate
                this.onlineStates = online.onlineStates
                this.onlinePie = online.onlinePie
                const cityDist = cityRes ? ((cityRes.data || {}).distribution || {}) : dist
                this.deviceDistribution = buildDeviceDistribution(cityDist.regionCode, regions.nameMap)
            }).catch(() => {})
        },
        openDeviceList(key) {
            this.deviceListKey = key
            this.deviceListVisible = true
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
