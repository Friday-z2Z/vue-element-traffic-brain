<template>
    <ScreenDialog :visible="visible" :width="960" :title="profileTitle" @update:visible="$emit('update:visible', $event)">
        <div class="danger-fusion-profile">
            <!-- 档案大卡：副标题（点击表的标题）+ 统计卡 + 比对概况明细为一个整体 -->
            <section class="danger-fusion-profile__panel">
                <div class="danger-fusion-profile__head">
                    <div class="danger-fusion-profile__head-title">{{ headTitle }}</div>
                    <span class="danger-fusion-profile__tag">多源数据融合比对</span>
                    <span class="danger-fusion-profile__tag">日更新</span>
                </div>

                <div class="danger-fusion-profile__stats">
                    <div v-for="item in statCards" :key="item.label" class="danger-fusion-profile__stat">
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

            <!-- 近 6 个月差异项数量柱图 -->
            <section class="danger-fusion-profile__card">
                <div class="danger-fusion-profile__card-title">近 6 个月差异项数量（项）</div>
                <EnterpriseCylinderBar
                    class="danger-fusion-profile__chart"
                    :names="diffMonths"
                    :series="diffSeries"
                    :max="16"
                    :interval="4"
                    :show-legend="false"
                />
            </section>

            <!-- 比对差异明细表 -->
            <section class="danger-fusion-profile__card">
                <div class="danger-fusion-profile__card-head">
                    <div class="danger-fusion-profile__card-title">比对差异明细</div>
                    <button class="danger-fusion-profile__export" type="button">导出</button>
                </div>
                <div class="danger-fusion-profile__table">
                    <div class="danger-fusion-profile__row danger-fusion-profile__row--head" :style="diffGrid">
                        <span v-for="column in diffColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="item in diffRows"
                        :key="item.field"
                        class="danger-fusion-profile__row"
                        :style="diffGrid"
                    >
                        <span>{{ item.field }}</span>
                        <span :title="item.reported">{{ item.reported }}</span>
                        <span :title="item.verified">{{ item.verified }}</span>
                        <span><i class="danger-fusion-profile__status" :class="diffTone(item.conclusion)">{{ item.conclusion }}</i></span>
                    </div>
                </div>
            </section>

            <!-- 修正记录表 -->
            <section class="danger-fusion-profile__card">
                <div class="danger-fusion-profile__card-head">
                    <div class="danger-fusion-profile__card-title">修正记录</div>
                    <button class="danger-fusion-profile__export" type="button">导出</button>
                </div>
                <div class="danger-fusion-profile__table">
                    <div class="danger-fusion-profile__row danger-fusion-profile__row--head" :style="fixGrid">
                        <span v-for="column in fixColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="item in fixRows"
                        :key="`${item.time}-${item.field}`"
                        class="danger-fusion-profile__row"
                        :style="fixGrid"
                    >
                        <span>{{ item.time }}</span>
                        <span>{{ item.field }}</span>
                        <span>{{ item.before }}</span>
                        <span>{{ item.after }}</span>
                    </div>
                </div>
            </section>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'

const hash = (text, base) => String(text || '').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % base

// 近 6 个月差异项数量（项）mock：06月-11月（待接口确认后替换）
const DIFF_MONTHS = ['06月', '07月', '08月', '09月', '10月', '11月']
const DIFF_VALUES = [14, 14, 14, 9, 8, 7]

// 比对差异明细 mock（结论橙色药丸：名称简写/字符不一致/轴数不符/证件过期）
const DIFF_ROWS = [
    { field: '企业名称', reported: '宁波顺运运输', verified: '宁波顺运运输有限公司', conclusion: '名称简写' },
    { field: '统一社会信用代码', reported: '91330206MA2AF7**', verified: '91330206MA2AF7X8', conclusion: '字符不一致' },
    { field: '车辆轴数', reported: '6 轴', verified: '4 轴', conclusion: '轴数不符' },
    { field: '从业人员资格证', reported: '有效', verified: '已过期', conclusion: '证件过期' }
]

