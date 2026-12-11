<template>
    <ScreenDialog :visible="visible" :width="960" :title="profileTitle" @update:visible="$emit('update:visible', $event)">
        <div class="danger-fusion-profile">
            <!-- 档案大卡：副标题（点击表的标题）+ 统计卡 + 违规车辆明细为一个整体 -->
            <section class="danger-fusion-profile__panel">
                <div class="danger-fusion-profile__head">
                    <div class="danger-fusion-profile__head-title">{{ headTitle }}</div>
                    <span class="danger-fusion-profile__tag">运输状态融合</span>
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

            <!-- 近 12 个月违规次数柱图 -->
            <section class="danger-fusion-profile__card">
                <div class="danger-fusion-profile__card-title">近 12 个月违规次数（次）</div>
                <EnterpriseCylinderBar
                    class="danger-fusion-profile__chart"
                    :names="violationMonths"
                    :series="violationSeries"
                    :max="5"
                    :interval="1"
                    :show-legend="false"
                />
            </section>

            <!-- 违规记录表 -->
            <section class="danger-fusion-profile__card">
                <div class="danger-fusion-profile__card-head">
                    <div class="danger-fusion-profile__card-title">违规记录</div>
                    <button class="danger-fusion-profile__export" type="button">导出</button>
                </div>
                <div class="danger-fusion-profile__table">
                    <div class="danger-fusion-profile__row danger-fusion-profile__row--head" :style="recordGrid">
                        <span v-for="column in recordColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="item in recordRows"
                        :key="`${item.time}-${item.type}`"
                        class="danger-fusion-profile__row"
                        :style="recordGrid"
                    >
                        <span>{{ item.time }}</span>
                        <span>{{ item.type }}</span>
                        <span>{{ item.place }}</span>
                        <span><i class="danger-fusion-profile__status is-warn">{{ item.result }}</i></span>
                    </div>
                </div>
            </section>

            <!-- 融合比对结果表 -->
            <section class="danger-fusion-profile__card">
                <div class="danger-fusion-profile__card-head">
                    <div class="danger-fusion-profile__card-title">融合比对结果</div>
                    <button class="danger-fusion-profile__export" type="button">导出</button>
                </div>
                <div class="danger-fusion-profile__table">
                    <div class="danger-fusion-profile__row danger-fusion-profile__row--head" :style="compareGrid">
                        <span v-for="column in compareColumns" :key="column">{{ column }}</span>
                    </div>
                    <div
                        v-for="item in compareRows"
                        :key="item.field"
                        class="danger-fusion-profile__row"
                        :style="compareGrid"
                    >
                        <span>{{ item.field }}</span>
                        <span>{{ item.waybill }}</span>
                        <span>{{ item.track }}</span>
                        <span><i class="danger-fusion-profile__status is-warn">{{ item.conclusion }}</i></span>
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

// 近 12 个月违规次数（次）mock：06月-11月（待接口确认后替换）
const VIOLATION_MONTHS = ['06月', '07月', '08月', '09月', '10月', '11月']
const VIOLATION_VALUES = [2, 4, 1, 4, 2, 2]

// 违规记录 mock（处理结果橙色药丸）
const RECORD_ROWS = [
    { time: '2026-11-02 08:47', type: '超载', place: '江北区慈城镇', result: '罚款' },
    { time: '2026-11-03 10:26', type: '超速', place: '江北区慈城镇', result: '警告' },
    { time: '2026-11-04 12:12', type: '疲劳驾驶', place: '江北区慈城镇', result: '停运整改' },
    { time: '2026-11-05 14:38', type: '违规进港', place: '江北区慈城镇', result: '警告' }
]

// 融合比对结果 mock（结论橙色药丸）
const COMPARE_ROWS = [
    { field: '行驶时间', waybill: '6.2 h', track: '9.8 h', conclusion: '时间矛盾' },
    { field: '行驶路线', waybill: '北仑—上海', track: '北仑—苏州', conclusion: '路线不符' },
    { field: '装载重量', waybill: '18.5 吨', track: '24.1 吨', conclusion: '重量矛盾' }
]

// 违规车辆概况子弹窗：融合分析弹窗「违规车辆清单」点击行打开；
// 车牌号 / 违规类型 / 违规时间 / 处置状态由点击行驱动，
// 违规次数、所属企业、记录与比对结果暂为静态 mock，待接口确认后替换
export default {
    name: 'FreightDangerViolationProfileDialog',
    components: { ScreenDialog, EnterpriseCylinderBar },
    props: {
        visible: { type: Boolean, default: false },
        // 点击的违规清单行（plate/type/time/status）
        row: { type: Object, default: null },
        // 来源表标题（副标题展示）
        sourceTitle: { type: String, default: '' }
    },
    data() {
        return {
            recordColumns: ['时间', '违规类型', '地点', '处理结果'],
            compareColumns: ['比对项', '运单数据', '轨迹数据', '结论'],
            violationMonths: VIOLATION_MONTHS,
            violationSeries: [{ name: '违规次数', data: VIOLATION_VALUES, color: '#2D87FF' }],
            recordRows: RECORD_ROWS,
            compareRows: COMPARE_ROWS
        }
    },
    computed: {
        plate() {
            return (this.row && this.row.plate) || '—'
        },
        // 弹窗标题 = 车牌号 + 违规车辆概况
        profileTitle() {
            return `${this.plate} · 违规车辆概况`
        },
        // 副标题 = 点击表的标题（接口失败时回落固定文案）
        headTitle() {
            return this.sourceTitle || '违规车辆清单'
        },
        violationType() {
            // 行类型形如「有定位无运单(车辆非正常不在线)」，统计卡取括号前主类型
            const type = (this.row && this.row.type) || '—'
            return type.split('(')[0]
        },
        dealStatus() {
            return (this.row && this.row.status === '已处理') ? '已处置' : '处置中'
        },
        violationCount() {
            return 8 + hash(this.plate, 6)
        },
        statCards() {
            return [
                { label: '违规次数', value: this.violationCount, unit: '次' },
                { label: '违规类型', value: this.violationType, unit: '' },
                { label: '最近违规', value: (this.row && this.row.time) || '—', unit: '' },
                { label: '处置状态', value: this.dealStatus, unit: '' }
            ]
        },
        metaItems() {
            return [
                { label: '车牌号', value: this.plate },
                { label: '所属企业', value: `宁波${['万顺', '安能', '陆港', '港荣'][hash(this.plate, 4)]}货运有限公司` },
                { label: '违规次数', value: `${this.violationCount} 次` },
                { label: '违规类型', value: (this.row && this.row.type) || '—' },
                { label: '最近违规时间', value: (this.row && this.row.time) || '—' },
                { label: '融合数据源', value: '卡口 + 卫星定位 + 电子运单' },
                { label: '车辆状态', value: this.dealStatus === '已处置' ? '正常营运' : '停运整改' },
                { label: '处置状态', value: this.dealStatus },
                { label: '数据更新', value: '2026-11-03 8:08' }
            ]
        },
        recordGrid() {
            return { gridTemplateColumns: '1.4fr 1fr 1.3fr 1fr' }
        },
        compareGrid() {
            return { gridTemplateColumns: '1fr 1.2fr 1.2fr 1fr' }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './dangerFusionProfileDialog.scss';
</style>
