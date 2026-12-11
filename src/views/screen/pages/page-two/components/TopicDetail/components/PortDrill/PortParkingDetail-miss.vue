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
import { exportCsv, lightLineOption, mapKv, DETAIL_MONTH_LABELS } from './shared-miss'
import archiveMixin from './archiveMixin-miss'

// 档案 kv 标签 → 字段映射（5.2 接口 kv 按标签匹配覆盖，未匹配标签的字段显示空态）
const BASIC_LABELS = {
    code: '停车场编码',
    parked: '当前在停',
    vacancyRate: '车位空置率',
    address: '详细地址',
    operator: '运营单位',
    openTime: '开放时间',
    booking: '预约方式',
    contact: '联系人 / 电话',
    joinedAt: '接入时间'
}

// 档案子表列序按原型口径映射（接口文档未给出子表列定义）：
// a1 今日分时段车位使用、a2 近 6 日进出与占用，顺序与档案 detail.tables 引用一一对应
const PERIOD_CELLS = ['slot', 'enter', 'exit', 'parking', 'occupancy']
const DAILY_CELLS = ['date', 'enter', 'exit', 'peak', 'turnover']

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

// TODO-miss 停车场使用趋势折线无对应接口数据，保留演示值
const parkingTrend = [255, 232, 245, 218, 228, 262, 277, 248, 252, 232, 258, 282]

// 涉港企业分析弹窗·停车场详情视图（停车场列表行点击显隐切换，非二级弹窗）；
// 档案数据走 5.2/5.3 通用接口（kv 栅格 + a1/a2 子表），无档案字段显示空态
export default {
    name: 'PortParkingDetail',
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            periodColumns,
            dailyColumns,
            periodRows: [],
            dailyRows: [],
            chart: null
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS }
        },
        childTables() {
            return [
                { target: 'periodRows', keys: PERIOD_CELLS },
                { target: 'dailyRows', keys: DAILY_CELLS }
            ]
        },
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
            exportCsv('今日分时段车位使用', periodColumns.map(col => col.label), this.periodRows.map(row => periodColumns.map(col => row[col.key])))
        },
        onDailyExport() {
            exportCsv('近6日进出与占用', dailyColumns.map(col => col.label), this.dailyRows.map(row => dailyColumns.map(col => row[col.key])))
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
