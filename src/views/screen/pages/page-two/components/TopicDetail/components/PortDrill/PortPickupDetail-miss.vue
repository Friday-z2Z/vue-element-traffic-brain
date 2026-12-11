<template>
    <div class="port-drill__stack">
        <!-- 提箱预约信息：4 统计卡 + 预约档案栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>提箱预约信息</h4>
                <span class="port-drill__tag is-warn">易拥堵·提箱预约</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>总耗时</span>
                    <div>{{ recordStat.totalHours }}<em>小时</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>超时时长</span>
                    <div>{{ recordStat.overHours }}<em>小时</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>超时原因</span>
                    <div>{{ recordStat.reason }}</div>
                </div>
                <div class="port-drill__stat">
                    <span>处理状态</span>
                    <div>{{ recordStat.handle }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>预约单号</span>
                    <p>{{ basic.bookingNo }}</p>
                </div>
                <!-- TODO-miss 原型此处标签「车牌号」值为提箱单号 TX20261104（疑似错位），按车牌口径取点击行数据，待原型确认 -->
                <div class="port-drill__meta-item">
                    <span>车牌号</span>
                    <p :title="record.plate">{{ record.plate }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>堆场</span>
                    <p :title="basic.yard">{{ basic.yard }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>预约时段</span>
                    <p>{{ basic.period }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>到场时间</span>
                    <p>{{ basic.arriveTime }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>开始作业</span>
                    <p>{{ basic.startTime }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>提箱完成</span>
                    <p>{{ basic.finishTime }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>总耗时</span>
                    <p>{{ recordStat.totalHours }} 小时</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>超时时长</span>
                    <p>{{ recordStat.overHours }} 小时</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>超时原因</span>
                    <p>{{ recordStat.reason }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>处理状态</span>
                    <p>{{ recordStat.handle }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月平均提箱时长折线 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月平均提箱时长（小时）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <div ref="hoursChart" class="port-drill__chart" />
        </section>

        <!-- 超时明细 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>超时明细</h4>
                <el-button size="mini" type="primary" plain @click="onOverExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="overGridStyle">
                    <span v-for="col in overColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in overRows" :key="row.booking" class="port-drill__tr" :style="overGridStyle">
                        <span v-for="col in overColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ row[col.key] }}</span>
                    </div>
                </div>
            </div>
        </section>

        <!-- 分堆场超时率 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>分堆场超时率</h4>
                <el-button size="mini" type="primary" plain @click="onRateExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="rateGridStyle">
                    <span v-for="col in rateColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in rateRows" :key="row.yard" class="port-drill__tr" :style="rateGridStyle">
                        <span v-for="col in rateColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ row[col.key] }}</span>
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
    bookingNo: '预约单号',
    yard: '堆场',
    period: '预约时段',
    arriveTime: '到场时间',
    startTime: '开始作业',
    finishTime: '提箱完成'
}

const STAT_LABELS = {
    totalHours: '总耗时',
    overHours: '超时时长',
    reason: '超时原因',
    handle: '处理状态'
}

// 档案子表列序按原型口径映射（接口文档未给出子表列定义）：
// a1 超时明细、a2 分堆场超时率，顺序与档案 detail.tables 引用一一对应
const OVER_CELLS = ['booking', 'plate', 'yard', 'duration', 'reason']
const RATE_CELLS = ['yard', 'total', 'over', 'rate']

const overColumns = [
    { key: 'booking', label: '预约单号' },
    { key: 'plate', label: '车牌号' },
    { key: 'yard', label: '堆场' },
    { key: 'duration', label: '超时时长' },
    { key: 'reason', label: '原因' }
]

const rateColumns = [
    { key: 'yard', label: '堆场' },
    { key: 'total', label: '预约单', num: true },
    { key: 'over', label: '超时单', num: true },
    { key: 'rate', label: '超时率', num: true }
]

// TODO-miss 近 12 个月平均提箱时长折线无对应接口数据，保留演示值
const hoursTrend = [2.1, 2.45, 2.55, 2.3, 2.4, 2.15, 2.3, 2.0, 2.1, 2.5, 2.25, 2.5]

// 提箱效率分析弹窗·提箱超时详情视图（提箱超时明细行点击显隐切换，非二级弹窗）；
// 档案数据走 5.2/5.3 通用接口（kv 统计卡/栅格 + a1/a2 子表），无档案字段显示空态
export default {
    name: 'PortPickupDetail',
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            recordStat: mapKv(null, STAT_LABELS),
            overColumns,
            rateColumns,
            overRows: [],
            rateRows: [],
            chart: null
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS, recordStat: STAT_LABELS }
        },
        childTables() {
            return [
                { target: 'overRows', keys: OVER_CELLS },
                { target: 'rateRows', keys: RATE_CELLS }
            ]
        },
        overGridStyle() {
            return { gridTemplateColumns: '1fr 1fr 1.3fr 0.9fr 1fr' }
        },
        rateGridStyle() {
            return { gridTemplateColumns: '1.6fr 1fr 1fr 1fr' }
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
        onOverExport() {
            exportCsv('超时明细', overColumns.map(col => col.label), this.overRows.map(row => overColumns.map(col => row[col.key])))
        },
        onRateExport() {
            exportCsv('分堆场超时率', rateColumns.map(col => col.label), this.rateRows.map(row => rateColumns.map(col => row[col.key])))
        },
        dispose() {
            if (this.chart) {
                this.chart.dispose()
                this.chart = null
            }
        },
        draw() {
            this.dispose()
            const el = this.$refs.hoursChart
            if (!el) return
            this.chart = echarts.init(Array.isArray(el) ? el[0] : el)
            this.chart.setOption(lightLineOption(DETAIL_MONTH_LABELS, hoursTrend, ' 小时'))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
