<template>
    <ScreenDialog :visible="visible" :title="dialogTitle" :width="1080" @update:visible="$emit('update:visible', $event)">
        <template #header-extra>
            <button v-if="detail" class="port-drill__back" type="button" @click="backToAnalysis"><i class="el-icon-back" />返回上级</button>
        </template>
        <div v-if="visible" class="port-drill">
            <!-- 分析视图 ↔ 详情视图显隐切换（非二级弹窗），transition 前推/回拉动画 -->
            <transition :name="transitionName" mode="out-in" @enter="onViewEnter">
                <!-- 分析视图：图表 + 线路/堆场两个明细列表（行点击进入对应详情） -->
                <div v-if="!detail" key="analysis" class="port-drill__stack">
                    <div class="port-drill__row2">
                        <section class="port-drill__card">
                            <div class="port-drill__head">
                                <h4>{{ priceChart.title }}</h4>
                                <span class="port-drill__info"><i class="el-icon-info" /></span>
                                <span class="port-drill__tag is-warn">易拥堵</span>
                                <span class="port-drill__tag is-info"><i class="el-icon-time" />月更新</span>
                            </div>
                            <div ref="priceChart" class="port-drill__chart port-drill__chart--sm" />
                        </section>
                        <section class="port-drill__card">
                            <div class="port-drill__head">
                                <h4>{{ portPriceTitle }}</h4>
                                <span class="port-drill__info"><i class="el-icon-info" /></span>
                                <span class="port-drill__tag is-warn">易拥堵</span>
                                <span class="port-drill__tag is-info"><i class="el-icon-time" />月更新</span>
                            </div>
                            <div class="port-drill__bars">
                                <div v-for="item in portPriceBars" :key="item.name" class="port-drill__bar">
                                    <span class="port-drill__bar-name">{{ item.name }}</span>
                                    <span class="port-drill__bar-track"><i class="is-blue" :style="{ width: item.width + '%' }" /></span>
                                    <strong class="port-drill__bar-value">{{ item.value }}</strong>
                                </div>
                            </div>
                        </section>
                    </div>

                    <div class="port-drill__row2">
                        <section class="port-drill__card">
                            <div class="port-drill__head">
                                <h4>{{ yardEmptyTitle }}</h4>
                                <span class="port-drill__info"><i class="el-icon-info" /></span>
                                <span class="port-drill__tag is-warn">易拥堵</span>
                                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
                            </div>
                            <div class="port-drill__bars">
                                <div v-for="item in yardEmptyBars" :key="item.name" class="port-drill__bar">
                                    <span class="port-drill__bar-name">{{ item.name }}</span>
                                    <span class="port-drill__bar-track"><i class="is-blue" :style="{ width: item.width + '%' }" /></span>
                                    <strong class="port-drill__bar-value">{{ item.value }}</strong>
                                </div>
                            </div>
                        </section>
                        <section class="port-drill__card">
                            <div class="port-drill__head">
                                <h4>{{ emptyChart.title }}</h4>
                                <span class="port-drill__info"><i class="el-icon-info" /></span>
                                <span class="port-drill__tag is-warn">易拥堵</span>
                                <span class="port-drill__tag is-info"><i class="el-icon-time" />月更新</span>
                            </div>
                            <div ref="emptyChart" class="port-drill__chart port-drill__chart--sm" />
                        </section>
                    </div>

                    <!-- 线路明细对接 cards/supply-demand/tables/{table}/rows 通用接口 -->
                    <section class="port-drill__card">
                        <div class="port-drill__head">
                            <h4>主要线路运价明细 TOP8</h4>
                            <span class="port-drill__info"><i class="el-icon-info" /></span>
                            <span class="port-drill__total">共 {{ filteredRouteRows.length }} 条</span>
                            <el-button size="mini" type="primary" plain @click="onRouteExport">导出</el-button>
                        </div>
                        <div class="port-drill__filter">
                            <span>线路</span>
                            <el-input v-model.trim="routeKeyword" size="mini" clearable placeholder="请输入关键词" />
                            <span>状态</span>
                            <el-select v-model="marketFilter" size="mini">
                                <el-option label="全部状态" value="" />
                                <el-option v-for="item in marketOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </div>
                        <div class="port-drill__table">
                            <div class="port-drill__tr is-head" :style="routeGridStyle">
                                <span v-for="col in routeColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                            </div>
                            <div class="port-drill__tbody">
                                <div v-for="row in filteredRouteRows" :key="row.id" class="port-drill__tr is-clickable" :style="routeGridStyle" @click="openRouteDetail(row)">
                                    <span v-for="col in routeColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                                        <span v-if="col.key === 'delta'" class="port-drill__delta">{{ row.delta }}</span>
                                        <i v-else-if="col.key === 'market'" :class="['port-drill__badge', marketClass(row.market)]">{{ row.market }}</i>
                                        <template v-else>{{ row[col.key] }}</template>
                                    </span>
                                </div>
                            </div>
                            <div v-if="!filteredRouteRows.length" class="port-drill__empty">暂无匹配数据</div>
                        </div>
                    </section>

                    <!-- 堆场明细对接 cards/supply-demand/tables/{table}/rows 通用接口 -->
                    <section class="port-drill__card">
                        <div class="port-drill__head">
                            <h4>堆场作业明细 TOP8</h4>
                            <span class="port-drill__info"><i class="el-icon-info" /></span>
                            <span class="port-drill__total">共 {{ filteredYardRows.length }} 条</span>
                            <el-button size="mini" type="primary" plain @click="onYardExport">导出</el-button>
                        </div>
                        <div class="port-drill__filter">
                            <span>堆场名称</span>
                            <el-input v-model.trim="yardKeyword" size="mini" clearable placeholder="请输入关键词" />
                            <span>状态</span>
                            <el-select v-model="yardStatusFilter" size="mini">
                                <el-option label="全部状态" value="" />
                                <el-option v-for="item in yardStatusOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </div>
                        <div class="port-drill__table">
                            <div class="port-drill__tr is-head" :style="yardGridStyle">
                                <span v-for="col in yardColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                            </div>
                            <div class="port-drill__tbody">
                                <div v-for="row in filteredYardRows" :key="row.id" class="port-drill__tr is-clickable" :style="yardGridStyle" @click="openYardDetail(row)">
                                    <span v-for="col in yardColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                                        <i v-if="col.key === 'status'" :class="['port-drill__badge', yardStatusClass(row.status)]">{{ row.status }}</i>
                                        <template v-else>{{ row[col.key] }}</template>
                                    </span>
                                </div>
                            </div>
                            <div v-if="!filteredYardRows.length" class="port-drill__empty">暂无匹配数据</div>
                        </div>
                    </section>
                </div>

                <!-- 详情视图：当前记录面包屑 + 返回上级，线路/堆场两类详情显隐 -->
                <div v-else key="detail" class="port-drill__stack">
                    <div class="port-drill__detail-head">
                        <span class="port-drill__crumb">当前记录：<strong :title="detail.record.route || detail.record.name">{{ detail.record.route || detail.record.name }}</strong> · 来自 集卡供需运行分析</span>
                    </div>
                    <PortRouteDetail v-if="detail.type === 'route'" :record="detail.record" card="supply-demand" :table="routeTable" :data-version="dataVersion" />
                    <PortYardWorkDetail v-else-if="detail.type === 'yard'" :record="detail.record" card="supply-demand" :table="yardTable" :data-version="dataVersion" />
                </div>
            </transition>
        </div>
    </ScreenDialog>
