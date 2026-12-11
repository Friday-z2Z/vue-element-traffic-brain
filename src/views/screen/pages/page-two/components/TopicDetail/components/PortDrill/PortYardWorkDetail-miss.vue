<template>
    <div class="port-drill__stack">
        <!-- 堆场作业概况：4 统计卡 + 堆场档案栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>堆场作业概况</h4>
                <span class="port-drill__tag is-warn">易拥堵·堆场作业</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>作业箱量</span>
                    <div>{{ recordStat.boxes }}<em>箱</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>进场箱量</span>
                    <div>{{ recordStat.inBoxes }}<em>箱</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>平均堆存</span>
                    <div>{{ recordStat.avgDays }}<em>天</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>周转率</span>
                    <div>{{ recordStat.turnover }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>堆场名称</span>
                    <p :title="record.name">{{ record.name }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>所在区县</span>
                    <p>{{ record.region }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>作业箱量</span>
                    <p>{{ recordStat.boxes }} 箱</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>进场箱量</span>
                    <p>{{ recordStat.inBoxes }} 箱</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>出场箱量</span>
                    <p>{{ basic.outBoxes }} 箱</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>平均堆存天数</span>
                    <p>{{ recordStat.avgDays }} 天</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>周转率</span>
                    <p>{{ recordStat.turnover }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>作业时段</span>
                    <p>{{ basic.workTime }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>运营单位</span>
                    <p :title="basic.operator">{{ basic.operator }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>数据更新</span>
                    <p>{{ basic.updatedAt }}</p>
                </div>
            </div>
        </section>

        <!-- 近 6 日作业箱量柱图 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 6 日作业箱量（箱）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <div ref="boxChart" class="port-drill__chart" />
        </section>

        <!-- 作业明细 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>作业明细</h4>
                <el-button size="mini" type="primary" plain @click="onWorkExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="workGridStyle">
                    <span v-for="col in workColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in workRows" :key="row.no" class="port-drill__tr" :style="workGridStyle">
                        <span v-for="col in workColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ row[col.key] }}</span>
                    </div>
                </div>
            </div>
        </section>

        <!-- 分箱型作业量 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>分箱型作业量</h4>
                <el-button size="mini" type="primary" plain @click="onBoxTypeExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="boxGridStyle">
                    <span v-for="col in boxColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in boxRows" :key="row.type" class="port-drill__tr" :style="boxGridStyle">
                        <span v-for="col in boxColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ row[col.key] }}</span>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import * as echarts from 'echarts'
import { exportCsv, lightBarOption } from './shared-miss'

// TODO-miss 演示数据：以下均为原型 mock（除堆场名称/所在区县取自点击行），待接口确认后替换
const basic = {
    outBoxes: 1355,
    workTime: '06:00 - 23:00',
    operator: '宁波安能物流有限公司',
    updatedAt: '2026-11-11 08:00'
}

// TODO-miss 统计卡固定 mock：原型详情作业箱量 3195 与列表行在场箱量（3960）口径不一致，按原型保留，待接口确认
const recordStat = { boxes: 3195, inBoxes: 141, avgDays: '3.8', turnover: '73.9%' }

const boxLabels = ['11-05', '11-06', '11-07', '11-08', '11-09', '11-10']
const boxTrend = [540, 495, 555, 520, 590, 555]

const workRows = [
    { no: 'TCLU8505999', type: '20GP', inTime: '2026-11-02 7:56', outTime: '2026-11-04 14:38', days: '1.2' },
    { no: 'TCLU2935000', type: '40GP', inTime: '2026-11-05 7:38', outTime: '2026-11-10 14:56', days: '3.7' },
    { no: 'TCLU6363999', type: '40HQ', inTime: '2026-11-09 7:16', outTime: '2026-11-07 14:47', days: '2.1' },
    { no: 'TCLU9792999', type: '45HQ', inTime: '2026-11-05 7:47', outTime: '2026-11-03 14:16', days: '4.6' },
    { no: 'TCLU4222000', type: '40HQ', inTime: '2026-11-01 7:25', outTime: '2026-11-09 14:08', days: '3.3' },
    { no: 'TCLU7650999', type: '40GP', inTime: '2026-11-08 7:56', outTime: '2026-11-05 14:25', days: '1.7' }
]

const boxRows = [
    { type: '20GP', boxes: 1153, percent: '30%', days: '4.0' },
    { type: '40GP', boxes: 984, percent: '24%', days: '2.2' },
    { type: '40HQ', boxes: 254, percent: '18%', days: '3.3' },
    { type: '45HQ', boxes: 85, percent: '14%', days: '1.5' },
    { type: '冷藏箱', boxes: 534, percent: '9%', days: '2.6' },
    { type: '框架箱', boxes: 366, percent: '5%', days: '3.7' }
]

const workColumns = [
    { key: 'no', label: '箱号' },
    { key: 'type', label: '箱型' },
    { key: 'inTime', label: '进场时间' },
    { key: 'outTime', label: '出场时间' },
    { key: 'days', label: '堆存天数', num: true }
]

const boxColumns = [
    { key: 'type', label: '箱型' },
    { key: 'boxes', label: '作业箱量', num: true },
    { key: 'percent', label: '占比', num: true },
    { key: 'days', label: '平均堆存', num: true }
]

// 集卡供需运行分析弹窗·堆场作业详情视图（堆场明细行点击显隐切换，非二级弹窗）；
// 数据为演示 mock，待接口确认后替换数据源
export default {
    name: 'PortYardWorkDetail',
    props: {
        record: { type: Object, required: true }
    },
    data() {
        return {
            basic,
            recordStat,
            workColumns,
            boxColumns,
            workRows,
            boxRows,
            chart: null
        }
    },
    computed: {
        workGridStyle() {
            return { gridTemplateColumns: '1.4fr 0.8fr 1.4fr 1.4fr 0.9fr' }
        },
        boxGridStyle() {
            return { gridTemplateColumns: '1fr 1fr 0.8fr 1fr' }
        }
    },
    mounted() {
        // 视图随 transition 重新挂载，挂载后立即绘制
        this.$nextTick(this.draw)
    },
    beforeDestroy() {
        this.dispose()
    },
    methods: {
        onWorkExport() {
            exportCsv('作业明细', workColumns.map(col => col.label), workRows.map(row => workColumns.map(col => row[col.key])))
        },
        onBoxTypeExport() {
            exportCsv('分箱型作业量', boxColumns.map(col => col.label), boxRows.map(row => boxColumns.map(col => row[col.key])))
        },
        dispose() {
            if (this.chart) {
                this.chart.dispose()
                this.chart = null
            }
        },
        draw() {
            this.dispose()
            const el = this.$refs.boxChart
            if (!el) return
            this.chart = echarts.init(Array.isArray(el) ? el[0] : el)
            // 纵轴 3 等分（与原型一致）
            this.chart.setOption(lightBarOption(boxLabels, boxTrend, { max: 750, interval: 250 }))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
