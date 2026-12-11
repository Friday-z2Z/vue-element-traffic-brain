<template>
    <ScreenDialog :visible="visible" :width="960" :title="profileTitle" @update:visible="$emit('update:visible', $event)">
        <div class="danger-fusion-profile">
            <!-- 档案大卡：副标题（点击表的标题）+ 统计卡 + 异常概况明细为一个整体 -->
            <section class="danger-fusion-profile__panel">
                <div class="danger-fusion-profile__head">
                    <div class="danger-fusion-profile__head-title">{{ headTitle }}</div>
                    <span class="danger-fusion-profile__tag">多源数据融合</span>
                    <span class="danger-fusion-profile__tag">日更新</span>
                </div>

                <div class="danger-fusion-profile__stats">
                    <div v-for="item in statCards" :key="item.label" class="danger-fusion-profile__stat is-tint">
                        <span class="danger-fusion-profile__stat-label">{{ item.label }}</span>
                        <div class="danger-fusion-profile__stat-value">
                            {{ item.value }}<em v-if="item.unit">{{ item.unit }}</em>
                        </div>
                    </div>
                </div>
                <div class="danger-fusion-profile__meta">
                    <div v-for="item in metaItems" :key="item.label" class="danger-fusion-profile__meta-item">
                        <span class="danger-fusion-profile__meta-label">{{ item.label }}</span>
                        <span class="danger-fusion-profile__meta-value" :title="String(item.value)">{{ item.value }}</span>
                    </div>
                </div>
            </section>

            <!-- 近 12 个月融合异常折线 -->
            <section class="danger-fusion-profile__card">
                <div class="danger-fusion-profile__card-title">近 12 个月融合异常（条）</div>
                <CruiseTaxiAreaChart
                    class="danger-fusion-profile__chart"
                    name="融合异常"
                    :labels="trendLabels"
                    :values="trendValues"
                    :smooth="false"
                    line-color="#2D87FF"
                    dark-color="#1666B8"
                    area-from="rgba(45, 135, 255, 0.24)"
                    area-to="rgba(45, 135, 255, 0.02)"
                />
            </section>

            <!-- 异常明细表 -->
            <section class="danger-fusion-profile__card">
                <div class="danger-fusion-profile__card-head">
                    <div class="danger-fusion-profile__card-title">异常明细</div>
                    <button class="danger-fusion-profile__export" type="button">导出</button>
                </div>
                <div class="danger-fusion-profile__table">
                    <div class="danger-fusion-profile__row danger-fusion-profile__row--head" :style="detailGrid">
                        <span v-for="column in detailColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="item in detailRows"
                        :key="item.waybill"
                        class="danger-fusion-profile__row"
                        :style="detailGrid"
                    >
                        <span>{{ item.waybill }}</span>
                        <span>{{ item.field }}</span>
                        <span>{{ item.source }}</span>
                        <span><i class="danger-fusion-profile__status" :class="statusTone(item.status)">{{ item.status }}</i></span>
                    </div>
                </div>
            </section>

            <!-- 处置记录表 -->
            <section class="danger-fusion-profile__card">
                <div class="danger-fusion-profile__card-head">
                    <div class="danger-fusion-profile__card-title">处置记录</div>
                    <button class="danger-fusion-profile__export" type="button">导出</button>
                </div>
                <div class="danger-fusion-profile__table">
                    <div class="danger-fusion-profile__row danger-fusion-profile__row--head" :style="dealGrid">
                        <span v-for="column in dealColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="item in dealRows"
                        :key="`${item.time}-${item.action}`"
                        class="danger-fusion-profile__row"
                        :style="dealGrid"
                    >
                        <span>{{ item.time }}</span>
                        <span>{{ item.action }}</span>
                        <span>{{ item.unit }}</span>
                        <span><i class="danger-fusion-profile__status is-ok">{{ item.result }}</i></span>
                    </div>
                </div>
            </section>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import CruiseTaxiAreaChart from '@/views/screen/pages/page-three/components/TopicDetail/components/CruiseTaxiAreaChart'

const hash = (text, base) => String(text || '').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % base

// 近 12 个月融合异常（条）mock：25-11 起到 26-10（待接口确认后替换）
const TREND_LABELS = ['25-11', '25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10']
const TREND_VALUES = [46, 38, 44, 71, 79, 62, 69, 54, 66, 42, 40, 58]