// 修正记录 mock（待接口确认后替换）
const FIX_ROWS = [
    { time: '2026-10-15', field: '企业名称', before: '简写', after: '全称' },
    { time: '2026-09-28', field: '统一社会信用代码', before: '字符缺失', after: '补全' },
    { time: '2026-09-02', field: '车辆轴数', before: '6 轴', after: '4 轴' }
]

// 比对概况子弹窗：融合分析弹窗企业 / 从业人员 / 车辆三张基础数据比对报表点击行打开；
// 比对对象与比对项由点击行驱动，字段数、一致率、明细与修正记录暂为静态 mock，待接口确认后替换
export default {
    name: 'FreightDangerCompareProfileDialog',
    components: { ScreenDialog, EnterpriseCylinderBar },
    props: {
        visible: { type: Boolean, default: false },
        // 点击的报表行（企业 name / 从业人员 name / 车辆 plate）
        row: { type: Object, default: null },
        // 报表类型：'企业' / '从业人员' / '车辆'
        kind: { type: String, default: '企业' },
        // 来源表标题（副标题展示）
        sourceTitle: { type: String, default: '' }
    },
    data() {
        return {
            diffColumns: ['比对项', '企业上报', '平台核验', '结论'],
            fixColumns: ['时间', '修正项', '修正前', '修正后'],
            diffMonths: DIFF_MONTHS,
            diffSeries: [{ name: '差异项', data: DIFF_VALUES, color: '#2D87FF' }],
            diffRows: DIFF_ROWS,
            fixRows: FIX_ROWS
        }
    },
    computed: {
        // 比对对象：企业 / 从业人员取 name，车辆取 plate
        targetName() {
            if (!this.row) return '—'
            return this.row.plate || this.row.name || '—'
        },
        // 弹窗标题 = 比对对象 + 比对概况
        profileTitle() {
            return `${this.targetName} · 比对概况`
        },
        // 副标题 = 点击表的标题（接口失败时回落固定文案）
        headTitle() {
            return this.sourceTitle || '基础数据比对报表'
        },
        diffCount() {
            return (this.row && this.row.result && this.row.result !== '一致') ? 12 : 4
        },
        consistentRate() {
            return this.diffCount > 4 ? '91.0%' : '98.2%'
        },
        // 处理状态：行结论为一致 → 已修正，否则待企业确认
        handleStatus() {
            return (this.row && this.row.result === '一致') ? '已修正' : '待企业确认'
        },
        statCards() {
            return [
                { label: '比对字段', value: 17, unit: '项' },
                { label: '差异项', value: this.diffCount, unit: '项' },
                { label: '一致率', value: this.consistentRate, unit: '' },
                { label: '处理状态', value: this.handleStatus, unit: '' }
            ]
        },
        metaItems() {
            const seed = hash(this.targetName, 900)
            return [
                { label: '比对对象', value: this.targetName },
                { label: '比对字段数', value: '17 项' },
                { label: '差异项数', value: `${this.diffCount} 项` },
                { label: '一致率', value: this.consistentRate },
                { label: '比对批次', value: `BD-${652192 + seed}` },
                { label: '比对时间', value: '2026-11-11 2:56' },
                { label: '数据来源', value: '运政 + 工商 + 公安 + 保险' },
                { label: '处理状态', value: this.handleStatus },
                { label: '经办单位', value: '市交通运输局' },
                { label: '数据更新', value: '2026-11-05 14:38' }
            ]
        },
        diffGrid() {
            return { gridTemplateColumns: '1.2fr 1.4fr 1.4fr 0.9fr' }
        },
        fixGrid() {
            return { gridTemplateColumns: '1fr 1.3fr 1fr 1fr' }
        }
    },
    methods: {
        diffTone(conclusion) {
            return conclusion === '一致' ? 'is-ok' : 'is-warn'
        }
    }
}
</script>

<style lang="scss" scoped>
@import './dangerFusionProfileDialog.scss';
</style>
