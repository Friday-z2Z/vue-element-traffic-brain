<template>
    <div class="port-drill__stack">
        <!-- 堆场基础信息：4 统计卡 + 备案信息栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>堆场基础信息</h4>
                <span class="port-drill__tag is-warn">易拥堵</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />堆场备案库</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>箱区容量</span>
                    <div>{{ record.capacity }}<em>TEU</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>当前在场</span>
                    <div>{{ basic.onSite }}<em>TEU</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>今日预约</span>
                    <div>{{ record.bookings }}<em>单</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>空箱率</span>
                    <div>{{ basic.emptyRate }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>堆场名称</span>
                    <p :title="record.name">{{ record.name }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>堆场编码</span>
                    <p>{{ basic.code }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>所在区县</span>
                    <p>{{ record.region }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>堆场类型</span>
                    <p>{{ basic.yardType }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>箱区容量</span>
                    <p>{{ record.capacity }} TEU</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>当前在场</span>
                    <p>{{ basic.onSite }} TEU</p>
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
                    <span>作业时间</span>
                    <p>{{ basic.workTime }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>空箱率</span>
                    <p>{{ basic.emptyRate }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>接入时间</span>
                    <p>{{ basic.joinedAt }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>数据更新</span>
                    <p>{{ basic.updatedAt }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月在场箱量折线 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月在场箱量（TEU）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <div ref="yardChart" class="port-drill__chart" />
        </section>

        <!-- 箱型与堆存结构 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>箱型与堆存结构</h4>
                <el-button size="mini" type="primary" plain @click="onBoxExport">导出</el-button>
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

        <!-- 近 6 日进出场作业 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 6 日进出场作业</h4>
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

// TODO-miss 演示数据：以下均为原型 mock（除名称/区县/容量/预约取自点击行），待接口确认后替换；
// 列表空箱率（如北仑三期 36%）与详情空箱率（48.0%）口径不一致，与原型保持一致，待接口统一
const basic = {
    code: 'NB-YD-8813',
    onSite: 5736,
    yardType: '自有堆场',
    emptyRate: '48.0%',
    address: '北仑区新碶街道127号',
    operator: '镇海石化物流有限公司',
    workTime: '06:00 - 23:00',
    joinedAt: '2023-08-12',
    updatedAt: '2026-11-11 08:00'
}

const yardTrend = [5780, 5320, 5310, 5560, 5540, 6020, 5990, 5480, 6560, 5850, 5800, 6210]

const boxRows = [
    { type: '20GP', count: 527, share: '34.7%', days: '4.2' },
    { type: '40GP', count: 164, share: '33.2%', days: '2.9' },
    { type: '40HQ', count: 1132, share: '13.4%', days: '3.4' },
    { type: '45HQ', count: 769, share: '25.6%', days: '2.1' },
    { type: '冷藏箱', count: 1736, share: '13.4%', days: '2.4' },
    { type: '其他', count: 1373, share: '33.2%', days: '4.5' }
]

const dailyRows = [
    { date: '2026-11-05', enter: 168, exit: 437, onSite: 5322, turnover: '80.9%' },
    { date: '2026-11-06', enter: 403, exit: 314, onSite: 7837, turnover: '74.2%' },
    { date: '2026-11-07', enter: 258, exit: 173, onSite: 3752, turnover: '61.3%' },
    { date: '2026-11-08', enter: 132, exit: 226, onSite: 6266, turnover: '66.1%' },
    { date: '2026-11-09', enter: 367, exit: 367, onSite: 2181, turnover: '53.2%' },
    { date: '2026-11-10', enter: 222, exit: 138, onSite: 4695, turnover: '56.4%' }
]

const boxColumns = [
    { key: 'type', label: '箱型' },
    { key: 'count', label: '在场箱量', num: true },
    { key: 'share', label: '箱位占比', num: true },
    { key: 'days', label: '平均堆存天数', num: true }
]

const dailyColumns = [
    { key: 'date', label: '日期' },
    { key: 'enter', label: '进场箱量', num: true },
    { key: 'exit', label: '出场箱量', num: true },
    { key: 'onSite', label: '在场箱量', num: true },
    { key: 'turnover', label: '周转率', num: true }
]

// 涉港企业分析弹窗·堆场详情视图（堆场列表行点击显隐切换，非二级弹窗）；
// 数据为演示 mock，待接口确认后替换数据源
export default {
    name: 'PortYardDetail',
    props: {
        record: { type: Object, required: true }
    },
    data() {
        return {
            basic,
            boxColumns,
            dailyColumns,
            boxRows,
            dailyRows,
            chart: null
        }
    },
    computed: {
        boxGridStyle() {
            return { gridTemplateColumns: '1fr 1fr 1fr 1.2fr' }
        },
        dailyGridStyle() {
            return { gridTemplateColumns: '1.2fr 1fr 1fr 1fr 1fr' }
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
        onBoxExport() {
            exportCsv('箱型与堆存结构', boxColumns.map(col => col.label), boxRows.map(row => boxColumns.map(col => row[col.key])))
        },
        onDailyExport() {
            exportCsv('近6日进出场作业', dailyColumns.map(col => col.label), dailyRows.map(row => dailyColumns.map(col => row[col.key])))
        },
        dispose() {
            if (this.chart) {
                this.chart.dispose()
                this.chart = null
            }
        },
        draw() {
            this.dispose()
            const el = this.$refs.yardChart
            if (!el) return
            this.chart = echarts.init(Array.isArray(el) ? el[0] : el)
            this.chart.setOption(lightLineOption(DETAIL_MONTH_LABELS, yardTrend, ' TEU'))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
