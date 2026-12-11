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
import { exportCsv, lightLineOption, mapKv, DETAIL_MONTH_LABELS } from './shared-miss'
import archiveMixin from './archiveMixin-miss'

// 档案 kv 标签 → 字段映射（5.2 接口 kv 按标签匹配覆盖，未匹配标签的字段显示空态）
const BASIC_LABELS = {
    origin: '起运地',
    destination: '目的地',
    mileage: '里程',
    price: '当前运价',
    index: '运价指数',
    mom: '环比',
    yoy: '同比',
    trips: '日均趟次',
    carriers: '承运企业数',
    updatedAt: '数据更新'
}

const STAT_LABELS = {
    price: '当前运价',
    index: '运价指数',
    mileage: '里程',
    trips: '日均趟次'
}

// 档案子表列序按原型口径映射（接口文档未给出子表列定义）：
// a1 运价月度走势、a2 本线路承运企业，顺序与档案 detail.tables 引用一一对应
const MONTH_CELLS = ['month', 'price', 'index', 'mom']
const CARRIER_CELLS = ['name', 'trips', 'price', 'percent']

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

// TODO-miss 近 12 个月运价走势折线无对应接口数据，保留演示值
const priceTrend = [589, 640, 590, 630, 660, 600, 650, 690, 640, 680, 710, 680]

// 集卡供需运行分析弹窗·线路运价详情视图（线路明细行点击显隐切换，非二级弹窗）；
// 档案数据走 5.2/5.3 通用接口（kv 统计卡/栅格 + a1/a2 子表），无档案字段显示空态
export default {
    name: 'PortRouteDetail',
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            recordStat: mapKv(null, STAT_LABELS),
            monthColumns,
            carrierColumns,
            monthRows: [],
            carrierRows: [],
            chart: null
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS, recordStat: STAT_LABELS }
        },
        childTables() {
            return [
                { target: 'monthRows', keys: MONTH_CELLS },
                { target: 'carrierRows', keys: CARRIER_CELLS }
            ]
        },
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
            exportCsv('运价月度走势', monthColumns.map(col => col.label), this.monthRows.map(row => monthColumns.map(col => row[col.key])))
        },
        onCarrierExport() {
            exportCsv('本线路承运企业', carrierColumns.map(col => col.label), this.carrierRows.map(row => carrierColumns.map(col => row[col.key])))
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
