<template>
    <div class="port-drill__stack">
        <!-- 线路信息：4 统计卡 + 线路档案栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>线路信息</h4>
                <span class="port-drill__tag is-warn">易拥堵·运价监测</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>当前运价</span>
                    <div>{{ recordStat.price }}<em>元/车</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>运价指数</span>
                    <div>{{ recordStat.index }}</div>
                </div>
                <div class="port-drill__stat">
                    <span>里程</span>
                    <div>{{ recordStat.mileage }}<em>公里</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>日均趟次</span>
                    <div>{{ recordStat.trips }}<em>趟</em></div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>线路名称</span>
                    <p :title="record.route">{{ record.route }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>起运地</span>
                    <p>{{ basic.origin }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>目的地</span>
                    <p>{{ basic.destination }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>里程</span>
                    <p>{{ basic.mileage }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>当前运价</span>
                    <p>{{ basic.price }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>运价指数</span>
                    <p>{{ basic.index }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>环比</span>
                    <p>{{ basic.mom }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>同比</span>
                    <p>{{ basic.yoy }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>日均趟次</span>
                    <p>{{ basic.trips }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>承运企业数</span>
                    <p>{{ basic.carriers }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>数据更新</span>
                    <p>{{ basic.updatedAt }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月线路运价折线 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月线路运价（元/车）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <div ref="priceChart" class="port-drill__chart" />
        </section>

        <!-- 运价月度走势 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>运价月度走势</h4>
                <el-button size="mini" type="primary" plain @click="onMonthExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="monthGridStyle">
                    <span v-for="col in monthColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in monthRows" :key="row.month" class="port-drill__tr" :style="monthGridStyle">
                        <span v-for="col in monthColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                            <span v-if="col.key === 'mom'" class="port-route-detail__delta">{{ row.mom }}</span>
                            <template v-else>{{ row[col.key] }}</template>
                        </span>
                    </div>
                </div>
            </div>
        </section>

        <!-- 本线路承运企业 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>本线路承运企业</h4>
                <el-button size="mini" type="primary" plain @click="onCarrierExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="carrierGridStyle">
                    <span v-for="col in carrierColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in carrierRows" :key="row.name" class="port-drill__tr" :style="carrierGridStyle">
                        <span v-for="col in carrierColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ row[col.key] }}</span>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import * as echarts from 'echarts'
import { exportCsv, lightLineOption, DETAIL_MONTH_LABELS } from './shared-miss'

// TODO-miss 演示数据：以下均为原型 mock（除线路名称取自点击行），待接口确认后替换
const basic = {
    origin: '象山县',
    destination: '大榭港区',
    mileage: '124 公里',
    price: '632 元/车',
    index: '100.1',
    mom: '+1.0%',
    yoy: '-9.0%',
    trips: '62 趟',
    carriers: '16 家',
    updatedAt: '2026-11-11 08:00'
}

// TODO-miss 统计卡固定 mock：原型详情运价 632 元/车与列表行运价（4180）口径不一致，按原型保留，待接口确认
const recordStat = { price: 632, index: '100.1', mileage: 124, trips: 62 }

const priceTrend = [589, 640, 590, 630, 660, 600, 650, 690, 640, 680, 710, 680]

const monthRows = [
    { month: '06月', price: 533, index: '98.1', mom: '+5.0%' },
    { month: '07月', price: 224, index: '102.7', mom: '-1.7%' },
    { month: '08月', price: 414, index: '100.9', mom: '+3.4%' },
    { month: '09月', price: 605, index: '105.5', mom: '-1.0%' },
    { month: '10月', price: 295, index: '104.4', mom: '-3.9%' },
    { month: '11月', price: 486, index: '108.9', mom: '+4.5%' }
]

const carrierRows = [
    { name: '镇海石化物流有限公司', trips: 67, price: 461, percent: '30%' },
    { name: '宁波万顺货运有限公司', trips: 16, price: 414, percent: '22%' },
    { name: '宁波捷运货运有限公司', trips: 55, price: 604, percent: '16%' },
    { name: '宁波致远货运有限公司', trips: 64, price: 533, percent: '12%' },
    { name: '浙江甬通物流有限公司', trips: 25, price: 223, percent: '10%' },
    { name: '慈溪市通达货运有限公司', trips: 16, price: 676, percent: '10%' }
]

const monthColumns = [
    { key: 'month', label: '月份' },
    { key: 'price', label: '运价（元/车）', num: true },
    { key: 'index', label: '运价指数', num: true },
    { key: 'mom', label: '环比' }
]

const carrierColumns = [
    { key: 'name', label: '企业' },
    { key: 'trips', label: '日均趟次', num: true },
    { key: 'price', label: '运价（元/车）', num: true },
    { key: 'percent', label: '占比', num: true }
]

// 集卡供需运行分析弹窗·线路运价详情视图（线路明细行点击显隐切换，非二级弹窗）；
// 数据为演示 mock，待接口确认后替换数据源
export default {
    name: 'PortRouteDetail',
    props: {
        record: { type: Object, required: true }
    },
    data() {
        return {
            basic,
            recordStat,
            monthColumns,
            carrierColumns,
            monthRows,
            carrierRows,
            chart: null
        }
    },
    computed: {
        monthGridStyle() {
            return { gridTemplateColumns: '1fr 1.2fr 1fr 0.9fr' }
        },
        carrierGridStyle() {
            return { gridTemplateColumns: '2.4fr 1fr 1.1fr 0.8fr' }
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
        onMonthExport() {
            exportCsv('运价月度走势', monthColumns.map(col => col.label), monthRows.map(row => monthColumns.map(col => row[col.key])))
        },
        onCarrierExport() {
            exportCsv('本线路承运企业', carrierColumns.map(col => col.label), carrierRows.map(row => carrierColumns.map(col => row[col.key])))
        },
        dispose() {
            if (this.chart) {
                this.chart.dispose()
                this.chart = null
            }
        },
        draw() {
            this.dispose()
            const el = this.$refs.priceChart
            if (!el) return
            this.chart = echarts.init(Array.isArray(el) ? el[0] : el)
            this.chart.setOption(lightLineOption(DETAIL_MONTH_LABELS, priceTrend, ' 元/车'))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';

// 原型详情表环比列统一蓝色文字（区别于分析视图表格的红涨绿跌箭头）
.port-route-detail__delta {
    color: #2f80f7;
    font-weight: 600;
}
</style>
