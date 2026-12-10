<template>
    <div class="booking-detail">
        <div class="booking-detail__breadcrumb">
            <span>当前记录：<strong>{{ row.name }}</strong></span>
            <span class="booking-detail__crumb-from">来自 预约情况（{{ typeLabel }}）</span>
            <button class="booking-detail__back" type="button" @click="$emit('back')">← 返回上级</button>
        </div>

        <!-- 预约情况：KPI + 档案字段（数据源标记 易港通·预约进场记录） -->
        <section class="booking-detail__card">
            <div class="booking-detail__card-head">
                <div class="booking-detail__card-title">预约情况</div>
                <span class="booking-detail__tag">易港通 · 预约进场记录</span>
                <span class="booking-detail__tag booking-detail__tag--day">日更新</span>
            </div>
            <div class="booking-detail__kpis">
                <div v-for="kpi in kpis" :key="kpi.label" class="booking-detail__kpi">
                    <div class="booking-detail__kpi-label">{{ kpi.label }}</div>
                    <div class="booking-detail__kpi-value">{{ kpi.value }}<small>{{ kpi.unit }}</small></div>
                </div>
            </div>
            <div class="booking-detail__kv-grid">
                <div v-for="item in kvList" :key="item.label" class="booking-detail__kv">
                    <span class="booking-detail__kv-label">{{ item.label }}</span>
                    <span class="booking-detail__kv-value">{{ item.value }}</span>
                </div>
            </div>
        </section>

        <!-- 近 12 个月该场预约量趋势 -->
        <section class="booking-detail__card">
            <div class="booking-detail__card-title">近 12 个月该场预约量（单）</div>
            <div ref="chart" class="booking-detail__chart" />
        </section>

        <!-- 该场预约记录 -->
        <section class="booking-detail__card">
            <div class="booking-detail__card-head">
                <div class="booking-detail__card-title">该场预约记录</div>
                <el-button size="mini" class="booking-detail__export">导出</el-button>
            </div>
            <div class="booking-detail__table">
                <div class="booking-detail__row booking-detail__row--head" :style="gridStyleOf(recordColumns.length)">
                    <span v-for="column in recordColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="record in records" :key="record[0]" class="booking-detail__row" :style="gridStyleOf(recordColumns.length)">
                    <template v-for="(cell, index) in record">
                        <span v-if="index === record.length - 1" :key="index + '-status'" :class="cell.className">{{ cell.text }}</span>
                        <span v-else :key="index">{{ cell }}</span>
                    </template>
                </div>
            </div>
        </section>

        <!-- 分时段预约与履约 -->
        <section class="booking-detail__card">
            <div class="booking-detail__card-head">
                <div class="booking-detail__card-title">分时段预约与履约</div>
                <el-button size="mini" class="booking-detail__export">导出</el-button>
            </div>
            <div class="booking-detail__table">
                <div class="booking-detail__row booking-detail__row--head" :style="gridStyleOf(periodColumns.length)">
                    <span v-for="column in periodColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="period in periods" :key="period[0]" class="booking-detail__row" :style="gridStyleOf(periodColumns.length)">
                    <span v-for="(cell, index) in period" :key="index">{{ cell }}</span>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { seededRandom } from '../../utils'

// 停车场/堆场预约详情二级页：接口未就绪，用入场行派生的确定性假数据搭建页面（原型 PDRILLS.bookingPark / bookingYard）
const PERIODS = ['06:00-08:00', '08:00-10:00', '10:00-12:00', '14:00-16:00', '16:00-18:00', '18:00-20:00']
const BOOK_SLOTS = ['06:00-09:00', '08:00-11:00', '10:00-13:00', '14:00-17:00', '16:00-19:00', '19:00-22:00']
const PERIOD_SHARES = [9, 22, 26, 18, 15, 10]
const BOX_TYPES = ['45HQ', '40HQ', '40GP', '20GP']
const CHANNELS = ['扫码预约', '易港通 App', '港区调度', '企业代约']
const PLATE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'
// 状态色：ok 绿（已入场/已完成）、warn 橙（待入场）、bad 红（已取消）
const STATUS_POOL = [
    { text: '已入场', className: 'booking-detail__status booking-detail__status--ok' },
    { text: '已入场', className: 'booking-detail__status booking-detail__status--ok' },
    { text: '已完成', className: 'booking-detail__status booking-detail__status--ok' },
    { text: '待入场', className: 'booking-detail__status booking-detail__status--warn' },
    { text: '已入场', className: 'booking-detail__status booking-detail__status--ok' },
    { text: '已取消', className: 'booking-detail__status booking-detail__status--bad' }
]

