<template>
    <ScreenDialog :visible="visible" :width="960" :title="profileTitle" @update:visible="$emit('update:visible', $event)">
        <div class="danger-cargo-profile">
            <!-- 档案大卡：副标题（点击表的标题）+ 统计卡 + 口径明细为一个整体 -->
            <section class="danger-cargo-profile__panel">
                <div class="danger-cargo-profile__head">
                    <div class="danger-cargo-profile__head-title">{{ headTitle }}</div>
                    <span class="danger-cargo-profile__tag">危险运输 · 电子运单</span>
                    <span class="danger-cargo-profile__tag">日更新</span>
                </div>

                <div class="danger-cargo-profile__stats">
                    <div v-for="item in statCards" :key="item.label" class="danger-cargo-profile__stat">
                        <span class="danger-cargo-profile__stat-label">{{ item.label }}</span>
                        <div class="danger-cargo-profile__stat-value">
                            {{ item.value }}<em v-if="item.unit">{{ item.unit }}</em>
                        </div>
                    </div>
                </div>
                <div class="danger-cargo-profile__meta">
                    <div v-for="item in metaItems" :key="item.label" class="danger-cargo-profile__meta-item">
                        <span class="danger-cargo-profile__meta-label">{{ item.label }}</span>
                        <span class="danger-cargo-profile__meta-value" :title="String(item.value)">{{ item.value }}</span>
                    </div>
                </div>
            </section>

            <!-- 近 12 个月该品类运输量折线 -->
            <section class="danger-cargo-profile__card">
                <div class="danger-cargo-profile__card-title">近 12 个月该品类运输量（吨）</div>
                <CruiseTaxiAreaChart
                    class="danger-cargo-profile__chart"
                    name="运输量"
                    :labels="trendLabels"
                    :values="trendValues"
                    :smooth="false"
                    line-color="#2D87FF"
                    dark-color="#1666B8"
                    area-from="rgba(45, 135, 255, 0.24)"
                    area-to="rgba(45, 135, 255, 0.02)"
                />
            </section>

            <!-- 分品类运输量表 -->
            <section class="danger-cargo-profile__card">
                <div class="danger-cargo-profile__card-head">
                    <div class="danger-cargo-profile__card-title">分品类运输量</div>
                    <button class="danger-cargo-profile__export" type="button">导出</button>
                </div>
                <div class="danger-cargo-profile__table">
                    <div class="danger-cargo-profile__row danger-cargo-profile__row--head" :style="categoryGrid">
                        <span v-for="column in categoryColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="item in categoryRows"
                        :key="item.name"
                        class="danger-cargo-profile__row"
                        :style="categoryGrid"
                    >
                        <span>{{ item.name }}</span>
                        <span>{{ formatNumber(item.trips) }}</span>
                        <span>{{ formatNumber(item.tons) }}</span>
                        <span>{{ item.share }}%</span>
                        <span class="is-up">{{ item.yoy }}</span>
                    </div>
                </div>
            </section>

            <!-- 分企业运输量表 -->
            <section class="danger-cargo-profile__card">
                <div class="danger-cargo-profile__card-head">
                    <div class="danger-cargo-profile__card-title">分企业运输量</div>
                    <button class="danger-cargo-profile__export" type="button">导出</button>
                </div>
                <div class="danger-cargo-profile__table">
                    <div class="danger-cargo-profile__row danger-cargo-profile__row--head" :style="companyGrid">
                        <span v-for="column in companyColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="item in companyRows"
                        :key="item.name"
                        class="danger-cargo-profile__row"
                        :style="companyGrid"
                    >
                        <span>{{ item.name }}</span>
                        <span>{{ formatNumber(item.trips) }}</span>
                        <span>{{ formatNumber(item.tons) }}</span>
                        <span>{{ item.share }}%</span>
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

// 分品类运输量 mock（待接口确认后替换）
const CATEGORY_ROWS = [
    { name: '第2类 气体', trips: 7171, tons: 81686, share: 30, yoy: '+5.1%' },
    { name: '第3类 易燃液体', trips: 3773, tons: 20916, share: 26, yoy: '+3.9%' },
    { name: '第4类 易燃固体', trips: 374, tons: 119647, share: 18, yoy: '+11.9%' },
    { name: '第8类 腐蚀品', trips: 5896, tons: 157608, share: 14, yoy: '+13.8%' },
    { name: '第5类 氧化性物质', trips: 2186, tons: 46320, share: 12, yoy: '+2.6%' }
]