</template>

<script>
import * as echarts from 'echarts'
import { ScreenDialog } from '@/views/screen/components'
import { exportCsv, lightLineOption, mapCellsRow, uniqueValues } from './shared-miss'
import { getContainerSupplyDetail, getContainerCardRows } from '@/api/screen/port-container-miss'
import { toNum } from '@/views/screen/pages/page-two/utils'
import PortRouteDetail from './PortRouteDetail-miss'
import PortYardWorkDetail from './PortYardWorkDetail-miss'

// TODO-miss 分口岸运价指数 / 堆场空箱率数值接口已对接，以下横条为接口失败时的演示兜底值
const portPriceRows = [
    { name: '北仑口岸', value: 112 },
    { name: '梅山口岸', value: 109 },
    { name: '大榭口岸', value: 106 },
    { name: '镇海口岸', value: 105 },
    { name: '穿山口岸', value: 102 }
]

const yardEmptyRows = [
    { name: '北仑一期堆场', value: 41.2 },
    { name: '梅山国际堆场', value: 38.6 },
    { name: '大榭招商堆场', value: 34.8 },
    { name: '穿山港区堆场', value: 29.4 },
    { name: '北仑三期堆场', value: 26.1 },
    { name: '镇海集装箱堆场', value: 22.7 }
]

