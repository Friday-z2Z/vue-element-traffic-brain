<template>
    <div class="parking-detail">
        <div class="parking-detail__breadcrumb">
            <span>当前记录：<strong>{{ row.name }}</strong></span>
            <span class="parking-detail__crumb-from">来自 停车场情况</span>
            <button class="parking-detail__back" type="button" @click="$emit('back')">← 返回上级</button>
        </div>

        <!-- 基础信息：KPI + 档案字段（数据源标记 易港通·停车场备案库） -->
        <section class="parking-detail__card">
            <div class="parking-detail__card-head">
                <div class="parking-detail__card-title">停车场基础信息</div>
                <span class="parking-detail__tag">易港通 · 停车场备案库</span>
                <span class="parking-detail__tag parking-detail__tag--day">日更新</span>
            </div>
            <div class="parking-detail__kpis">
                <div v-for="kpi in kpis" :key="kpi.label" class="parking-detail__kpi">
                    <div class="parking-detail__kpi-label">{{ kpi.label }}</div>
                    <div class="parking-detail__kpi-value">{{ kpi.value }}<small>{{ kpi.unit }}</small></div>
                </div>
            </div>
            <div class="parking-detail__kv-grid">
                <div v-for="item in kvList" :key="item.label" class="parking-detail__kv" :class="{ 'parking-detail__kv--wide': item.span === 2 }">
                    <span class="parking-detail__kv-label">{{ item.label }}</span>
                    <span class="parking-detail__kv-value">{{ item.value }}</span>
                </div>
            </div>
        </section>

        <!-- 近 12 个月日均停车辆趋势 -->
        <section class="parking-detail__card">
            <div class="parking-detail__card-title">近 12 个月日均停车辆（辆次）</div>
            <div ref="chart" class="parking-detail__chart" />
        </section>

        <!-- 今日分时段车位使用 -->
        <section class="parking-detail__card">
            <div class="parking-detail__card-head">
                <div class="parking-detail__card-title">今日分时段车位使用</div>
                <el-button size="mini" class="parking-detail__export">导出</el-button>
            </div>
            <div class="parking-detail__table">
                <div class="parking-detail__row parking-detail__row--head" :style="gridStyle(slotsColumns)">
                    <span v-for="column in slotsColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="rowItem in slotsRows" :key="rowItem[0]" class="parking-detail__row" :style="gridStyle(slotsColumns)">
                    <span v-for="(cell, index) in rowItem" :key="index">{{ cell }}</span>
                </div>
            </div>
        </section>

        <!-- 近 6 日进出与占用 -->
        <section class="parking-detail__card">
            <div class="parking-detail__card-title">近 6 日进出与占用</div>
            <div class="parking-detail__table">
                <div class="parking-detail__row parking-detail__row--head" :style="gridStyle(recentColumns)">
                    <span v-for="column in recentColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="rowItem in recentRows" :key="rowItem[0]" class="parking-detail__row" :style="gridStyle(recentColumns)">
                    <span v-for="(cell, index) in rowItem" :key="index">{{ cell }}</span>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { seededRandom } from '../../utils'

// 停车场详情二级页：接口未就绪，先用基于入场行派生的确定性假数据搭建页面（原型 PDRILLS.park）
const SLOTS = ['06:00-08:00', '08:00-10:00', '10:00-12:00', '14:00-16:00', '16:00-18:00', '18:00-20:00']
const COMPANIES = ['宁波顺通运输有限公司', '宁波港城物流有限公司', '宁波舟山港集团运输有限公司', '宁波北仑集运物流有限公司']
const PERSONS = ['李立新', '王建国', '陈志伟', '郑海涛']
const OPEN_TIMES = ['00:00 - 24:00', '06:00 - 23:00', '07:00 - 22:00']
const STREETS = ['新碶街道', '霞浦街道', '招宝山街道', '大碶街道', '白峰街道']

