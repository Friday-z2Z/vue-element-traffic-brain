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
import { exportCsv, lightLineOption, mapKv, DETAIL_MONTH_LABELS } from './shared-miss'
import archiveMixin from './archiveMixin-miss'

// 档案 kv 标签 → 字段映射（5.2 接口 kv 按标签匹配覆盖，未匹配标签的字段显示空态）；
// TODO-miss 列表空箱率（堆场列表 cells）与详情空箱率（档案 kv）口径不一致，按原型保留，待接口统一
const BASIC_LABELS = {
    code: '堆场编码',
    onSite: '当前在场',
    yardType: '堆场类型',
    emptyRate: '空箱率',
    address: '详细地址',
    operator: '运营单位',
    workTime: '作业时间',
    joinedAt: '接入时间',
    updatedAt: '数据更新'
}

// 档案子表列序按原型口径映射（接口文档未给出子表列定义）：
// a1 箱型与堆存结构、a2 近 6 日进出场作业，顺序与档案 detail.tables 引用一一对应
const BOX_CELLS = ['type', 'count', 'share', 'days']
const YARD_DAILY_CELLS = ['date', 'enter', 'exit', 'onSite', 'turnover']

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

// TODO-miss 堆场使用趋势折线无对应接口数据，保留演示值
const yardTrend = [5780, 5320, 5310, 5560, 5540, 6020, 5990, 5480, 6560, 5850, 5800, 6210]

// 涉港企业分析弹窗·堆场详情视图（堆场列表行点击显隐切换，非二级弹窗）；
// 档案数据走 5.2/5.3 通用接口（kv 栅格 + a1/a2 子表），无档案字段显示空态
export default {
    name: 'PortYardDetail',
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            boxColumns,
            dailyColumns,
            boxRows: [],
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
                { target: 'boxRows', keys: BOX_CELLS },
                { target: 'dailyRows', keys: YARD_DAILY_CELLS }
            ]
        },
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
            exportCsv('箱型与堆存结构', boxColumns.map(col => col.label), this.boxRows.map(row => boxColumns.map(col => row[col.key])))
        },
        onDailyExport() {
            exportCsv('近6日进出场作业', dailyColumns.map(col => col.label), this.dailyRows.map(row => dailyColumns.map(col => row[col.key])))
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