export default {
    name: 'BookingDetail',
    mixins: [EChartMixin],
    props: {
        // 预约列表点击行：name / regionName 为真实接口值，其余为假数据
        row: {
            type: Object,
            required: true
        },
        // parking 停车场预约 / yard 堆场预约
        type: {
            type: String,
            default: 'parking'
        }
    },
    data() {
        const random = seededRandom(this.row.recordCode || this.row.id || this.row.name)
        const pick = list => list[Math.floor(random() * list.length)]
        // 今日预约 180~420 单，已入场约 85%~92%（履约率）
        const total = 180 + Math.floor(random() * 240)
        const arrived = Math.round(total * (0.85 + random() * 0.07))
        const cancelled = Math.floor(random() * 12)
        const waiting = Math.max(0, total - arrived - cancelled)
        const rate = total ? (arrived / total * 100).toFixed(1) + '%' : '-'
        const plateOf = () => {
            let plate = '浙B'
            for (let i = 0; i < 5; i++) plate += PLATE_CHARS[Math.floor(random() * PLATE_CHARS.length)]
            return plate
        }
        // 该场预约记录：6 条，预约单号顺序递增，到场时间随日期递增
        const seqStart = 147000 + Math.floor(random() * 900)
        const records = []
        for (let i = 0; i < 6; i++) {
            const date = new Date(2026, 10, 1 + i)
            const dateLabel = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
            const time = `${String(Math.floor(random() * 10) + 8).padStart(2, '0')}:${String(Math.floor(random() * 60)).padStart(2, '0')}`
            const status = STATUS_POOL[Math.floor(random() * STATUS_POOL.length)]
            const cells = [`YY${seqStart + i}`, plateOf(), BOOK_SLOTS[Math.floor(random() * BOOK_SLOTS.length)]]
            if (this.type === 'yard') cells.push(BOX_TYPES[Math.floor(random() * BOX_TYPES.length)])
            cells.push(`${dateLabel} ${time}`, status)
            records.push(cells)
        }
        // 分时段预约与履约：按时段占比拆分今日预约量
        const periods = PERIODS.map((slot, index) => {
            const count = Math.max(1, Math.round(total * PERIOD_SHARES[index] / 100))
            const got = Math.round(count * (0.82 + random() * 0.14))
            return [slot, count.toLocaleString(), got.toLocaleString(), (got / count * 100).toFixed(1) + '%', Math.floor(random() * 36) + 6 + ' 分钟']
        })
        return {
            kpis: [
                { label: '今日预约', value: total.toLocaleString(), unit: ' 单' },
                { label: '已入场', value: arrived.toLocaleString(), unit: ' 单' },
                { label: '待入场', value: waiting.toLocaleString(), unit: ' 单' },
                { label: '预约履约率', value: rate, unit: '' }
            ],
            kvList: [
                // data() 初始化早于 computed，typeLabel 尚不可用，此处直接判断 type
                { label: `${this.type === 'yard' ? '堆场' : '停车场'}名称`, value: this.row.name || '-' },
                { label: '停车场编码', value: `NB-PK-${4000 + Math.floor(random() * 1000)}` },
                { label: '所在区县', value: this.row.regionName || '-' },
                { label: '今日预约', value: `${total.toLocaleString()} 单` },
                { label: '已入场', value: `${arrived.toLocaleString()} 单` },
                { label: '待入场', value: `${waiting.toLocaleString()} 单` },
                { label: '已取消', value: `${cancelled} 单` },
                { label: '履约率', value: rate },
                { label: '平均场内等待', value: Math.floor(random() * 30) + 8 + ' 分钟' },
                { label: '预约通道', value: pick(CHANNELS) },
                { label: '数据来源', value: '易港通 · 停车场闸口' },
                { label: '更新时间', value: '2026-11-11 09:00' }
            ],
            recordColumns: this.type === 'yard'
                ? ['预约单号', '车牌号', '预约时段', '箱型', '到场时间', '状态']
                : ['预约单号', '车牌号', '预约时段', '到场时间', '状态'],
            records,
            periodColumns: ['时段', '预约单', '已到场', '履约率', '平均等待'],
            periods
        }
    },
    computed: {
        typeLabel() {
            return this.type === 'yard' ? '堆场' : '停车场'
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        gridStyleOf(count) {
            return { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }
        },
        renderChart() {
            if (!this.chart) return
            const random = seededRandom((this.row.recordCode || this.row.name) + 'book')
            const months = []
            const base = new Date()
            for (let i = 11; i >= 0; i--) {
                const date = new Date(base.getFullYear(), base.getMonth() - i, 1)
                months.push(`${String(date.getFullYear()).slice(2)}-${String(date.getMonth() + 1).padStart(2, '0')}`)
            }
            // 月度预约量在今日预约量 8~12 倍区间波动，整体缓升
            const daily = 180 + Math.floor(seededRandom(this.row.name)() * 240)
            const values = months.map((month, index) => Math.round(daily * (8 + random() * 4) * (0.9 + index * 0.02)))
            this.chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    trigger: 'axis',
                    formatter: params => `${params[0].axisValue}<br />${params[0].marker}预约量 ${params[0].value.toLocaleString()} 单`
                }),
                grid: grid({ left: 2, right: 6, top: 24, bottom: 0 }),
                xAxis: categoryAxis(months, { axisLabel: axisLabel({ fontSize: 11, interval: 0 }) }),
                yAxis: valueAxis({
                    scale: true,
                    axisLabel: axisLabel({ fontSize: 11 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    name: '预约量',
                    type: 'line',
                    data: values,
                    smooth: false,
                    symbol: 'emptyCircle',
                    symbolSize: 7,
                    itemStyle: { color: '#2F6BFF' },
                    lineStyle: { color: '#2F6BFF', width: 2 },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
                                { offset: 0, color: 'rgba(47, 124, 245, 0.25)' },
                                { offset: 1, color: 'rgba(47, 124, 245, 0.02)' }
                            ]
                        }
                    }
                }]
            }, true)
        }
    }
}
</script>

