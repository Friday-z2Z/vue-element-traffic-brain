<template>
    <ScreenDialog :visible="visible" :width="960" :title="profileTitle" @update:visible="$emit('update:visible', $event)">
        <div class="danger-direction-profile">
            <!-- 档案大卡：副标题（点击表的标题）+ 统计卡 + 流向明细为一个整体 -->
            <section class="danger-direction-profile__panel">
                <div class="danger-direction-profile__head">
                    <div class="danger-direction-profile__head-title">{{ headTitle }}</div>
                    <span class="danger-direction-profile__tag">电子运单 + 卫星定位</span>
                    <span class="danger-direction-profile__tag">日更新</span>
                </div>

                <div class="danger-direction-profile__stats">
                    <div v-for="item in statCards" :key="item.label" class="danger-direction-profile__stat">
                        <span class="danger-direction-profile__stat-label">{{ item.label }}</span>
                        <div class="danger-direction-profile__stat-value">
                            {{ item.value }}<em v-if="item.unit">{{ item.unit }}</em>
                        </div>
                    </div>
                </div>
                <div class="danger-direction-profile__meta">
                    <div v-for="item in metaItems" :key="item.label" class="danger-direction-profile__meta-item">
                        <span class="danger-direction-profile__meta-label">{{ item.label }}</span>
                        <span class="danger-direction-profile__meta-value" :title="String(item.value)">{{ item.value }}</span>
                    </div>
                </div>
            </section>

            <!-- 近 12 个月该流向运单量折线 -->
            <section class="danger-direction-profile__card">
                <div class="danger-direction-profile__card-title">近 12 个月该流向运单量（单）</div>
                <CruiseTaxiAreaChart
                    class="danger-direction-profile__chart"
                    name="运单量"
                    :labels="trendLabels"
                    :values="trendValues"
                    :smooth="false"
                    line-color="#2D87FF"
                    dark-color="#1666B8"
                    area-from="rgba(45, 135, 255, 0.24)"
                    area-to="rgba(45, 135, 255, 0.02)"
                />
            </section>

            <!-- 分品类流向表 -->
            <section class="danger-direction-profile__card">
                <div class="danger-direction-profile__card-head">
                    <div class="danger-direction-profile__card-title">分品类流向</div>
                    <button class="danger-direction-profile__export" type="button">导出</button>
                </div>
                <div class="danger-direction-profile__table">
                    <div class="danger-direction-profile__row danger-direction-profile__row--head" :style="categoryGrid">
                        <span v-for="column in categoryColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="item in categoryRows"
                        :key="item.name"
                        class="danger-direction-profile__row"
                        :style="categoryGrid"
                    >
                        <span>{{ item.name }}</span>
                        <span>{{ formatNumber(item.waybills) }}</span>
                        <span>{{ formatNumber(item.tons) }}</span>
                        <span>{{ item.share }}%</span>
                    </div>
                </div>
            </section>

            <!-- 流向企业表 -->
            <section class="danger-direction-profile__card">
                <div class="danger-direction-profile__card-head">
                    <div class="danger-direction-profile__card-title">流向企业</div>
                    <button class="danger-direction-profile__export" type="button">导出</button>
                </div>
                <div class="danger-direction-profile__table">
                    <div class="danger-direction-profile__row danger-direction-profile__row--head" :style="companyGrid">
                        <span v-for="column in companyColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="item in companyRows"
                        :key="item.name"
                        class="danger-direction-profile__row"
                        :style="companyGrid"
                    >
                        <span>{{ item.name }}</span>
                        <span>{{ formatNumber(item.trips) }}</span>
                        <span>{{ formatNumber(item.tons) }}</span>
                        <span>{{ item.cargo }}</span>
                    </div>
                </div>
            </section>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import CruiseTaxiAreaChart from '@/views/screen/pages/page-three/components/TopicDetail/components/CruiseTaxiAreaChart'

const formatNumber = value => Number(value || 0).toLocaleString('en-US')

// 分品类流向 mock（待接口确认后替换）
const CATEGORY_ROWS = [
    { name: '金属矿石', waybills: 1371, tons: 16525, share: 28 },
    { name: '煤炭及制品', waybills: 1005, tons: 13366, share: 22 },
    { name: '建筑材料', waybills: 1980, tons: 38970, share: 18 },
    { name: '集装箱重箱', waybills: 1614, tons: 22976, share: 14 },
    { name: '化工原料', waybills: 866, tons: 15080, share: 18 }
]

