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
                                <!-- TODO-miss 拥堵状态标签无对应接口字段，按「无数据显示空态」要求移除，待接口确认后恢复 -->
                                <span class="port-drill__tag is-info"><i class="el-icon-time" />月更新</span>
                            </div>
                            <div ref="priceChart" class="port-drill__chart port-drill__chart--sm" />
                        </section>
                        <section class="port-drill__card">
                            <div class="port-drill__head">
                                <h4>{{ portPriceTitle }}</h4>
                                <span class="port-drill__info"><i class="el-icon-info" /></span>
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
                            <span class="port-drill__total">共 {{ routeTotal }} 条</span>
                            <el-button size="mini" type="primary" plain @click="onRouteExport">导出</el-button>
                        </div>
                        <!-- 筛选行按表定义 filters 动态渲染（search→输入框，其余→下拉选项） -->
                        <div class="port-drill__filter">
                            <template v-for="def in routeFilterDefs">
                                <span :key="def.id + '-label'">{{ def.label }}</span>
                                <el-input
                                    v-if="def.type === 'search'"
                                    :key="def.id + '-field'"
                                    v-model.trim="routeSearchValues[def.id]"
                                    size="mini"
                                    clearable
                                    placeholder="请输入关键词"
                                    @change="loadRouteRows"
                                />
                                <el-select v-else :key="def.id + '-field'" v-model="routeSelectValues[def.id]" size="mini" @change="loadRouteRows">
                                    <el-option
                                        v-for="opt in def.options || []"
                                        :key="opt.label || opt"
                                        :label="opt.label || opt"
                                        :value="opt.label || opt"
                                    />
                                </el-select>
                            </template>
                        </div>
                        <div class="port-drill__table">
                            <div v-if="routeTableColumns.length" class="port-drill__tr is-head" :style="gridColumns(routeTableColumns.length)">
                                <span v-for="(label, index) in routeTableColumns" :key="index">{{ label }}</span>
                            </div>
                            <div class="port-drill__tbody">
                                <div v-for="row in routeRows" :key="row.id" class="port-drill__tr is-clickable" :style="gridColumns(routeTableColumns.length)" @click="openRouteDetail(row)">
                                    <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                                        <i v-if="cellBadge(routeTableColumns[index], cell)" :class="cellBadge(routeTableColumns[index], cell)">{{ cell }}</i>
                                        <template v-else>{{ cell == null || cell === '' ? '-' : cell }}</template>
                                    </span>
                                </div>
                            </div>
                            <div v-if="!routeRows.length" class="port-drill__empty">暂无数据</div>
                        </div>
                    </section>

                    <!-- 堆场明细对接 cards/supply-demand/tables/{table}/rows 通用接口 -->
                    <section class="port-drill__card">
                        <div class="port-drill__head">
                            <h4>堆场作业明细 TOP8</h4>
                            <span class="port-drill__info"><i class="el-icon-info" /></span>
                            <span class="port-drill__total">共 {{ yardTotal }} 条</span>
                            <el-button size="mini" type="primary" plain @click="onYardExport">导出</el-button>
                        </div>
                        <div class="port-drill__filter">
                            <template v-for="def in yardFilterDefs">
                                <span :key="def.id + '-label'">{{ def.label }}</span>
                                <el-input
                                    v-if="def.type === 'search'"
                                    :key="def.id + '-field'"
                                    v-model.trim="yardSearchValues[def.id]"
                                    size="mini"
                                    clearable
                                    placeholder="请输入关键词"
                                    @change="loadYardRows"
                                />
                                <el-select v-else :key="def.id + '-field'" v-model="yardSelectValues[def.id]" size="mini" @change="loadYardRows">
                                    <el-option
                                        v-for="opt in def.options || []"
                                        :key="opt.label || opt"
                                        :label="opt.label || opt"
                                        :value="opt.label || opt"
                                    />
                                </el-select>
                            </template>
                        </div>
                        <div class="port-drill__table">
                            <div v-if="yardTableColumns.length" class="port-drill__tr is-head" :style="gridColumns(yardTableColumns.length)">
                                <span v-for="(label, index) in yardTableColumns" :key="index">{{ label }}</span>
                            </div>
                            <div class="port-drill__tbody">
                                <div v-for="row in yardRows" :key="row.id" class="port-drill__tr is-clickable" :style="gridColumns(yardTableColumns.length)" @click="openYardDetail(row)">
                                    <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                                        <i v-if="cellBadge(yardTableColumns[index], cell)" :class="cellBadge(yardTableColumns[index], cell)">{{ cell }}</i>
                                        <template v-else>{{ cell == null || cell === '' ? '-' : cell }}</template>
                                    </span>
                                </div>
                            </div>
                            <div v-if="!yardRows.length" class="port-drill__empty">暂无数据</div>
                        </div>
                    </section>
                </div>

                <!-- 详情视图：当前记录面包屑 + 返回上级，线路/堆场两类详情显隐 -->
                <div v-else key="detail" class="port-drill__stack">
                    <div class="port-drill__detail-head">
                        <span class="port-drill__crumb">当前记录：<strong :title="detail.record.cells && detail.record.cells[0]">{{ detail.record.cells && detail.record.cells[0] }}</strong> · 来自 集卡供需运行分析</span>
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
import { exportCsv, lightLineOption, cellBadge, gridColumns } from './shared-miss'
import { getContainerSupplyDetail, getContainerCardRows, getContainerTableDefinition } from '@/api/screen/port-container-miss'
import { toNum } from '@/views/screen/pages/page-two/utils'
import PortRouteDetail from './PortRouteDetail-miss'
import PortYardWorkDetail from './PortYardWorkDetail-miss'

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
            // 明细表定义（definition 接口返回后覆盖）：表头列名 + 筛选定义，列序以接口为准不再硬编码
            routeTableColumns: [],
            routeFilterDefs: [],
            routeSearchValues: {},
            routeSelectValues: {},
            yardTableColumns: [],
            yardFilterDefs: [],
            yardSearchValues: {},
            yardSelectValues: {},
            // 线路/堆场列表（rows 接口返回后覆盖）：表名从 main 分区 tables[].table 按顺序获取；
            // total 为筛选后命中的全量条数（接口口径），「共 N 条」取该值
            routeRows: [],
            yardRows: [],
            routeTotal: 0,
            yardTotal: 0,
            routeTable: '',
            yardTable: '',
            // 4 图表（detail 接口返回后覆盖）：运价指数折线 / 分口岸横条 / 堆场空箱率横条 / 平均空箱率折线
            priceChart: { title: '近12个月集卡运价指数（2024年＝100）', labels: [], values: [] },
            emptyChart: { title: '近12个月港区堆场平均空箱率（%）', labels: [], values: [] },
            portPriceTitle: '分口岸集卡运价指数',
            portPriceRows: [],
            yardEmptyTitle: '主要堆场空箱率（%）',
            yardEmptyRows: [],
            // 详情视图：null 为分析视图，否则 { type: 'route' | 'yard', record }
            detail: null,
            // 返回上级标记：控制 transition 方向（前推/回拉）
            backing: false,
            charts: []
        }
    },
    computed: {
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
        }
    },
    watch: {
        visible(value) {
            if (value) {
                // 先按空数据绘制，detail 接口返回后重画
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
        // 模板内使用的共享工具（Vue2 模板需 methods 显式注册）
        cellBadge, gridColumns,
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
                    this.routeTotal = 0
                    this.yardTotal = 0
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
                this.loadRouteDefinition()
                this.loadYardDefinition()
                this.loadRouteRows()
                this.loadYardRows()
                this.$nextTick(this.draw)
            }).catch(() => {}) // 失败显示空态
        },
        // 明细表定义（5.1 通用接口）：表头列名 + 筛选定义动态渲染，列序以接口为准不再硬编码
        loadRouteDefinition() {
            if (!this.routeTable) return
            getContainerTableDefinition('supply-demand', this.routeTable, { dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') return
                const def = (res && res.data) || {}
                if (Array.isArray(def.columns) && def.columns.length) this.routeTableColumns = def.columns
                if (Array.isArray(def.filters)) {
                    this.routeFilterDefs = def.filters
                    const searchValues = {}
                    const selectValues = {}
                    def.filters.forEach(item => {
                        if (item.type === 'search') searchValues[item.id] = ''
                        else selectValues[item.id] = ''
                    })
                    this.routeSearchValues = searchValues
                    this.routeSelectValues = selectValues
                }
            }).catch(() => {}) // 失败保持空态（表头/筛选为空）
        },
        loadYardDefinition() {
            if (!this.yardTable) return
            getContainerTableDefinition('supply-demand', this.yardTable, { dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') return
                const def = (res && res.data) || {}
                if (Array.isArray(def.columns) && def.columns.length) this.yardTableColumns = def.columns
                if (Array.isArray(def.filters)) {
                    this.yardFilterDefs = def.filters
                    const searchValues = {}
                    const selectValues = {}
                    def.filters.forEach(item => {
                        if (item.type === 'search') searchValues[item.id] = ''
                        else selectValues[item.id] = ''
                    })
                    this.yardSearchValues = searchValues
                    this.yardSelectValues = selectValues
                }
            }).catch(() => {}) // 失败保持空态（表头/筛选为空）
        },
        // filters 参数（JSON 字符串）：键为表定义 filters[].id，值必须字符串；选中「全部」开头选项或空值不传
        buildFilters(filterDefs, selectValues) {
            const filters = {}
            filterDefs.forEach(def => {
                const value = selectValues[def.id]
                if (value && String(value).indexOf('全部') !== 0) filters[def.id] = String(value)
            })
            return Object.keys(filters).length ? JSON.stringify(filters) : ''
        },
        // keyword 参数：取首个 search 类型筛选的输入值
        firstKeyword(filterDefs, searchValues) {
            return filterDefs
                .filter(def => def.type === 'search')
                .map(def => searchValues[def.id])
                .find(value => value)
        },
        // 线路明细（rows 通用接口）：筛选走服务端（keyword + filters），单页上限 100 固定拉第一页
        loadRouteRows() {
            if (!this.routeTable) return
            const params = { page: 1, pageSize: 100, dataVersion: this.dataVersion }
            const keyword = this.firstKeyword(this.routeFilterDefs, this.routeSearchValues)
            if (keyword) params.keyword = keyword
            const filters = this.buildFilters(this.routeFilterDefs, this.routeSelectValues)
            if (filters) params.filters = filters
            getContainerCardRows('supply-demand', this.routeTable, params).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.routeRows = []
                    this.routeTotal = 0
                    return
                }
                const data = (res && res.data) || {}
                // 行为 {id, cells} 原始结构，cells 按表定义 columns 列序
                this.routeRows = Array.isArray(data.list) ? data.list : []
                this.routeTotal = toNum(data.total, this.routeRows.length)
            }).catch(() => {}) // 失败显示空态
        },
        // 堆场明细（rows 通用接口）：筛选走服务端（keyword + filters），单页上限 100 固定拉第一页
        loadYardRows() {
            if (!this.yardTable) return
            const params = { page: 1, pageSize: 100, dataVersion: this.dataVersion }
            const keyword = this.firstKeyword(this.yardFilterDefs, this.yardSearchValues)
            if (keyword) params.keyword = keyword
            const filters = this.buildFilters(this.yardFilterDefs, this.yardSelectValues)
            if (filters) params.filters = filters
            getContainerCardRows('supply-demand', this.yardTable, params).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.yardRows = []
                    this.yardTotal = 0
                    return
                }
                const data = (res && res.data) || {}
                this.yardRows = Array.isArray(data.list) ? data.list : []
                this.yardTotal = toNum(data.total, this.yardRows.length)
            }).catch(() => {}) // 失败显示空态
        },
        onRouteExport() {
            exportCsv('主要线路运价明细', this.routeTableColumns, this.routeRows.map(row => row.cells || []))
        },
        onYardExport() {
            exportCsv('堆场作业明细', this.yardTableColumns, this.yardRows.map(row => row.cells || []))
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