<style lang="scss" scoped>
.booking-detail {
    // 设计画布 1080 下弹窗正文可用高度（卡片区 1000 - 头部/边框/内边距），超出部分内部滚动
    max-height: 860px;
    overflow-y: auto;
    &::-webkit-scrollbar {
        width: 6px;
    }
    &::-webkit-scrollbar-thumb {
        background: rgba(120, 150, 190, 0.4);
        border-radius: 3px;
    }
    &__breadcrumb {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 16px;
        color: #8697ad;
        font-size: 12px;
        strong { color: #2d4066; }
    }
    &__back {
        margin-left: auto;
        color: #2f7cf5;
        border: 0;
        background: transparent;
        cursor: pointer;
    }
    &__card {
        padding: 14px 16px;
        margin-bottom: 14px;
        background: #fbfdff;
        border: 1px solid #dbe8f8;
        border-radius: 8px;
    }
    &__card-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
    }
    &__card-title {
        position: relative;
        padding-left: 9px;
        color: #2d4066;
        font-weight: 600;
        &::before {
            content: '';
            position: absolute;
            left: 0;
            top: 3px;
            bottom: 3px;
            width: 3px;
            border-radius: 2px;
            background: #2f7cf5;
        }
    }
    &__card > &__card-title {
        margin-bottom: 12px;
    }
    &__tag {
        padding: 1px 8px;
        color: #2f7cf5;
        font-size: 11px;
        background: rgba(47, 124, 245, .08);
        border-radius: 3px;
        &--day { color: #e6822a; background: rgba(255, 157, 92, .12); }
    }
    &__kpis {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
        margin-bottom: 14px;
    }
    &__kpi {
        padding: 12px 14px;
        background: #f2f8ff;
        border: 1px solid #dbe8f8;
        border-radius: 8px;
    }
    &__kpi-label { color: #8697ad; font-size: 12px; }
    &__kpi-value {
        margin-top: 4px;
        color: #1f6bd6;
        font-size: 22px;
        font-weight: 700;
        font-family: 'D-DIN', 'DIN Alternate', sans-serif;
        small { color: #8697ad; font-size: 12px; font-weight: normal; }
    }
    &__kv-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 1px;
        background: #e2ecf9;
        border: 1px solid #e2ecf9;
        border-radius: 8px;
        overflow: hidden;
    }
    &__kv {
        display: flex;
        gap: 8px;
        padding: 10px 12px;
        background: #fff;
        font-size: 12px;
    }
    &__kv-label { flex-shrink: 0; color: #8697ad; }
    &__kv-value { color: #2d4066; }
    &__chart {
        height: 220px;
        margin-top: 4px;
    }
    &__table {
        border: 1px solid #dbe8f8;
        border-radius: 8px;
        overflow: hidden;
    }
    &__row {
        display: grid;
        gap: 8px;
        align-items: center;
        min-height: 38px;
        padding: 0 14px;
        color: #2d4066;
        font-size: 13px;
        span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        &:nth-child(even):not(.booking-detail__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__status {
        // grid 子项默认 stretch 会把标签背景拉通整列，收缩为内容宽度的胶囊
        justify-self: start;
        width: fit-content;
        padding: 1px 8px;
        font-size: 12px;
        border-radius: 3px;
        &--ok { color: #14a06e; background: rgba(30, 181, 122, .12); }
        &--warn { color: #e6822a; background: rgba(255, 157, 92, .14); }
        &--bad { color: #d84545; background: rgba(216, 69, 69, .1); }
    }
    &__export { margin-left: auto; }
}
</style>