// 分企业运输量 mock（待接口确认后替换）
const COMPANY_ROWS = [
    { name: '宁波万顺货运有限公司', trips: 592, tons: 62540, share: 6.1 },
    { name: '宏源供应链有限公司', trips: 1880, tons: 53458, share: 5.4 },
    { name: '宁波安能物流有限公司', trips: 1326, tons: 48210, share: 4.8 },
    { name: '宁波捷港通联运有限公司', trips: 986, tons: 41350, share: 4.1 },
    { name: '宁波建俱供应链有限公司', trips: 864, tons: 36820, share: 3.6 },
    { name: '宁波陆港供应链有限公司', trips: 752, tons: 32140, share: 3.2 },
    { name: '宁波澳通运输有限公司', trips: 638, tons: 28760, share: 2.8 },
    { name: '宁波众荣货运有限公司', trips: 524, tons: 24980, share: 2.4 }
]

// 近 12 个月该品类运输量（吨）mock：月份 25-11 起到 26-10（待接口确认后替换）
const TREND_LABELS = ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10']

// 字符码散列：同一货物映射到固定数值（保证同一行每次展示一致）
const hash = (text, base) => String(text || '').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % base

// 货运量统计口径子弹窗：运行状态弹窗危险货物货运明细（按年/按月）点击行打开；
// 统计卡与口径明细由点击行（货物名称/类别/项别/趟次/吨数）+ 周期 prop 驱动，
// 周转量、平均运距、分品类/分企业表暂为静态 mock，待接口确认后替换
export default {
    name: 'FreightDangerCargoProfileDialog',
    components: { ScreenDialog, CruiseTaxiAreaChart },
    props: {
        visible: { type: Boolean, default: false },
        // 点击的货物行（name/category/item/trips/tons）
        row: { type: Object, default: null },
        // 统计周期文案：'按年' / '按月'（由父弹窗点击的表决定）
        period: { type: String, default: '按月' },
        // 来源表标题（副标题展示，如 危险货物货运明细(按月)）
        sourceTitle: { type: String, default: '' }
    },
    data() {
        return {
            categoryColumns: ['品类', '趟次', '货运量(吨)', '占比', '同比'],
            companyColumns: ['企业', '趟次', '货运量(吨)', '占全市比'],
            categoryRows: CATEGORY_ROWS,
            companyRows: COMPANY_ROWS,
            trendLabels: TREND_LABELS
        }
    },
    computed: {
        cargoName() {
            return (this.row && this.row.name) || '—'
        },
        // 弹窗标题 = 货物名称 + 货运量统计口径
        profileTitle() {
            return `${this.cargoName} · 货运量统计口径`
        },
        // 副标题 = 点击表的标题（接口失败时回落固定文案）
        headTitle() {
            return this.sourceTitle || '危险货物货运明细'
        },
        trips() {
            return (this.row && this.row.trips) || 0
        },
        tons() {
            return (this.row && this.row.tons) || 0
        },
        // 占比 / 同比按货物名散列生成（mock）
        share() {
            return [9.1, 26, 18, 14, 30][hash(this.cargoName, 5)]
        },
        yoy() {
            return ['+1.3%', '+5.1%', '-0.8%', '+3.9%', '+11.9%'][hash(this.cargoName, 5)]
        },
        statCards() {
            return [
                { label: '运输趟次', value: formatNumber(this.trips), unit: '趟' },
                { label: '货运量', value: formatNumber(this.tons), unit: '吨' },
                { label: '占比', value: `${this.share}%`, unit: '' },
                { label: '同比', value: this.yoy, unit: '' }
            ]
        },
        metaItems() {
            const periodText = this.period === '按年' ? '2026 年' : '2026 年 11 月'
            return [
                { label: '统计周期', value: periodText },
                { label: '危险货物类别', value: this.row ? `${this.row.category} · ${this.row.item}` : '—' },
                { label: '运输趟次', value: `${formatNumber(this.trips)} 趟` },
                { label: '货运量', value: `${formatNumber(this.tons)} 吨` },
                { label: '周转量', value: `${formatNumber(Math.round(this.tons * 2.8))} 吨公里` },
                { label: '占比', value: `${this.share}%` },
                { label: '同比', value: this.yoy },
                { label: '平均运距', value: '94 公里' },
                { label: '数据来源', value: '危险运输 · 电子运单' },
                { label: '更新时间', value: '2026-11-11 08:00' }
            ]
        },
        // 近 12 个月运输量：以行吨数为基准按月波动（mock）
        trendValues() {
            const base = Math.max(Math.round(this.tons / 12), 1)
            const offsets = [2, -3, 5, 1, -2, 6, 3, -1, 4, 2, 7, 3]
            return offsets.map(offset => Math.max(base + offset * Math.max(Math.round(base / 20), 1), 0))
        },
        categoryGrid() {
            return { gridTemplateColumns: '1.6fr 1fr 1.1fr 0.8fr 0.8fr' }
        },
        companyGrid() {
            return { gridTemplateColumns: '1.8fr 1fr 1.1fr 0.9fr' }
        }
    },
    methods: {
        formatNumber
    }
}
</script>

<style lang="scss" scoped>
@import './dangerCargoProfileDialog.scss';
</style>
