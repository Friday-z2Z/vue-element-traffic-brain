<template>
    <ScreenPanel fill class="district-share" title="各区县场地占比情况" :body-padding="14">
        <div class="district-share__tabs">
            <button
                v-for="tab in tabs"
                :key="tab.key"
                type="button"
                :class="['district-share__tab', { 'is-active': tab.key === activeKey }]"
                @click="activeKey = tab.key"
            >{{ tab.label }}</button>
        </div>

        <div class="district-share__body">
            <div class="district-share__chart">
                <Pie3DChart :data="chartData" :distance="130" unit="" />
                <div class="district-share__center">
                    <strong>{{ current.total }}</strong>
                    <span>{{ current.unit }}</span>
                </div>
            </div>

            <ul class="district-share__legend">
                <li v-for="item in current.items" :key="item.name">
                    <i :style="{ backgroundColor: item.color }" />
                    <span class="district-share__name">{{ item.name }}</span>
                    <em>{{ item.value }}</em>
                    <span class="district-share__percent">{{ item.percent }}</span>
                </li>
            </ul>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { shareTabs, buildShareData } from './data'
import { getFacilitiesDistricts } from '@/api/screen/freight'
import { getBusinessYear } from '../../../../utils'

const EMPTY = { total: 0, unit: '场站', items: [] }

export default {
    name: 'DistrictSharePanel',
    components: { ScreenPanel, Pie3DChart },
    data() {
        return {
            tabs: shareTabs,
            activeKey: 'all',
            // TODO 业务年度预留：当前默认当前年份，待接入统一筛选后替换
            year: getBusinessYear(),
            shareData: {}
        }
    },
    computed: {
        current() {
            return this.shareData[this.activeKey] || EMPTY
        },
        chartData() {
            return this.current.items.map(item => ({
                name: item.name,
                value: item.chartValue,
                color: item.color
            }))
        }
    },
    watch: {
        activeKey() {
            this.fetchData()
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        fetchData() {
            const tab = shareTabs.find(item => item.key === this.activeKey) || shareTabs[0]
            getFacilitiesDistricts({ year: this.year, type: tab.type || undefined })
                .then(res => {
                    // 每个tab独立缓存，切换时不重复请求已拉取的类型
                    this.$set(this.shareData, this.activeKey, buildShareData(res.data || {}))
                })
                .catch(() => {})
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
