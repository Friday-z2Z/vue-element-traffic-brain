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
                            <span class="port-drill__total">共 {{ filteredRows.length }} 条</span>
                            <el-button size="mini" type="primary" plain @click="onExport">导出</el-button>
                        </div>
                        <div class="port-drill__filter">
                            <span>预警类型</span>
                            <el-input v-model.trim="keyword" size="mini" clearable placeholder="请输入关键词" />
                            <span>类别</span>
                            <el-select v-model="categoryFilter" size="mini">
                                <el-option label="全部类别" value="" />
                                <el-option v-for="item in categoryOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                            <span>状态</span>
                            <el-select v-model="statusFilter" size="mini">
                                <el-option label="全部状态" value="" />
                                <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </div>
                        <div class="port-drill__table">
                            <div class="port-drill__tr is-head" :style="gridStyle">
                                <span v-for="col in columns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                            </div>
                            <div class="port-drill__tbody">
                                <div v-for="row in filteredRows" :key="row.id" class="port-drill__tr is-clickable" :style="gridStyle" @click="openSafetyDetail(row)">
                                    <span v-for="col in columns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                                        <i v-if="col.key === 'status'" :class="['port-drill__badge', statusClass(row.status)]">{{ row.status }}</i>
                                        <template v-else>{{ row[col.key] }}</template>
                                    </span>
                                </div>
                            </div>
                            <div v-if="!filteredRows.length" class="port-drill__empty">暂无匹配数据</div>
                        </div>
                    </section>
                </div>

                <!-- 详情视图：当前记录面包屑 + 返回上级 -->
                <div v-else key="detail" class="port-drill__stack">
                    <div class="port-drill__detail-head">
                        <span class="port-drill__crumb">当前记录：<strong :title="detail.record.type">{{ detail.record.type }}</strong> · 来自 安全预警监测分析</span>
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
import { exportCsv, mapCellsRow, uniqueValues } from './shared-miss'
import { getContainerSafetyDetail, getContainerCardRows } from '@/api/screen/port-container-miss'
import { toNum } from '@/views/screen/pages/page-two/utils'
import PortSafetyDetail from './PortSafetyDetail-miss'

// TODO-miss 预警明细表列定义文档未给出，列序按原型口径映射，待后端确认表定义后调整
const DETAIL_CELLS = ['type', 'category', 'count', 'share', 'enterprises', 'status']

const columns = [
    { key: 'type', label: '预警类型' },
    { key: 'category', label: '预警类别' },
    { key: 'count', label: '预警数（条）', num: true },
    { key: 'share', label: '占比', num: true },
    { key: 'enterprises', label: '涉及企业', num: true },
    { key: 'status', label: '状态' }
]

// 3D 环图配色：接口饼图数据按顺序取色（与演示 mock 同色系）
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
            keyword: '',
            categoryFilter: '',
            statusFilter: '',
            columns,
            // 预警明细列表（rows 接口返回后覆盖）：listTable 从 main 分区 tables[].table 获取
            rows: [],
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
        gridStyle() {
            return { gridTemplateColumns: '1.8fr 1.5fr 1.1fr 0.8fr 1fr 1fr' }
        },
        // 筛选下拉选项按列表真实数据生成（表定义 filters 无查询接口，选项接口口径未知）
        categoryOptions() {
            return uniqueValues(this.rows, 'category')
        },
        statusOptions() {
            return uniqueValues(this.rows, 'status')
        },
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
        },
        filteredRows() {
            return this.rows.filter(row =>
                (!this.keyword || row.type.includes(this.keyword)) &&
                (!this.categoryFilter || row.category === this.categoryFilter) &&
                (!this.statusFilter || row.status === this.statusFilter))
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
                this.loadRows()
            }).catch(() => {}) // 失败显示空态
        },
        // 预警明细（rows 通用接口）：单页上限 100，固定拉第一页 100 条后本地过滤
        // TODO-miss 接口 total 可能超过单页上限，总数展示/翻页待后端确认分页方案后调整
        loadRows() {
            if (!this.listTable) return
            getContainerCardRows('safety-warnings', this.listTable, { page: 1, pageSize: 100, dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.rows = []
                    return
                }
                const data = (res && res.data) || {}
                const list = Array.isArray(data.list) ? data.list : []
                this.rows = list.map(item => mapCellsRow(item, DETAIL_CELLS))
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
        statusClass(status) {
            return { 已逾期: 'is-red', 处置中: 'is-orange' }[status] || 'is-gray'
        },
        onExport() {
            exportCsv('安全预警明细', columns.map(col => col.label), this.filteredRows.map(row => columns.map(col => row[col.key])))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