// 流向企业 mock（待接口确认后替换）
const COMPANY_ROWS = [
    { name: '宁波安能物流有限公司', trips: 587, tons: 1774, cargo: '集装箱重箱' },
    { name: '宁波万顺货运有限公司', trips: 492, tons: 1526, cargo: '金属矿石' },
    { name: '宁波港荣运输有限公司', trips: 438, tons: 1385, cargo: '煤炭及制品' },
    { name: '宁波陆港供应链有限公司', trips: 386, tons: 1204, cargo: '建筑材料' },
    { name: '宁波建俱供应链有限公司', trips: 322, tons: 1068, cargo: '化工原料' },
    { name: '宁波捷港通联运有限公司', trips: 276, tons: 942, cargo: '集装箱重箱' }
]

// 近 12 个月该流向运单量（单）mock：月份 25-11 起到 26-10（待接口确认后替换）
const TREND_LABELS = ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10']
const TREND_BASE = [451, 428, 468, 422, 465, 405, 438, 512, 431, 498, 545, 486]

// 字符码散列：同一流向映射到固定数值
const hash = (text, base) => String(text || '').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % base

// 流向概况子弹窗：流量流向弹窗方向明细表点击行打开；
// 统计卡与流向明细由点击行（方向/运单量/货运量/占比）+ 区域 prop 驱动，
// 起运区域、同比、平均运距、分品类/流向企业表暂为静态 mock，待接口确认后替换
export default {
    name: 'FreightDangerDirectionProfileDialog',
    components: { ScreenDialog, CruiseTaxiAreaChart },
    props: {
        visible: { type: Boolean, default: false },
        // 点击的方向行（name/cars/carsPercent/tons/tonsPercent）
        row: { type: Object, default: null },
        // 所属范围文案：'市内' / '市外'
        scope: { type: String, default: '市内' },
        // 来源表标题（副标题展示，如 市内方向明细）
        sourceTitle: { type: String, default: '' }
    },
    data() {
        return {
            categoryColumns: ['货类', '运单量', '货运量(吨)', '占比'],
            companyColumns: ['企业', '趟次', '货运量(吨)', '主要货类'],
            categoryRows: CATEGORY_ROWS,
            companyRows: COMPANY_ROWS,
            trendLabels: TREND_LABELS
        }
    },
    computed: {
        directionName() {
            return (this.row && this.row.name) || '—'
        },
        // 弹窗标题 = 流向 + 流向概况
        profileTitle() {
            return `${this.directionName} · 流向概况`
        },
        // 副标题 = 点击表的标题（接口失败时回落固定文案）
        headTitle() {
            return this.sourceTitle || '方向明细'
        },
        waybills() {
            return (this.row && this.row.cars) || 0
        },
        tons() {
            return (this.row && this.row.tons) || 0
        },
        share() {
            return (this.row && this.row.carsPercent) || '0'
        },
        statCards() {
            return [
                { label: '运单量', value: formatNumber(this.waybills), unit: '单' },
                { label: '货运量', value: formatNumber(this.tons), unit: '吨' },
                { label: '占比', value: `${this.share}%`, unit: '' },
                { label: '平均运距', value: [149, 186, 132, 164][hash(this.directionName, 4)], unit: '公里' }
            ]
        },
        metaItems() {
            return [
                { label: '流向方向', value: this.directionName },
                { label: '起运区域', value: ['宁海县', '北仑区', '镇海区', '鄞州区'][hash(this.directionName, 4)] },
                { label: '主要货类', value: '第3类 易燃液体' },
                { label: '运单量', value: `${formatNumber(this.waybills)} 单` },
                { label: '货运量', value: `${formatNumber(this.tons)} 吨` },
                { label: '占比', value: `${this.share}%` },
                { label: '同比', value: ['+13.1%', '+8.6%', '+5.2%', '-1.8%'][hash(this.directionName, 4)] },
                { label: '平均运距', value: `${[149, 186, 132, 164][hash(this.directionName, 4)]} 公里` },
                { label: '统计周期', value: '2026 年 11 月' },
                { label: '数据来源', value: '电子运单 + 卫星定位' }
            ]
        },
        // 近 12 个月运单量：以行运单量为基准按月波动（mock）
        trendValues() {
            const base = Math.max(Math.round(this.waybills / 6), 1)
            return TREND_BASE.map(value => Math.max(Math.round(value * base / 451), 1))
        },
        categoryGrid() {
            return { gridTemplateColumns: '1.6fr 1fr 1.2fr 0.8fr' }
        },
        companyGrid() {
            return { gridTemplateColumns: '1.9fr 0.9fr 1.1fr 1fr' }
        }
    },
    methods: {
        formatNumber
    }
}
</script>

<style lang="scss" scoped>
@import './dangerDirectionProfileDialog.scss';
</style>
