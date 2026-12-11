<template>
    <ScreenDialog :visible="visible" :title="dialogTitle" :width="1080" @update:visible="$emit('update:visible', $event)">
        <template #header-extra>
            <button v-if="detail" class="port-drill__back" type="button" @click="backToAnalysis"><i class="el-icon-back" />返回上级</button>
        </template>
        <div v-if="visible" class="port-drill">
            <!-- 分析视图 ↔ 详情视图显隐切换（非二级弹窗），transition 前推/回拉动画 -->
            <transition :name="transitionName" mode="out-in">
                <!-- 分析视图：预警构成 + 处置状态 + 预警明细列表（行点击进入详情） -->
                <div v-if="!detail" key="analysis" class="port-drill__stack">
                    <div class="port-drill__row2">
                        <section class="port-drill__card">
                            <div class="port-drill__head">
                                <h4>{{ qualificationTitle }}</h4>
                                <span class="port-drill__info"><i class="el-icon-info" /></span>
                                <span class="port-drill__tag is-source">智慧运营</span>
                                <span class="port-drill__tag is-info"><i class="el-icon-time" />实时</span>
                            </div>
                            <div class="port-drill__bars">
                                <div v-for="item in qualificationBars" :key="item.name" class="port-drill__bar">
                                    <span class="port-drill__bar-name" :title="item.name">{{ item.name }}</span>
                                    <span class="port-drill__bar-track"><i class="is-orange" :style="{ width: item.width + '%' }" /></span>
                                    <strong class="port-drill__bar-value">{{ item.value }}</strong>
                                </div>
                            </div>
                        </section>
                        <section class="port-drill__card">
                            <div class="port-drill__head">
                                <h4>{{ violationTitle }}</h4>
                                <span class="port-drill__info"><i class="el-icon-info" /></span>
                                <span class="port-drill__tag is-source">联网联控</span>
                                <span class="port-drill__tag is-info"><i class="el-icon-time" />实时</span>
                            </div>
                            <div class="port-drill__bars">
                                <div v-for="item in violationBars" :key="item.name" class="port-drill__bar">
                                    <span class="port-drill__bar-name" :title="item.name">{{ item.name }}</span>
                                    <span class="port-drill__bar-track"><i class="is-red" :style="{ width: item.width + '%' }" /></span>
                                    <strong class="port-drill__bar-value">{{ item.value }}</strong>
                                </div>
                            </div>
                        </section>
                    </div>

                    <section class="port-drill__card">
                        <div class="port-drill__head">
                            <h4>{{ disposeChartTitle }}</h4>
                            <span class="port-drill__info"><i class="el-icon-info" /></span>
                            <span class="port-drill__tag is-source">预警处置</span>
                            <span class="port-drill__tag is-info"><i class="el-icon-time" />实时</span>
                        </div>
                        <div class="port-drill__pie">
                            <div class="port-drill__pie-wrap">
                                <Pie3DChart :data="disposePie" :distance="110" unit="条" />
                                <div class="port-drill__pie-center">
                                    <strong>{{ formatNumber(disposeTotal) }}</strong>
                                    <span>合计</span>
                                </div>
                            </div>
                            <ul class="port-drill__legend">
                                <li v-for="item in disposePie" :key="item.name">
                                    <i class="port-drill__dot" :style="{ backgroundColor: item.color }" />
                                    <span class="port-drill__legend-name">{{ item.name }}</span>
                                    <span class="port-drill__legend-value">{{ formatNumber(item.value) }}</span>
                                    <span class="port-drill__legend-percent">{{ item.percent }}%</span>
                                </li>
                            </ul>
                        </div>
                    </section>

                    <!-- 明细行对接 cards/safety-warnings/tables/{table}/rows 通用接口 -->
                    <section class="port-drill__card">
                        <div class="port-drill__head">
                            <h4>安全预警明细</h4>
                            <span class="port-drill__info"><i class="el-icon-info" /></span>
                            <span class="port-drill__total">共 {{ total }} 条</span>
                            <el-button size="mini" type="primary" plain @click="onExport">导出</el-button>
                        </div>
                        <!-- 筛选行按表定义 filters 动态渲染（search→输入框，其余→下拉选项） -->
                        <div class="port-drill__filter">
                            <template v-for="def in filterDefs">
                                <span :key="def.id + '-label'">{{ def.label }}</span>
                                <el-input
                                    v-if="def.type === 'search'"
                                    :key="def.id + '-field'"
                                    v-model.trim="searchValues[def.id]"
                                    size="mini"
                                    clearable
                                    placeholder="请输入关键词"
                                    @change="loadRows"
                                />
                                <el-select v-else :key="def.id + '-field'" v-model="selectValues[def.id]" size="mini" @change="loadRows">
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
                            <div v-if="tableColumns.length" class="port-drill__tr is-head" :style="gridColumns(tableColumns.length)">
                                <span v-for="(label, index) in tableColumns" :key="index">{{ label }}</span>
                            </div>
                            <div class="port-drill__tbody">
                                <div v-for="row in rows" :key="row.id" class="port-drill__tr is-clickable" :style="gridColumns(tableColumns.length)" @click="openSafetyDetail(row)">
                                    <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                                        <i v-if="cellBadge(tableColumns[index], cell)" :class="cellBadge(tableColumns[index], cell)">{{ cell }}</i>
                                        <template v-else>{{ cell == null || cell === '' ? '-' : cell }}</template>
                                    </span>
                                </div>
                            </div>
                            <div v-if="!rows.length" class="port-drill__empty">暂无数据</div>
                        </div>
                    </section>
                </div>

                <!-- 详情视图：当前记录面包屑 + 返回上级 -->
                <div v-else key="detail" class="port-drill__stack">
                    <div class="port-drill__detail-head">
                        <span class="port-drill__crumb">当前记录：<strong :title="detail.record.cells && detail.record.cells[0]">{{ detail.record.cells && detail.record.cells[0] }}</strong> · 来自 安全预警监测分析</span>
                    </div>
                    <PortSafetyDetail :record="detail.record" card="safety-warnings" :table="listTable" :data-version="dataVersion" />
                </div>
            </transition>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { exportCsv, cellBadge, gridColumns } from './shared-miss'
