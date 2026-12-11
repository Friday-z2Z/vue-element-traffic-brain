<template>
    <div class="port-structure">
        <!-- 船闸与待泊区概览 -->
        <section class="port-structure__section port-structure__section--overview">
            <div class="port-structure__overview-grid">
                <div
                    v-for="item in overview"
                    :key="item.key"
                    :class="['port-structure__overview-item', { 'is-red': item.tone === 'red' }]"
                >
                    <div class="port-structure__overview-value">
                        {{ formatCount(item.value) }}<em v-if="item.value !== '' && item.value != null">{{ item.unit }}</em>
                    </div>
                    <span class="port-structure__overview-label">{{ item.label }}</span>
                </div>
            </div>
        </section>

        <!-- 船闸运行情况 -->
        <section class="port-structure__section port-structure__section--lock">
            <div class="port-structure__head">
                <span class="port-structure__title">
                    <i class="port-structure__diamond" />船闸运行情况
                </span>
                <span class="port-structure__chip">杭甬运河宁波段</span>
            </div>
            <el-scrollbar class="port-structure__lock-list" wrap-class="scrollbar-wrapper">
                <div v-if="locksLoaded && !shipLocks.length" class="port-structure__empty">当前区县暂无船闸数据</div>
                <div v-for="lock in shipLocks" :key="lock.code" class="port-structure__lock-item">
                    <div class="port-structure__lock-main">
                        <span class="port-structure__lock-name">{{ displayValue(lock.name) }}</span>
                        <em class="port-structure__lock-grade">{{ displayValue(lock.grade) }}</em>
                        <span class="port-structure__lock-status"><i />{{ displayValue(lock.status) }}</span>
                    </div>
                    <div class="port-structure__lock-location">{{ displayValue(lock.location) }}</div>
                    <div class="port-structure__lock-meta">
                        <span>闸室尺度m:<em>{{ displayValue(lock.chamber) }}</em></span>
                        <span>建成年份:<em>{{ displayValue(lock.builtYear) }}</em></span>
                        <span>最近检修:<em>{{ displayValue(lock.lastRepair) }}</em></span>
                    </div>
                </div>
            </el-scrollbar>
        </section>

        <!-- 待泊区·区县分布 -->
        <section class="port-structure__section port-structure__section--berth">
            <div class="port-structure__head">
                <span class="port-structure__title">
                    <i class="port-structure__diamond" />待泊区·区县分布
                </span>
                <span class="port-structure__chip">点击区县查看清单</span>
            </div>
            <div class="port-structure__berth-body">
                <div v-if="waitingLoaded && !berthAreas.length" class="port-structure__empty">当前区县暂无待泊区数据</div>
                <div v-if="berthAreas.length" class="port-structure__chart">
                    <Pie3DChart :data="berthAreas" :distance="145" unit="" />
                    <div class="port-structure__chart-center">
                        <strong>{{ formatCount(waitingTotal) }}<em>处</em></strong>
                        <span>待泊区</span>
                    </div>
                </div>
                <ul class="port-structure__legend">
                    <li v-for="item in berthAreas" :key="item.name" class="port-structure__legend-item">
                        <i class="port-structure__dot" :style="{ backgroundColor: item.color }" />
                        <span class="port-structure__legend-text">
                            <span class="port-structure__legend-name">{{ item.name }}</span>
                            <span class="port-structure__legend-detail">{{ item.detail }}</span>
                        </span>
                        <span class="port-structure__legend-percent">{{ item.percent }}%</span>
                    </li>
                </ul>
            </div>
        </section>
    </div>
</template>

<script>
import Pie3DChart from '../../Pie3DChart'
import { formatNumber } from '../../overview'
import { formatCount, displayValue } from '../../constants'
import { getPortStructuresOverview, getShipLocksList, getWaitingAreasList } from '@/api/facilityManager/facilityOverview'
import { buildStructureOverview, buildShipLocks, buildBerthAreas } from './structure'

// 接口：GET /v1/link/port-structures/overview + GET /v1/link/ship-locks + GET /v1/link/waiting-areas
export default {
    name: 'PortStructure',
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
            overview: buildStructureOverview(null, null),
            shipLocks: [],
            berthAreas: [],
            waitingTotal: '',
            locksLoaded: false,
            waitingLoaded: false,
            requestVersion: 0
        }
    },
    watch: {
        regionCode() {
            this.fetchData()
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        formatNumber,
        formatCount,
        displayValue,
        fetchData() {
            const version = ++this.requestVersion
            const regionCode = this.regionCode || undefined
            this.locksLoaded = false
            this.waitingLoaded = false
            this.shipLocks = []
            this.berthAreas = []
            this.overview = buildStructureOverview(null, null)
            this.waitingTotal = ''
            getPortStructuresOverview({ regionCode }).then((res) => {
                if (version !== this.requestVersion) return
                const data = res.data || {}
                this.overview = buildStructureOverview(data.locks, data.waitingAreas)
                this.waitingTotal = data.waitingAreas && data.waitingAreas.overview
                    ? (data.waitingAreas.overview.total != null ? data.waitingAreas.overview.total : '')
                    : ''
            }).catch(() => {})
            getShipLocksList({ page: 1, pageSize: 100, regionCode }).then((res) => {
                if (version !== this.requestVersion) return
                const data = res.data || {}
                this.shipLocks = buildShipLocks(data.list)
                this.locksLoaded = true
            }).catch(() => {})
            getWaitingAreasList({ page: 1, pageSize: 100, regionCode }).then((res) => {
                if (version !== this.requestVersion) return
                const data = res.data || {}
                this.berthAreas = buildBerthAreas(data.list)
                this.waitingLoaded = true
            }).catch(() => {})
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
