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

        <!-- 遮罩只盖图表区，面板标题与页签保持可见 -->
        <div v-loading="loading" class="district-share__body logistics-hotspot" role="button" tabindex="0" aria-label="查看区县场站占比详情" @click="$emit('drill', { kind: 'district', initialTab: activeKey })" @keydown.enter.prevent="$emit('drill', { kind: 'district', initialTab: activeKey })" @keydown.space.prevent="$emit('drill', { kind: 'district', initialTab: activeKey })">
            <template v-if="current.items.length">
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
            </template>
            <Empty v-else auto class="u-flex-fill-important" />
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel } from '@/views/screen/components'
import Empty from '@/components/Empty'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { shareTabs, buildShareData } from './data'
import { getFacilitiesDistricts } from '@/api/screen/freight'
import { getBusinessYear, pickData } from '../../../../utils'

// 无数据占位：统计值展示 '-'、列表为空（空状态）
const EMPTY = { total: '-', unit: '场站', items: [] }

export default {
    name: 'DistrictSharePanel',
    components: { ScreenPanel, Empty, Pie3DChart },
    data() {
        return {
            tabs: shareTabs,
            activeKey: 'all',
            // TODO 业务年度预留：当前默认当前年份，待接入统一筛选后替换
            year: getBusinessYear(),
            // 数据加载中：面板遮罩盖在骨架之上，切换页签重新请求时同样置 true
            loading: true,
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
            this.loading = true
            const tab = shareTabs.find(item => item.key === this.activeKey) || shareTabs[0]
            getFacilitiesDistricts({ year: this.year, type: tab.type || undefined })
                .then(res => {
                    const data = pickData(res)
                    // 每个tab独立缓存，切换时不重复请求已拉取的类型；
                    // 失败 / NO_DATA 时同样缓存空数据，展示 '-' 与空状态
                    this.$set(this.shareData, this.activeKey, buildShareData(data || {}))
                })
                .catch(err => {
                    console.warn('[物畅其流] 场地各区县占比接口请求失败', err)
                    this.$set(this.shareData, this.activeKey, buildShareData({}))
                })
                .finally(() => {
                    this.loading = false
                })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