export default {
    name: 'ParkingDetail',
    mixins: [EChartMixin],
    props: {
        // 停车场明细列表点击行：name / regionName / capacity / reservationCount 为真实接口值
        row: {
            type: Object,
            required: true
        }
    },
    data() {
        const capacity = Number(this.row.capacity) || 0
        const reservation = Number(this.row.reservationCount) || 0
        const random = seededRandom(this.row.name)
        // 当前在停 72%~84% 车位，空置率随之确定
        const occupied = Math.round(capacity * (0.72 + random() * 0.12))
        const vacancy = capacity ? ((capacity - occupied) / capacity * 100).toFixed(1) + '%' : '-'
        const pick = list => list[Math.floor(random() * list.length)]
        return {
            kpis: [
                { label: '泊位总数', value: capacity.toLocaleString(), unit: ' 个' },
                { label: '今日预约', value: reservation.toLocaleString(), unit: ' 单' },
                { label: '当前在停', value: occupied.toLocaleString(), unit: ' 辆' },
                { label: '车位空置率', value: vacancy, unit: '' }
            ],
            kvList: [
                { label: '停车场名称', value: this.row.name || '-' },
                { label: '停车场编码', value: `NB-PK-${4000 + Math.floor(random() * 1000)}` },
                { label: '所在区县', value: this.row.regionName || '-' },
                { label: '停车场类型', value: random() < 0.4 ? '港内停车场' : '外部停车场' },
                { label: '泊位总数', value: `${capacity.toLocaleString()} 个` },
                { label: '当前在停', value: `${occupied.toLocaleString()} 辆` },
                { label: '详细地址', value: `${this.row.regionName || ''}${pick(STREETS)}${Math.floor(random() * 700 + 100)}号`, span: 2 },
                { label: '运营单位', value: pick(COMPANIES) },
                { label: '开放时间', value: pick(OPEN_TIMES) },
                { label: '预约方式', value: '易港通 App · 预约进场' },
                { label: '联系人 / 电话', value: `${pick(PERSONS)} 0574-${80000000 + Math.floor(random() * 9999999)}` },
                { label: '接入时间', value: `202${Math.floor(random() * 3) + 2}-0${Math.floor(random() * 9) + 1}-18` },
                { label: '数据更新', value: '2026-11-11 08:00' }
            ],
            slotsColumns: ['时段', '进场车次', '出场车次', '在停车辆', '占用率'],
            // 分时段在停数从早到晚爬坡（44% 起），与原型口径一致
            slotsRows: this.buildSlotsRows(capacity, occupied, random),
            recentColumns: ['日期', '进场车次', '出场车次', '峰值占用', '周转率'],
            recentRows: this.buildRecentRows(capacity, random)
        }
    },
    mounted() {
        this.initChartScheduled(this.$refs.chart, () => this.renderChart())
    },
    methods: {
        gridStyle(columns) {
            // 首列时段/日期更宽，其余等分
            return { gridTemplateColumns: `minmax(96px, 1.4fr) repeat(${columns.length - 1}, minmax(0, 1fr))` }
        },
        buildSlotsRows(capacity, occupied, random) {
            const start = Math.round(occupied * 0.44)
            const step = (occupied - start) / (SLOTS.length - 1)
            return SLOTS.map((slot, index) => {
                const current = Math.round(start + step * index)
                const previous = index ? Math.round(start + step * (index - 1)) : start
                const out = Math.round(30 + random() * 90)
                const into = Math.max(1, current - previous + out)
                const rate = capacity ? (current / capacity * 100).toFixed(1) + '%' : '-'
                return [slot, into.toLocaleString(), out.toLocaleString(), current.toLocaleString(), rate]
            })
        },
        buildRecentRows(capacity, random) {
            const rows = []
            const today = new Date('2026-11-11')
            for (let i = 0; i < 6; i++) {
                const date = new Date(today)
                date.setDate(date.getDate() - i)
                const label = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
                const into = Math.round(capacity * (1.1 + random() * 1.3))
                const out = Math.round(into * (0.92 + random() * 0.07))
                const peak = (55 + random() * 34).toFixed(1) + '%'
                const turnover = capacity ? (into / capacity).toFixed(1) : '-'
                rows.push([label, into.toLocaleString(), out.toLocaleString(), peak, turnover])
            }
            return rows
        },
        renderChart() {
            if (!this.chart) return
            const capacity = Number(this.row.capacity) || 0
            const months = []
            const base = new Date()
            for (let i = 11; i >= 0; i--) {
                const date = new Date(base.getFullYear(), base.getMonth() - i, 1)
                months.push(`${String(date.getFullYear()).slice(2)}-${String(date.getMonth() + 1).padStart(2, '0')}`)
            }
            // 日均停车辆 ≈ 泊位数 68% 上下浮动，与原型口径一致
            const values = months.map((month, index) => Math.round(capacity * 0.68 * (0.86 + seededRandom(this.row.name + 'p' + index)() * 0.26)))
            this.chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    trigger: 'axis',
                    formatter: params => `${params[0].axisValue}<br />${params[0].marker}日均停车辆 ${params[0].value.toLocaleString()} 辆次`
                }),
                grid: grid({ left: 2, right: 6, top: 24, bottom: 0 }),
                xAxis: categoryAxis(months, { axisLabel: axisLabel({ fontSize: 11, interval: 0 }) }),
                // scale: true 不强制从 0 起，ECharts 自动取整刻度（避免出现 210/180/170 这类挤在一起的刻度）
                yAxis: valueAxis({
                    scale: true,
                    axisLabel: axisLabel({ fontSize: 11 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    name: '日均停车辆',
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
.parking-detail {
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
    // 裸标题（卡片直接子级，无 card-head 包裹）与下方内容的间距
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
        &--wide { grid-column: span 2; }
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
        &:nth-child(even):not(.parking-detail__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__export { margin-left: auto; }
}
</style>
