<template>
    <div class="yard-detail">
        <div class="yard-detail__breadcrumb">
            <span>当前记录：<strong>{{ row.name }}</strong></span>
            <span class="yard-detail__crumb-from">来自 设施情况（堆场）</span>
            <button class="yard-detail__back" type="button" @click="$emit('back')">← 返回上级</button>
        </div>

        <!-- 堆场基础信息：箱区容量/今日预约取自点击行，其余为确定性假数据 -->
        <section class="yard-detail__card">
            <div class="yard-detail__card-head">
                <div class="yard-detail__card-title">堆场基础信息</div>
                <span class="yard-detail__tag">易港通 · 堆场备案库</span>
                <span class="yard-detail__tag yard-detail__tag--day">日更新</span>
            </div>
            <div class="yard-detail__kpis">
                <div v-for="kpi in kpis" :key="kpi.label" class="yard-detail__kpi">
                    <div class="yard-detail__kpi-label">{{ kpi.label }}</div>
                    <div class="yard-detail__kpi-value">{{ kpi.value }}<small>{{ kpi.unit }}</small></div>
                </div>
            </div>
            <div class="yard-detail__kv-grid">
                <div v-for="item in kvList" :key="item.label" class="yard-detail__kv" :class="{ 'yard-detail__kv--wide': item.span === 2 }">
                    <span class="yard-detail__kv-label">{{ item.label }}</span>
                    <span class="yard-detail__kv-value">{{ item.value }}</span>
                </div>
            </div>
        </section>

        <!-- 近 12 个月堆存量趋势 -->
        <section class="yard-detail__card">
            <div class="yard-detail__card-title">近 12 个月堆存量（TEU）</div>
            <div ref="chart" class="yard-detail__chart" />
        </section>

        <!-- 箱型与堆存结构 -->
        <section class="yard-detail__card">
            <div class="yard-detail__card-head">
                <div class="yard-detail__card-title">箱型与堆存结构</div>
                <el-button size="mini" class="yard-detail__export">导出</el-button>
            </div>
            <div class="yard-detail__table">
                <div class="yard-detail__row yard-detail__row--head" :style="gridStyleOf(columns.length)">
                    <span v-for="column in columns" :key="column">{{ column }}</span>
                </div>
                <div v-for="box in boxes" :key="box[0]" class="yard-detail__row" :style="gridStyleOf(columns.length)">
                    <span v-for="(cell, index) in box" :key="index">{{ cell }}</span>
                </div>
            </div>
        </section>

        <!-- 近 6 日进出港作业 -->
        <section class="yard-detail__card">
            <div class="yard-detail__card-head">
                <div class="yard-detail__card-title">近 6 日进出港作业</div>
                <el-button size="mini" class="yard-detail__export">导出</el-button>
            </div>
            <div class="yard-detail__table">
                <div class="yard-detail__row yard-detail__row--head" :style="gridStyleOf(operationsColumns.length)">
                    <span v-for="column in operationsColumns" :key="column">{{ column }}</span>
                </div>
                <div v-for="operation in operations" :key="operation[0]" class="yard-detail__row" :style="gridStyleOf(operationsColumns.length)">
                    <span v-for="(cell, index) in operation" :key="index">{{ cell }}</span>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import EChartMixin from '@/views/screen/mixins/echarts'
import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { seededRandom } from '../../utils'

// 堆场详情二级页：接口未就绪，用堆场使用列表点击行派生的确定性假数据搭建页面
const BOX_TYPES = ['20GP', '40GP', '40HQ', '45HQ', '冷冻箱', '危险箱']
const BOX_WEIGHTS = [22, 24, 14, 20, 12, 8]
const COMPANIES = ['宁波港通供应链有限公司', '宁波舟山港集团储运有限公司', '宁波梅山保税港区物流有限公司', '宁波北仑集运有限公司']
const WORK_TIMES = ['06:00 - 23:00', '00:00 - 24:00', '07:00 - 22:00']
const YARD_TYPES = ['公共堆场', '自有堆场', '租赁堆场']
const STREETS = ['兴奋路', '霞浦路', '招宝山路', '大碶路', '白峰路']

