<template>
    <ScreenDialog :visible="visible" :width="960" :title="profileTitle" @update:visible="$emit('update:visible', $event)">
        <div class="danger-rank-profile">
            <!-- 档案大卡：副标题（点击表的标题）+ 统计卡 + 排名明细为一个整体 -->
            <section class="danger-rank-profile__panel">
                <div class="danger-rank-profile__head">
                    <div class="danger-rank-profile__head-title">{{ headTitle }}</div>
                    <span class="danger-rank-profile__tag">电子运单 + 卫星定位</span>
                    <span class="danger-rank-profile__tag">日更新</span>
                </div>

                <div class="danger-rank-profile__stats">
                    <div v-for="item in statCards" :key="item.label" class="danger-rank-profile__stat">
                        <span class="danger-rank-profile__stat-label">{{ item.label }}</span>
                        <div class="danger-rank-profile__stat-value">
                            {{ item.value }}<em v-if="item.unit">{{ item.unit }}</em>
                        </div>
                    </div>
                </div>
                <div class="danger-rank-profile__meta">
                    <div v-for="item in metaItems" :key="item.label" class="danger-rank-profile__meta-item">
                        <span class="danger-rank-profile__meta-label">{{ item.label }}</span>
                        <span class="danger-rank-profile__meta-value" :title="String(item.value)">{{ item.value }}</span>
                    </div>
                </div>
            </section>

            <!-- 近 12 个月运单量折线 -->
            <section class="danger-rank-profile__card">
                <div class="danger-rank-profile__card-title">近 12 个月运单量（单）</div>
                <CruiseTaxiAreaChart
                    class="danger-rank-profile__chart"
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

            <!-- 运单量前十表 -->
            <section class="danger-rank-profile__card">
                <div class="danger-rank-profile__card-head">
                    <div class="danger-rank-profile__card-title">运单量前十</div>
                    <button class="danger-rank-profile__export" type="button">导出</button>
                </div>
                <div class="danger-rank-profile__table">
                    <div class="danger-rank-profile__row danger-rank-profile__row--head" :style="rankGrid">
                        <span v-for="column in rankColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="(item, order) in waybillRankRows"
                        :key="item.name"
                        class="danger-rank-profile__row"
                        :style="rankGrid"
                    >
                        <span>{{ order + 1 }}</span>
                        <span :title="item.name">{{ item.name }}</span>
                        <span>{{ formatNumber(item.value) }}</span>
                        <span>{{ item.share }}%</span>
                    </div>
                </div>
            </section>

            <!-- 运货重前十表 -->
            <section class="danger-rank-profile__card">
                <div class="danger-rank-profile__card-head">
                    <div class="danger-rank-profile__card-title">运货重前十</div>
                    <button class="danger-rank-profile__export" type="button">导出</button>
                </div>
                <div class="danger-rank-profile__table">
                    <div class="danger-rank-profile__row danger-rank-profile__row--head" :style="rankGrid">
                        <span v-for="column in rankColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="(item, order) in tonnageRankRows"
                        :key="item.name"
                        class="danger-rank-profile__row"
                        :style="rankGrid"
                    >
                        <span>{{ order + 1 }}</span>
                        <span :title="item.name">{{ item.name }}</span>
                        <span>{{ formatNumber(item.value) }}</span>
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

// 运单量前十 / 运货重前十企业排名 mock（待接口确认后替换）
const WAYBILL_RANK_ROWS = [
    { name: '宁海万顺货运有限公司', value: 2396, share: 22 },
    { name: '宁波安能物流有限公司', value: 1256, share: 18 },
    { name: '宁波港荣运输有限公司', value: 3732, share: 14 },
    { name: '宁波陆港供应链有限公司', value: 3284, share: 11 },
    { name: '宁波建俱供应链有限公司', value: 2860, share: 9 },
    { name: '宁波捷港通联运有限公司', value: 2410, share: 8 },
    { name: '宁波澳通运输有限公司', value: 1980, share: 6 },
    { name: '宁波众荣货运有限公司', value: 1540, share: 5 }
]
const TONNAGE_RANK_ROWS = [
    { name: '宁波安能物流有限公司', value: 66100, share: 21 },
    { name: '宁海万顺货运有限公司', value: 58400, share: 18 },
    { name: '宁波港荣运输有限公司', value: 49800, share: 15 },
    { name: '宁波陆港供应链有限公司', value: 42600, share: 12 },
    { name: '宁波捷港通联运有限公司', value: 35200, share: 10 },
    { name: '宁波建俱供应链有限公司', value: 28900, share: 8 },
    { name: '宁波澳通运输有限公司', value: 22600, share: 6 },
    { name: '宁波众荣货运有限公司', value: 17400, share: 5 }
]

