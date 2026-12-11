<template>
    <div class="public-bike-basic">
        <div
            v-for="item in stats"
            :key="item.key"
            :class="['public-bike-basic__item', { 'is-active': item.key === activeKey }]"
            :style="{ backgroundImage: `url(${bgImage})` }"
            @click="handleSelect(item.key)"
        >
            <span class="public-bike-basic__icon">
                <img :src="item.icon" alt="">
            </span>
            <span class="public-bike-basic__label">{{ item.label }}</span>
            <span class="public-bike-basic__value">{{ item.value }}<em>{{ item.unit }}</em></span>
        </div>
    </div>
</template>

<script>
import bgImage from '@/assets/page-three/bg-basic-analysis.png'
import enterpriseIcon from '@/assets/page-three/icon-basic-enterprise.png'
import staffIcon from '@/assets/page-three/icon-basic-staff.png'
import stationIcon from '@/assets/page-three/icon-basic-station.png'
import pileIcon from '@/assets/page-three/icon-basic-pile.png'
import { getTopicPanelOverview, pickValue } from '@/api/screen/travel-topics'

// 基础分析四卡 → §14 capacity/overview 的 series 映射（companies/employees/stations/docks）
const STAT_DEFS = [
    { key: 'enterprise', label: '企业数', unit: '家', icon: enterpriseIcon, series: 'companies' },
    { key: 'staff', label: '从业人员数', unit: '人', icon: staffIcon, series: 'employees' },
    { key: 'station', label: '服务网点数', unit: '个', icon: stationIcon, series: 'stations' },
    { key: 'pile', label: '桩位数', unit: '个', icon: pileIcon, series: 'docks' }
]

const pad = num => String(num).padStart(2, '0')

export default {
    name: 'PublicBikeBasic',
    data() {
        return {
            bgImage,
            stats: STAT_DEFS.map(item => ({ ...item, value: '—' })),
            activeKey: 'station'
        }
    },
    mounted() {
        this.fetchStats()
    },
    methods: {
        // §14 基础分析：按日查询（dateFrom 当天、dateTo 次日开区间），接口失败置空
        async fetchStats() {
            const now = new Date()
            const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
            const nextDay = new Date(now)
            nextDay.setDate(nextDay.getDate() + 1)
            const tomorrow = `${nextDay.getFullYear()}-${pad(nextDay.getMonth() + 1)}-${pad(nextDay.getDate())}`
            try {
                const res = await getTopicPanelOverview('publicBike', 'capacity', {
                    dateFrom: today,
                    dateTo: tomorrow,
                    pageSize: 100
                })
                const list = (res && res.data && res.data.list) || []
                this.stats = STAT_DEFS.map(item => {
                    const value = pickValue(list, item.series)
                    return { ...item, value: value === null ? '—' : Number(value).toLocaleString('en-US') }
                })
            } catch (e) {
                // 请求失败保持空值
            }
        },
        handleSelect(key) {
            this.activeKey = key
            this.$emit('select', key)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './PublicBikeBasic.scss';
</style>