export default {
    name: 'YardDetail',
    mixins: [EChartMixin],
    props: {
        // 堆场使用列表点击行：name/regionName/capacity(箱区容量 TEU)/reservation(今日预约)
        row: {
            type: Object,
            required: true
        }
    },
    data() {
        const random = seededRandom(this.row.name + 'yard')
        const pick = list => list[Math.floor(random() * list.length)]
        const capacity = Number(String(this.row.capacity || '').replace(/,/g, '')) || 0
        const reservation = Number(this.row.reservation) || 0
        // 空箱率 36%~62%，当前在场 = 箱区容量 ×（1 - 空箱率）
        const emptyRate = 36 + random() * 26
        const occupied = Math.round(capacity * (1 - emptyRate / 100))
        const rateText = emptyRate.toFixed(1) + '%'
        // 箱型构成：按权重拆分当前在场箱量
        const total = BOX_WEIGHTS.reduce((sum, weight) => sum + weight, 0)
        const boxes = BOX_TYPES.map((type, index) => {
            const count = Math.round(occupied * BOX_WEIGHTS[index] / total)
            return [type, count.toLocaleString(), (count / (occupied || 1) * 100).toFixed(1) + '%', (1.5 + random() * 3.5).toFixed(1)]
        })
        // 近 6 日进出港作业：2026-11-05 起递增
        const operations = []
        for (let i = 0; i < 6; i++) {
            operations.push([
                `2026-11-${String(i + 5).padStart(2, '0')}`,
                (40 + Math.floor(random() * 180)).toLocaleString(),
                (40 + Math.floor(random() * 160)).toLocaleString(),
                (1500 + Math.floor(random() * 7500)).toLocaleString(),
                (55 + random() * 40).toFixed(1) + '%'
            ])
        }
        return {
            kpis: [
                { label: '箱区容量', value: capacity.toLocaleString(), unit: ' TEU' },
                { label: '当前在场', value: occupied.toLocaleString(), unit: ' TEU' },
                { label: '今日预约', value: reservation.toLocaleString(), unit: ' 单' },
                { label: '空箱率', value: rateText, unit: '' }
            ],
            kvList: [
                { label: '堆场名称', value: this.row.name || '-' },
                { label: '堆场编码', value: `NB-YD-${1000 + Math.floor(random() * 9000)}` },
                { label: '所在区县', value: this.row.regionName || '-' },
                { label: '堆场类型', value: pick(YARD_TYPES) },
                { label: '箱区容量', value: `${capacity.toLocaleString()} TEU` },
                { label: '当前在场', value: `${occupied.toLocaleString()} TEU` },
                { label: '详细地址', value: `${this.row.regionName || ''}${pick(STREETS)}${Math.floor(random() * 500 + 50)}号`, span: 2 },
                { label: '运营单位', value: pick(COMPANIES) },
                { label: '作业时间', value: pick(WORK_TIMES) },
                { label: '空箱率', value: rateText },
                { label: '接入时间', value: `202${Math.floor(random() * 3) + 3}-0${Math.floor(random() * 9) + 1}-12` },
                { label: '更新时间', value: '2026-11-11 08:00' }
            ],
            columns: ['箱型', '在场箱量', '箱型占比', '平均堆存天'],
            boxes,
            operationsColumns: ['日期', '进场箱量', '出场箱量', '在场箱量', '周转率'],
            operations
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
            const capacity = Number(String(this.row.capacity || '').replace(/,/g, '')) || 0
            const months = []
            const base = new Date()
            for (let i = 11; i >= 0; i--) {
                const date = new Date(base.getFullYear(), base.getMonth() - i, 1)
                months.push(`${String(date.getFullYear()).slice(2)}-${String(date.getMonth() + 1).padStart(2, '0')}`)
            }
            // 月度堆存量在箱区容量 45%~75% 区间波动
            const values = months.map((month, index) => Math.round(capacity * (0.45 + seededRandom(this.row.name + 'm' + index)() * 0.3)))
            this.chart.setOption({
                animationDuration: 600,
                tooltip: tooltip({
                    trigger: 'axis',
                    formatter: params => `${params[0].axisValue}<br />${params[0].marker}堆存量 ${params[0].value.toLocaleString()} TEU`
                }),
                grid: grid({ left: 2, right: 6, top: 24, bottom: 0 }),
                xAxis: categoryAxis(months, { axisLabel: axisLabel({ fontSize: 11, interval: 0 }) }),
                yAxis: valueAxis({
                    scale: true,
                    axisLabel: axisLabel({ fontSize: 11 }),
                    splitLine: splitLine('rgba(148, 180, 220, 0.3)')
                }),
                series: [{
                    name: '堆存量',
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
.yard-detail {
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
        &:nth-child(even):not(.yard-detail__row--head) { background: rgba(226, 238, 255, .45); }
    }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__export { margin-left: auto; }
}
</style>