// TODO-miss 供需明细表列定义文档未给出，列序按原型口径映射，待后端确认表定义后调整：
// main 分区 tables 按顺序对应两张明细表（t1 线路运价明细、t2 堆场作业明细）
const ROUTE_CELLS = ['route', 'price', 'delta', 'sample', 'market']
const YARD_CELLS = ['name', 'region', 'boxes', 'empty', 'turnover', 'status']

const routeColumns = [
    { key: 'route', label: '线路' },
    { key: 'price', label: '运价（元/车）', num: true },
    { key: 'delta', label: '环比', num: true },
    { key: 'sample', label: '样本量（车）', num: true },
    { key: 'market', label: '市场状态' }
]

const yardColumns = [
    { key: 'name', label: '堆场名称' },
    { key: 'region', label: '区县' },
    { key: 'boxes', label: '在场箱量（TEU）', num: true },
    { key: 'empty', label: '空箱率', num: true },
    { key: 'turnover', label: '周转率', num: true },
    { key: 'status', label: '状态' }
]

// 涉港集卡专题·集卡供需运行一级下钻弹窗（点击右侧「集卡供需运行」模块打开）；
// 弹窗内「分析视图 ↔ 详情视图」为显隐切换（transition 动画，非二级弹窗），
// 线路明细行 → 线路运价详情、堆场明细行 → 堆场作业详情；
// 详情接口对接：4 图表按文档固定顺序渲染，明细表名从 main 分区 tables[].table 获取后走 rows 通用接口
export default {
    name: 'PortSupplyDrill',
    components: { ScreenDialog, PortRouteDetail, PortYardWorkDetail },
    props: {
        visible: Boolean,
        // 总览返回的 meta.dataVersion，详情请求原样回传
        dataVersion: { type: String, default: '' }
    },
    data() {
        return {
            routeKeyword: '',
            marketFilter: '',
            yardKeyword: '',
            yardStatusFilter: '',
            routeColumns,
            yardColumns,
            // 线路/堆场列表（rows 接口返回后覆盖）：表名从 main 分区 tables[].table 按顺序获取
            routeRows: [],
            yardRows: [],
            routeTable: '',
            yardTable: '',
            // 4 图表（detail 接口返回后覆盖）：运价指数折线 / 分口岸横条 / 堆场空箱率横条 / 平均空箱率折线
            priceChart: { title: '近12个月集卡运价指数（2024年＝100）', labels: [], values: [] },
            emptyChart: { title: '近12个月港区堆场平均空箱率（%）', labels: [], values: [] },
            portPriceTitle: '分口岸集卡运价指数',
            portPriceRows,
            yardEmptyTitle: '主要堆场空箱率（%）',
            yardEmptyRows,
            // 详情视图：null 为分析视图，否则 { type: 'route' | 'yard', record }
            detail: null,
            // 返回上级标记：控制 transition 方向（前推/回拉）
            backing: false,
            charts: []
        }
    },
    computed: {
        routeGridStyle() {
            return { gridTemplateColumns: '1.3fr 1.1fr 0.9fr 1.1fr 1fr' }
        },
        yardGridStyle() {
            return { gridTemplateColumns: '1.6fr 0.9fr 1.2fr 0.9fr 1fr 1fr' }
        },
        // 筛选下拉选项按列表真实数据生成（表定义 filters 无查询接口，选项接口口径未知）
        marketOptions() {
            return uniqueValues(this.routeRows, 'market')
        },
        yardStatusOptions() {
            return uniqueValues(this.yardRows, 'status')
        },
        // 详情类型对应的弹窗标题
        dialogTitle() {
            if (!this.detail) return '集卡供需运行分析'
            return { route: '线路运价详情', yard: '堆场作业详情' }[this.detail.type]
        },
        transitionName() {
            return this.backing ? 'port-drill-back' : 'port-drill-fwd'
        },
        // 横条宽度按数值占比
        portPriceBars() {
            const max = this.portPriceRows.length ? Math.max(...this.portPriceRows.map(item => item.value)) : 0
            return this.portPriceRows.map(item => ({ ...item, width: max ? Math.round(item.value / max * 100) : 0 }))
        },
        yardEmptyBars() {
            const max = this.yardEmptyRows.length ? Math.max(...this.yardEmptyRows.map(item => item.value)) : 0
            return this.yardEmptyRows.map(item => ({ ...item, width: max ? Math.round(item.value / max * 100) : 0 }))
        },
        filteredRouteRows() {
            return this.routeRows.filter(row =>
                (!this.routeKeyword || row.route.includes(this.routeKeyword)) &&
                (!this.marketFilter || row.market === this.marketFilter))
        },
        filteredYardRows() {
            return this.yardRows.filter(row =>
                (!this.yardKeyword || row.name.includes(this.yardKeyword)) &&
                (!this.yardStatusFilter || row.status === this.yardStatusFilter))
        }
    },
    watch: {
        visible(value) {
            if (value) {
                // 先按演示值绘制，detail 接口返回后重画
                this.loadDetail()
                this.draw()
            } else {
                // 关闭弹窗复位到分析视图
                this.detail = null
                this.backing = false
                this.dispose()
            }
        }
    },
    beforeDestroy() {
        this.dispose()
    },
    methods: {
        // 线路明细行 → 线路运价详情
        openRouteDetail(row) {
            this.backing = false
            this.detail = { type: 'route', record: row }
        },
        // 堆场明细行 → 堆场作业详情
        openYardDetail(row) {
            this.backing = false
            this.detail = { type: 'yard', record: row }
        },
        // 返回上级：回到分析视图（transition 回拉动画）
        backToAnalysis() {
            this.backing = true
            this.detail = null
        },
        // 视图进入动画结束后重画分析视图折线（out-in 模式下 DOM 延迟挂载）
        onViewEnter() {
            if (!this.detail) this.draw()
        },
        marketClass(market) {
            return { 紧缺: 'is-red', 宽松: 'is-green', 平稳: 'is-gray' }[market] || 'is-gray'
        },
        // 集卡供需运行分析（main）：4 图表按文档固定顺序渲染，并取两张明细表名拉取列表
        loadDetail() {
            getContainerSupplyDetail({ dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    // 无数据：折线置空、横条置空、列表置空
                    this.priceChart = { ...this.priceChart, values: [] }
                    this.emptyChart = { ...this.emptyChart, values: [] }
                    this.portPriceRows = []
                    this.yardEmptyRows = []
                    this.routeRows = []
                    this.yardRows = []
                    this.$nextTick(this.draw)
                    return
                }
                const data = (res && res.data) || {}
                // 顺序：运价指数折线 → 分口岸横条 → 堆场空箱率横条 → 平均空箱率折线
                const [priceC, portC, yardC, emptyC] = data.charts || []
                if (priceC && priceC.kind === 'line' && Array.isArray(priceC.x)) {
                    const first = (priceC.series && priceC.series[0]) || {}
                    if (Array.isArray(first.data)) {
                        this.priceChart = { title: priceC.title || this.priceChart.title, labels: priceC.x, values: first.data.map(value => toNum(value, 0)) }
                    }
                }
                if (portC && portC.kind === 'hbar' && Array.isArray(portC.x)) {
                    const first = (portC.series && portC.series[0]) || {}
                    if (Array.isArray(first.data)) {
                        this.portPriceTitle = portC.title || this.portPriceTitle
                        this.portPriceRows = portC.x.map((name, index) => ({ name, value: toNum(first.data[index], 0) }))
                    }
                }
                if (yardC && yardC.kind === 'hbar' && Array.isArray(yardC.x)) {
                    const first = (yardC.series && yardC.series[0]) || {}
                    if (Array.isArray(first.data)) {
                        this.yardEmptyTitle = yardC.title || this.yardEmptyTitle
                        this.yardEmptyRows = yardC.x.map((name, index) => ({ name, value: toNum(first.data[index], 0) }))
                    }
                }
                if (emptyC && emptyC.kind === 'line' && Array.isArray(emptyC.x)) {
                    const first = (emptyC.series && emptyC.series[0]) || {}
                    if (Array.isArray(first.data)) {
                        this.emptyChart = { title: emptyC.title || this.emptyChart.title, labels: emptyC.x, values: first.data.map(value => toNum(value, 0)) }
                    }
                }
                // 明细表名（t1…）从 main 分区 tables[].table 按顺序获取：t1 线路运价、t2 堆场作业
                const tables = Array.isArray(data.tables) ? data.tables : []
                this.routeTable = (tables[0] && tables[0].table) || ''
                this.yardTable = (tables[1] && tables[1].table) || ''
                this.loadRouteRows()
                this.loadYardRows()
                this.$nextTick(this.draw)
            }).catch(() => {}) // 失败显示空态
        },
        // 线路明细（rows 通用接口）：单页上限 100，固定拉第一页 100 条后本地过滤
        // TODO-miss 接口 total 可能超过单页上限，总数展示/翻页待后端确认分页方案后调整
        loadRouteRows() {
            if (!this.routeTable) return
            getContainerCardRows('supply-demand', this.routeTable, { page: 1, pageSize: 100, dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.routeRows = []
                    return
                }
                const data = (res && res.data) || {}
                const list = Array.isArray(data.list) ? data.list : []
                this.routeRows = list.map(item => mapCellsRow(item, ROUTE_CELLS))
            }).catch(() => {}) // 失败显示空态
        },
        // 堆场明细（rows 通用接口）：单页上限 100，固定拉第一页 100 条后本地过滤
        loadYardRows() {
            if (!this.yardTable) return
            getContainerCardRows('supply-demand', this.yardTable, { page: 1, pageSize: 100, dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.yardRows = []
                    return
                }
                const data = (res && res.data) || {}
                const list = Array.isArray(data.list) ? data.list : []
                this.yardRows = list.map(item => mapCellsRow(item, YARD_CELLS))
            }).catch(() => {}) // 失败显示空态
        },
        yardStatusClass(status) {
            return { 空箱积压: 'is-orange', 正常: 'is-green', 顺畅: 'is-blue' }[status] || 'is-gray'
        },
        onRouteExport() {
            exportCsv('主要线路运价明细', routeColumns.map(col => col.label), this.filteredRouteRows.map(row => routeColumns.map(col => row[col.key])))
        },
        onYardExport() {
            exportCsv('堆场作业明细', yardColumns.map(col => col.label), this.filteredYardRows.map(row => yardColumns.map(col => row[col.key])))
        },
        dispose() {
            this.charts.forEach(chart => chart.dispose())
            this.charts = []
        },
        draw() {
            this.dispose()
            this.$nextTick(() => {
                [
                    ['priceChart', lightLineOption(this.priceChart.labels, this.priceChart.values)],
                    ['emptyChart', lightLineOption(this.emptyChart.labels, this.emptyChart.values, '%')]
                ].forEach(([ref, option]) => {
                    const el = this.$refs[ref]
                    if (!el) return
                    const chart = echarts.init(Array.isArray(el) ? el[0] : el)
                    chart.setOption(option)
                    this.charts.push(chart)
                })
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
