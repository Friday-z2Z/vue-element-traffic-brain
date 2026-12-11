<template>
    <div class="port-drill__stack">
        <!-- 停车场基础信息：4 统计卡 + 备案信息栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>停车场基础信息</h4>
                <span class="port-drill__tag is-warn">易拥堵</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />停车场备案库</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>泊位总数</span>
                    <div>{{ record.spaces }}<em>个</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>今日预约</span>
                    <div>{{ record.bookings }}<em>单</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>当前在停</span>
                    <div>{{ basic.parked }}<em>辆</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>车位空置率</span>
                    <div>{{ basic.vacancyRate }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>停车场名称</span>
                    <p :title="record.name">{{ record.name }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>停车场编码</span>
                    <p>{{ basic.code }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>所在区县</span>
                    <p>{{ record.region }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>停车场类型</span>
                    <p>{{ record.type }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>泊位总数</span>
                    <p>{{ record.spaces }} 个</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>当前在停</span>
                    <p>{{ basic.parked }} 辆</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>详细地址</span>
                    <p :title="basic.address">{{ basic.address }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>运营单位</span>
                    <p :title="basic.operator">{{ basic.operator }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>开放时间</span>
                    <p>{{ basic.openTime }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>预约方式</span>
                    <p>{{ basic.booking }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>联系人 / 电话</span>
                    <p>{{ basic.contact }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>接入时间</span>
                    <p>{{ basic.joinedAt }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月日均停车折线 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月日均停车（辆次）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <div ref="parkingChart" class="port-drill__chart" />
        </section>

        <!-- 今日分时段车位使用 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>今日分时段车位使用</h4>
                <el-button size="mini" type="primary" plain @click="onPeriodExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="periodGridStyle">
                    <span v-for="col in periodColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in periodRows" :key="row.slot" class="port-drill__tr" :style="periodGridStyle">
                        <span v-for="col in periodColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ row[col.key] }}</span>
                    </div>
                </div>
            </div>
        </section>

        <!-- 近 6 日进出与占用 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 6 日进出与占用</h4>
                <el-button size="mini" type="primary" plain @click="onDailyExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="dailyGridStyle">
                    <span v-for="col in dailyColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in dailyRows" :key="row.date" class="port-drill__tr" :style="dailyGridStyle">
                        <span v-for="col in dailyColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ row[col.key] }}</span>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import * as echarts from 'echarts'
import { exportCsv, lightLineOption, DETAIL_MONTH_LABELS } from './shared-miss'

// TODO-miss 演示数据：以下均为原型 mock（除名称/区县/泊位/预约取自点击行），待接口确认后替换
const basic = {
    code: 'NB-PK-4017',
    parked: 293,
    vacancyRate: '21.9%',
    address: '北仑区新碶街道482号',
    operator: '宁波顺圆运输有限公司',
    openTime: '07:00 - 22:00',
    booking: '易港通 App · 预约进场',
    contact: '李立新 0574-8675019',
    joinedAt: '2024-02-18'
}

const parkingTrend = [255, 232, 245, 218, 228, 262, 277, 248, 252, 232, 258, 282]

const periodRows = [
    { slot: '06:00-08:00', enter: 89, exit: 89, parking: 129, occupancy: '34.4%' },
    { slot: '08:00-10:00', enter: 93, exit: 60, parking: 162, occupancy: '43.2%' },
    { slot: '10:00-12:00', enter: 97, exit: 64, parking: 195, occupancy: '52.0%' },
    { slot: '14:00-16:00', enter: 86, exit: 54, parking: 227, occupancy: '60.5%' },
    { slot: '16:00-18:00', enter: 78, exit: 45, parking: 260, occupancy: '69.3%' },
    { slot: '18:00-20:00', enter: 65, exit: 32, parking: 293, occupancy: '78.1%' }
]

const dailyRows = [
    { date: '2026-11-10', enter: 893, exit: 825, peak: '69.7%', turnover: '2.4' },
    { date: '2026-11-09', enter: 591, exit: 562, peak: '82.7%', turnover: '1.6' },
    { date: '2026-11-08', enter: 777, exit: 759, peak: '61.6%', turnover: '2.1' },
    { date: '2026-11-07', enter: 475, exit: 443, peak: '74.6%', turnover: '1.3' },
    { date: '2026-11-06', enter: 638, exit: 610, peak: '85.9%', turnover: '1.7' },
    { date: '2026-11-05', enter: 823, exit: 809, peak: '64.9%', turnover: '2.2' }
]

const periodColumns = [
    { key: 'slot', label: '时段' },
    { key: 'enter', label: '进场车次', num: true },
    { key: 'exit', label: '出场车次', num: true },
    { key: 'parking', label: '在停车辆', num: true },
    { key: 'occupancy', label: '占用率', num: true }
]

const dailyColumns = [
    { key: 'date', label: '日期' },
    { key: 'enter', label: '进场车次', num: true },
    { key: 'exit', label: '出场车次', num: true },
    { key: 'peak', label: '峰值占用', num: true },
    { key: 'turnover', label: '周转率', num: true }
]

// 涉港企业分析弹窗·停车场详情视图（停车场列表行点击显隐切换，非二级弹窗）；
// 数据为演示 mock，待接口确认后替换数据源
export default {
    name: 'PortParkingDetail',
    props: {
        record: { type: Object, required: true }
    },
    data() {
        return {
            basic,
            periodColumns,
            dailyColumns,
            periodRows,
            dailyRows,
            chart: null
        }
    },
    computed: {
        periodGridStyle() {
            return { gridTemplateColumns: '1.4fr 1fr 1fr 1fr 1fr' }
        },
        dailyGridStyle() {
            return { gridTemplateColumns: '1.4fr 1fr 1fr 1fr 1fr' }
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
        onPeriodExport() {
            exportCsv('今日分时段车位使用', periodColumns.map(col => col.label), periodRows.map(row => periodColumns.map(col => row[col.key])))
        },
        onDailyExport() {
            exportCsv('近6日进出与占用', dailyColumns.map(col => col.label), dailyRows.map(row => dailyColumns.map(col => row[col.key])))
        },
        dispose() {
            if (this.chart) {
                this.chart.dispose()
                this.chart = null
            }
        },
        draw() {
            this.dispose()
            const el = this.$refs.parkingChart
            if (!el) return
            this.chart = echarts.init(Array.isArray(el) ? el[0] : el)
            this.chart.setOption(lightLineOption(DETAIL_MONTH_LABELS, parkingTrend, ' 辆次'))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