// 近 12 个月运单量（单）mock：月份 25-11 起到 26-10（待接口确认后替换）
const TREND_LABELS = ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10']
const TREND_BASE = [210, 232, 248, 226, 264, 238, 252, 276, 244, 286, 310, 292]

// 字符码散列：同一货种映射到固定数值
const hash = (text, base) => String(text || '').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % base

// 排名概况子弹窗：流量流向弹窗「运单量前十与运货重前十明细」表点击行打开；
// 排名 / 货种名称 / 统计口径由点击行（含行索引）+ 维度与区域 prop 驱动，
// 运单量/货运量数值、目的地、两张前十表暂为静态 mock，待接口确认后替换
export default {
    name: 'FreightDangerRankProfileDialog',
    components: { ScreenDialog, CruiseTaxiAreaChart },
    props: {
        visible: { type: Boolean, default: false },
        // 点击的明细行（name/waybillText/tonsText）
        row: { type: Object, default: null },
        // 行索引（0 起）→ 排名展示
        index: { type: Number, default: 0 },
        // 排名维度：'运单量前十' / '运货重前十'
        kind: { type: String, default: '运单量前十' },
        // 所属范围文案：'市内' / '市外'
        scope: { type: String, default: '市内' },
        // 来源表标题（副标题展示，如 市内运单量前十与运货重前十明细）
        sourceTitle: { type: String, default: '' }
    },
    data() {
        return {
            rankColumns: ['排名', '企业 / 流向', this.kind === '运货重前十' ? '货运量(吨)' : '运单量', '占比'],
            waybillRankRows: WAYBILL_RANK_ROWS,
            tonnageRankRows: TONNAGE_RANK_ROWS,
            trendLabels: TREND_LABELS
        }
    },
    computed: {
        cargoName() {
            return (this.row && this.row.name) || '—'
        },
        // 弹窗标题 = 货种 + 排名概况
        profileTitle() {
            return `${this.cargoName} · 排名概况`
        },
        // 副标题 = 点击表的标题（接口失败时回落固定文案）
        headTitle() {
            return this.sourceTitle || '运单量前十与运货重前十明细'
        },
        rank() {
            return this.index + 1
        },
        // 运单量 / 货运量：按行文本数值换算展示（mock）
        waybills() {
            const base = parseFloat(this.row && this.row.waybillText) || 3
            return Math.round(base * 800)
        },
        tons() {
            const base = parseFloat(this.row && this.row.tonsText) || 60
            return Math.round(base * 220)
        },
        share() {
            return [11.3, 18.2, 9.6, 14.8, 22.5][hash(this.cargoName, 5)]
        },
        statCards() {
            return [
                { label: '排名', value: `第 ${this.rank} 位`, unit: '' },
                { label: '运单量', value: formatNumber(this.waybills), unit: '单' },
                { label: '货运量', value: formatNumber(this.tons), unit: '吨' },
                { label: '占该方向', value: `${this.share}%`, unit: '' }
            ]
        },
        metaItems() {
            return [
                { label: '统计口径', value: `${this.scope}运单与运量详情` },
                { label: '排名', value: `第 ${this.rank} 位` },
                { label: '企业 / 流向', value: this.cargoName },
                { label: '运单量', value: `${formatNumber(this.waybills)} 单` },
                { label: '货运量', value: `${formatNumber(this.tons)} 吨` },
                { label: '占该方向', value: `${this.share}%` },
                { label: '主要货类', value: '金属矿石' },
                { label: '目的地城市', value: ['苏州', '杭州', '上海', '嘉兴'][hash(this.cargoName, 4)] },
                { label: '统计周期', value: '2026 年 11 月' },
                { label: '数据来源', value: '电子运单 + 卫星定位' }
            ]
        },
        // 近 12 个月运单量：按货种散列基准波动（mock）
        trendValues() {
            const factor = 0.6 + hash(this.cargoName, 8) / 10
            return TREND_BASE.map(value => Math.max(Math.round(value * factor), 1))
        },
        rankGrid() {
            return { gridTemplateColumns: '0.6fr 2.2fr 1.1fr 0.8fr' }
        }
    },
    methods: {
        formatNumber
    }
}
</script>

<style lang="scss" scoped>
@import './dangerRankProfileDialog.scss';
</style>