import { getContainerSafetyDetail, getContainerCardRows, getContainerTableDefinition } from '@/api/screen/port-container-miss'
import { toNum } from '@/views/screen/pages/page-two/utils'
import PortSafetyDetail from './PortSafetyDetail-miss'

// 3D 环图配色：接口饼图数据按顺序取色：接口数据按顺序取色
const PIE_COLORS = ['#2D7CFF', '#1B63D9', '#17C0BC', '#8B72E8', '#5AA0FF', '#2D87FF']

// 涉港集卡专题·安全预警监测一级下钻弹窗（点击右侧「安全预警监测」模块打开）；
// 弹窗内「分析视图 ↔ 详情视图」为显隐切换（transition 动画，非二级弹窗）；
// 详情接口对接：资质/违规横条图 + 处置状态饼图（无数据/请求失败显示空态），
// 明细表名从 main 分区 tables[].table 获取后走 rows 通用接口
export default {
    name: 'PortSafetyDrill',
    components: { ScreenDialog, Pie3DChart, PortSafetyDetail },
    props: {
        visible: Boolean,
        // 总览返回的 meta.dataVersion，详情请求原样回传
        dataVersion: { type: String, default: '' }
    },
    data() {
        return {
            // 明细表定义（definition 接口返回后覆盖）：表头列名 + 筛选定义，列序以接口为准不再硬编码
            tableColumns: [],
            filterDefs: [],
            searchValues: {},
            selectValues: {},
            // 预警明细列表（rows 接口返回后覆盖）：listTable 从 main 分区 tables[].table 获取；
            // total 为筛选后命中的全量条数（接口口径），「共 N 条」取该值
            rows: [],
            total: 0,
            listTable: '',
            // 3 图表（detail 接口返回后覆盖，无数据/请求失败显示空态）：资质横条 / 违规横条 / 处置状态饼图
            qualificationTitle: '经营资质预警构成（条）',
            qualificationRows: [],
            violationTitle: '违规营运行为预警构成（条）',
            violationRows: [],
            disposeChartTitle: '预警处置状态',
            disposeGroups: [],
            // 详情视图：null 为分析视图，否则 { record }
            detail: null,
            // 返回上级标记：控制 transition 方向（前推/回拉）
            backing: false
        }
    },
    computed: {
        // 详情视图对应的弹窗标题
        dialogTitle() {
            return this.detail ? '安全预警类型列表' : '安全预警监测分析'
        },
        transitionName() {
            return this.backing ? 'port-drill-back' : 'port-drill-fwd'
        },
        disposeTotal() {
            return this.disposeGroups.reduce((sum, item) => sum + item.value, 0)
        },
        // 3D 环图数据 + 图例百分比
        disposePie() {
            const total = this.disposeTotal
            return this.disposeGroups.map(item => ({
                ...item,
                percent: total ? (item.value / total * 100).toFixed(1) : '0.0'
            }))
        },
        // 横条宽度按数值占比
        qualificationBars() {
            const max = this.qualificationRows.length ? Math.max(...this.qualificationRows.map(item => item.value)) : 0
            return this.qualificationRows.map(item => ({ ...item, width: max ? Math.round(item.value / max * 100) : 0 }))
        },
        violationBars() {
            const max = this.violationRows.length ? Math.max(...this.violationRows.map(item => item.value)) : 0
            return this.violationRows.map(item => ({ ...item, width: max ? Math.round(item.value / max * 100) : 0 }))
        }
    },
    watch: {
        visible(value) {
            if (value) {
                // 打开弹窗请求 3 图表（Pie3DChart 随数据自动更新）
                this.loadDetail()
            } else {
                // 关闭弹窗复位到分析视图
                this.detail = null
                this.backing = false
            }
        }
    },
    methods: {
        // 安全预警监测分析（main）：资质/违规横条图 + 处置状态饼图，并取明细表名拉取预警列表
        loadDetail() {
            getContainerSafetyDetail({ dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    // 无数据：横条/饼图置空、列表置空
                    this.qualificationRows = []
                    this.violationRows = []
                    this.disposeGroups = []
                    this.rows = []
                    this.total = 0
                    return
                }
                const data = (res && res.data) || {}
                // 顺序：资质横条 → 违规横条 → 处置状态饼图
                const [qualC, violC, disposeC] = data.charts || []
                if (qualC && qualC.kind === 'hbar' && Array.isArray(qualC.x)) {
                    const first = (qualC.series && qualC.series[0]) || {}
                    if (Array.isArray(first.data)) {
                        this.qualificationTitle = qualC.title || this.qualificationTitle
                        this.qualificationRows = qualC.x.map((name, index) => ({ name, value: toNum(first.data[index], 0) }))
                    }
                }
                if (violC && violC.kind === 'hbar' && Array.isArray(violC.x)) {
                    const first = (violC.series && violC.series[0]) || {}
                    if (Array.isArray(first.data)) {
                        this.violationTitle = violC.title || this.violationTitle
                        this.violationRows = violC.x.map((name, index) => ({ name, value: toNum(first.data[index], 0) }))
                    }
                }
                if (disposeC && disposeC.kind === 'pie' && Array.isArray(disposeC.data) && disposeC.data.length) {
                    this.disposeChartTitle = disposeC.title || this.disposeChartTitle
                    this.disposeGroups = disposeC.data.map((item, index) => ({
                        name: item.name,
                        value: toNum(item.value, 0),
                        color: PIE_COLORS[index % PIE_COLORS.length]
                    }))
                }
                // 明细表名（t1…）从 main 分区 tables[].table 获取
                this.listTable = (Array.isArray(data.tables) && data.tables[0] && data.tables[0].table) || ''
                this.loadDefinition()
                this.loadRows()
            }).catch(() => {}) // 失败显示空态
        },
        // 明细表定义（5.1 通用接口）：表头列名 + 筛选定义动态渲染，列序以接口为准不再硬编码
        loadDefinition() {
            if (!this.listTable) return
            getContainerTableDefinition('safety-warnings', this.listTable, { dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') return
                const def = (res && res.data) || {}
                if (Array.isArray(def.columns) && def.columns.length) this.tableColumns = def.columns
                if (Array.isArray(def.filters)) {
                    this.filterDefs = def.filters
                    // 筛选值模型按定义初始化（search → 输入框，其余 → 下拉）
                    const searchValues = {}
                    const selectValues = {}
                    def.filters.forEach(item => {
                        if (item.type === 'search') searchValues[item.id] = ''
                        else selectValues[item.id] = ''
                    })
                    this.searchValues = searchValues
                    this.selectValues = selectValues
                }
            }).catch(() => {}) // 失败保持空态（表头/筛选为空）
        },
        // filters 参数（JSON 字符串）：键为表定义 filters[].id，值必须字符串；选中「全部」开头选项或空值不传
        buildFilters() {
            const filters = {}
            this.filterDefs.forEach(def => {
                const value = this.selectValues[def.id]
                if (value && String(value).indexOf('全部') !== 0) filters[def.id] = String(value)
            })
            return Object.keys(filters).length ? JSON.stringify(filters) : ''
        },
        // 预警明细（rows 通用接口）：筛选走服务端（keyword + filters），单页上限 100 固定拉第一页
        loadRows() {
            if (!this.listTable) return
            const params = { page: 1, pageSize: 100, dataVersion: this.dataVersion }
            // keyword 为表级参数（全列字面子串匹配）：取首个 search 类型筛选的输入值
            const keyword = this.filterDefs
                .filter(def => def.type === 'search')
                .map(def => this.searchValues[def.id])
                .find(value => value)
            if (keyword) params.keyword = keyword
            const filters = this.buildFilters()
            if (filters) params.filters = filters
            getContainerCardRows('safety-warnings', this.listTable, params).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.rows = []
                    this.total = 0
                    return
                }
                const data = (res && res.data) || {}
                // 行为 {id, cells} 原始结构，cells 按表定义 columns 列序
                this.rows = Array.isArray(data.list) ? data.list : []
                this.total = toNum(data.total, this.rows.length)
            }).catch(() => {}) // 失败显示空态
        },
        // 预警明细行 → 预警类型详情
        openSafetyDetail(row) {
            this.backing = false
            this.detail = { record: row }
        },
        // 返回上级：回到分析视图（transition 回拉动画）
        backToAnalysis() {
            this.backing = true
            this.detail = null
        },
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        },
        // 模板内使用的共享工具（Vue2 模板需 methods 显式注册）
        cellBadge, gridColumns,
        onExport() {
            exportCsv('安全预警明细', this.tableColumns, this.rows.map(row => row.cells || []))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