// 异常明细 mock（待核实橙 / 已补录绿 / 已修正绿）
const DETAIL_ROWS = [
    { waybill: 'WY63401', field: '卸货时间', source: '电子运单', status: '待核实' },
    { waybill: 'WY63402', field: '车辆轨迹', source: '卫星定位', status: '已补录' },
    { waybill: 'WY63403', field: '驾驶员', source: '从业资格库', status: '已修正' },
    { waybill: 'WY63404', field: '货重', source: '磅单', status: '待核实' },
    { waybill: 'WY63405', field: '起运地', source: '电子运单', status: '已补录' }
]

// 处置记录 mock（待接口确认后替换）
const DEAL_ROWS = [
    { time: '2026-11-02 08:38', action: '系统识别', unit: '市交通运输局', result: '已闭环' },
    { time: '2026-11-03 10:47', action: '下发核实', unit: '北仑区交通运输局', result: '已闭环' },
    { time: '2026-11-04 15:20', action: '企业反馈', unit: '宁波海港供应链有限公司', result: '已闭环' }
]

// 融合异常概况子弹窗：融合分析弹窗「营运数据融合异常清单」点击行打开；
// 异常类型 / 涉及对象 / 处置状态由点击行驱动，编号、运单数、明细与处置记录暂为 mock，待接口确认后替换
export default {
    name: 'FreightDangerAbnormalProfileDialog',
    components: { ScreenDialog, CruiseTaxiAreaChart },
    props: {
        visible: { type: Boolean, default: false },
        // 点击的异常清单行（name/type/diff/status）
        row: { type: Object, default: null },
        // 来源表标题（副标题展示）
        sourceTitle: { type: String, default: '' }
    },
    data() {
        return {
            detailColumns: ['运单号', '异常字段', '数据源', '状态'],
            dealColumns: ['时间', '处置动作', '责任单位', '结果'],
            detailRows: DETAIL_ROWS,
            dealRows: DEAL_ROWS,
            trendLabels: TREND_LABELS,
            trendValues: TREND_VALUES
        }
    },
    computed: {
        targetName() {
            return (this.row && this.row.name) || '—'
        },
        // 弹窗标题 = 涉及对象 + 融合异常概况
        profileTitle() {
            return `${this.targetName} · 融合异常概况`
        },
        // 副标题 = 点击表的标题（接口失败时回落固定文案）
        headTitle() {
            return this.sourceTitle || '营运数据融合异常清单'
        },
        abnormalType() {
            return (this.row && this.row.diff) || '—'
        },
        // 处置状态：行状态已处理 → 已闭环，否则处置中
        dealStatus() {
            return (this.row && this.row.status === '已处理') ? '已闭环' : '处置中'
        },
        statCards() {
            return [
                { label: '异常类型', value: this.abnormalType, unit: '' },
                { label: '影响运单', value: 76, unit: '单' },
                { label: '异常等级', value: '高', unit: '' },
                { label: '处置状态', value: this.dealStatus, unit: '' }
            ]
        },
        metaItems() {
            const seed = hash(this.targetName, 900)
            return [
                { label: '异常编号', value: `YC-${971734 + seed}` },
                { label: '涉及对象', value: this.targetName },
                { label: '异常类型', value: this.abnormalType },
                { label: '涉及数据源', value: '运政 + 电子运单 + 卫星定位' },
                { label: '首次发现', value: '2026-11-02 08:38' },
                { label: '持续时长', value: '89 小时' },
                { label: '影响运单', value: '76 单' },
                { label: '异常等级', value: '高' },
                { label: '处置状态', value: this.dealStatus },
                { label: '责任单位', value: '市交通运输局' }
            ]
        },
        detailGrid() {
            return { gridTemplateColumns: '1fr 1.1fr 1.1fr 0.9fr' }
        },
        dealGrid() {
            return { gridTemplateColumns: '1.4fr 1fr 1.6fr 0.9fr' }
        }
    },
    methods: {
        statusTone(status) {
            return status === '待核实' ? 'is-warn' : 'is-ok'
        }
    }
}
</script>

<style lang="scss" scoped>
@import './dangerFusionProfileDialog.scss';
</style>
