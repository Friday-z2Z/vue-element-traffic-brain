<template>
    <ScreenDialog :visible="visible" :title="dialogTitle" :width="1080" @update:visible="$emit('update:visible', $event)">
        <template #header-extra>
            <button v-if="detail" class="port-drill__back" type="button" @click="backToAnalysis"><i class="el-icon-back" />返回上级</button>
        </template>
        <div v-if="visible" class="port-drill">
            <!-- 分析视图 ↔ 详情视图显隐切换（非二级弹窗），transition 前推/回拉动画 -->
            <transition :name="transitionName" mode="out-in" @enter="onViewEnter">
                <!-- 分析视图：页签 + 图表 + 列表 -->
                <div v-if="!detail" key="analysis" class="port-drill__stack">
                    <div class="port-drill__tabs">
                        <button
                            v-for="item in tabs"
                            :key="item.section"
                            :class="['port-drill__tab', { 'is-active': activeSection === item.section }]"
                            type="button"
                            @click="switchSection(item.section)"
                        >{{ item.label }}</button>
                    </div>

                    <template v-if="activeSection === 's1'">
                        <div class="port-drill__row2">
                            <section class="port-drill__card">
                                <div class="port-drill__head">
                                    <h4>{{ volumeChart.title }}</h4>
                                    <el-select v-model="grain" size="mini" class="port-drill__grain" @change="onGrainChange">
                                        <el-option v-for="name in grainOptions" :key="name" :label="name" :value="name" />
                                    </el-select>
                                    <span class="port-drill__info"><i class="el-icon-info" /></span>
                                    <!-- TODO-miss 拥堵状态标签无对应接口字段，按「无数据显示空态」要求移除，待接口确认后恢复 -->
                                    <span class="port-drill__tag is-info"><i class="el-icon-time" />月更新</span>
                                </div>
                                <div ref="volumeChart" class="port-drill__chart" />
                            </section>
                            <section class="port-drill__card">
                                <div class="port-drill__head">
                                    <h4>{{ rankChart.title }}</h4>
                                    <span class="port-drill__info"><i class="el-icon-info" /></span>
                                </div>
                                <!-- 运力排名（s1 charts 的 hbar 图表）：接口有数据渲染横条，无数据显示空态 -->
                                <div v-if="rankChart.items.length" class="port-drill__bars">
                                    <div v-for="(item, index) in rankChart.items" :key="index" class="port-drill__bar">
                                        <span class="port-drill__bar-name" :title="item.name">{{ item.name }}</span>
                                        <span class="port-drill__bar-track"><i class="is-blue" :style="{ width: item.width + '%' }" /></span>
                                        <strong class="port-drill__bar-value">{{ item.value }}</strong>
                                    </div>
                                </div>
                                <div v-else class="port-drill__empty">暂无数据</div>
                            </section>
                        </div>

                        <section class="port-drill__card">
                            <div class="port-drill__head">
                                <h4>涉港集卡企业列表 TOP8</h4>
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
                                    <div v-for="row in rows" :key="row.id" class="port-drill__tr is-clickable" :style="gridColumns(tableColumns.length)" @click="openEnterpriseDetail(row)">
                                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                                            <i v-if="cellBadge(tableColumns[index], cell)" :class="cellBadge(tableColumns[index], cell)">{{ cell }}</i>
                                            <template v-else>{{ cell == null || cell === '' ? '-' : cell }}</template>
                                        </span>
                                    </div>
                                </div>
                                <div v-if="!rows.length" class="port-drill__empty">暂无数据</div>
                            </div>
                        </section>
                    </template>

                    <!-- 配套设施分析页签：停车场/堆场子页签，列表行点击同样显隐切换详情 -->
                    <PortFacilityPanel v-else :data-version="dataVersion" @detail="openFacilityDetail" />
                </div>

                <!-- 详情视图：当前记录面包屑 + 返回上级，内容按类型显隐 -->
                <div v-else key="detail" class="port-drill__stack">
                    <div class="port-drill__detail-head">
                        <span class="port-drill__crumb">当前记录：<strong :title="detail.record.cells && detail.record.cells[0]">{{ detail.record.cells && detail.record.cells[0] }}</strong> · 来自 涉港企业分析</span>
                    </div>
                    <PortEnterpriseDetail v-if="detail.type === 'enterprise'" :record="detail.record" card="enterprises" :table="listTable" :data-version="dataVersion" />
                    <PortParkingDetail v-else-if="detail.type === 'parking'" :record="detail.record" card="enterprises" :table="detail.table" :data-version="dataVersion" />
                    <PortYardDetail v-else-if="detail.type === 'yard'" :record="detail.record" card="enterprises" :table="detail.table" :data-version="dataVersion" />
                </div>
            </transition>
        </div>
    </ScreenDialog>
</template>

<script>
import * as echarts from 'echarts'
import { ScreenDialog } from '@/views/screen/components'
import { exportCsv, lightLineOption, cellBadge, gridColumns } from './shared-miss'
import { getContainerEnterpriseDetail, getContainerCardRows, getContainerTableDefinition } from '@/api/screen/port-container-miss'
import { toNum } from '@/views/screen/pages/page-two/utils'
import PortFacilityPanel from './PortFacilityPanel-miss'
import PortEnterpriseDetail from './PortEnterpriseDetail-miss'
import PortParkingDetail from './PortParkingDetail-miss'
import PortYardDetail from './PortYardDetail-miss'

// 涉港集卡专题·涉港企业一级下钻弹窗（点击左侧「涉港企业」模块打开）；
// 弹窗内「分析视图 ↔ 详情视图」为显隐切换（transition 动画，非二级弹窗）；
// 详情接口对接：main 取页签定义与明细表名（企业列表走 rows 通用接口），s1 企业分析（运量折线支持粒度切换）；
// TODO-miss 配套设施分析 tab 由 PortFacilityPanel 直接请求 s3（停车场）/ s4（堆场），main 的 s2 分区暂无独立 UI
export default {
    name: 'PortEnterpriseDrill',
    components: { ScreenDialog, PortFacilityPanel, PortEnterpriseDetail, PortParkingDetail, PortYardDetail },
    props: {
        visible: Boolean,
        // 总览返回的 meta.dataVersion，详情请求原样回传
        dataVersion: { type: String, default: '' }
    },
    data() {
        return {
            // 页签：main 接口返回后覆盖（section 切换时传给 section 参数）
            tabs: [{ section: 's1', label: '企业分析' }, { section: 's2', label: '配套设施分析' }],
            activeSection: 's1',
            // 运量统计折线（s1）：grains 粒度切换缓存
            grain: '',
            grainOptions: [],
            grainData: {},
            volumeChart: { title: '上月运量统计（可选时间）', labels: [], values: [], unit: '' },
            // 运力排名横条（s1 charts 的 hbar 图表返回后覆盖）
            rankChart: { title: '上月运力排名 TOP8（按运量）', items: [] },
            // 分析视图标题（main 接口返回后覆盖）
            mainTitle: '涉港企业分析',
            // 明细表定义（definition 接口返回后覆盖）：表头列名 + 筛选定义，列序以接口为准不再硬编码
            tableColumns: [],
            filterDefs: [],
            searchValues: {},
            selectValues: {},
            // 企业列表（rows 接口返回后覆盖）：listTable 从 main 分区 tables[].table 获取；
            // total 为筛选后命中的全量条数（接口口径），「共 N 条」取该值
            rows: [],
            total: 0,
            listTable: '',
            // 详情视图：null 为分析视图，否则 { type, record, table? }
            detail: null,
            // 返回上级标记：控制 transition 方向（前推/回拉）
            backing: false,
            chart: null
        }
    },
    computed: {
        // 详情类型对应的弹窗标题
        dialogTitle() {
            if (!this.detail) return this.mainTitle
            return { enterprise: '涉港集卡企业详情', parking: '涉港停车场详情', yard: '涉港堆场详情' }[this.detail.type]
        },
        transitionName() {
            return this.backing ? 'port-drill-back' : 'port-drill-fwd'
        }
    },
    watch: {
        visible(value) {
            if (value) {
                // 先按空数据绘制，main/s1 接口返回后重画
                this.loadMain()
                this.loadSection()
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
        // 企业列表行 → 企业详情
        openEnterpriseDetail(row) {
            this.backing = false
            this.detail = { type: 'enterprise', record: row }
        },
        // 配套设施列表行 → 停车场/堆场详情（table 为 s3/s4 分区 tables[].table，档案接口需要）
        openFacilityDetail({ type, row, table }) {
            this.backing = false
            this.detail = { type, record: row, table }
        },
        // 返回上级：回到分析视图（transition 回拉动画）
        backToAnalysis() {
            this.backing = true
            this.detail = null
        },
        // 视图进入动画结束后，若回到企业分析页签则重画折线（out-in 模式下 DOM 延迟挂载）
        onViewEnter() {
            if (!this.detail && this.activeSection === 's1') this.draw()
        },
        // 模板内使用的共享工具（Vue2 模板需 methods 显式注册）
        cellBadge, gridColumns,
        // 页签切换：s1 企业分析 / 其余为配套设施分析（子组件自行请求 s3/s4）
        switchSection(section) {
            if (this.activeSection === section) return
            this.activeSection = section
            if (section === 's1') {
                this.loadSection()
                this.$nextTick(this.draw)
            }
        },
        // 涉港企业分析（main）：取页签定义与分析视图标题，并取明细表名拉取表定义与企业列表
        loadMain() {
            getContainerEnterpriseDetail({ dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') return
                const data = (res && res.data) || {}
                if (Array.isArray(data.tabs) && data.tabs.length) this.tabs = data.tabs
                if (data.title) this.mainTitle = data.title
                // 明细表名（t1…）从 main 分区 tables[].table 获取；分区自带 columns/filters 时先行兜底渲染
                const tableMeta = (Array.isArray(data.tables) && data.tables[0]) || {}
                this.applyTableMeta(tableMeta)
                this.listTable = tableMeta.table || ''
                this.loadDefinition()
                this.loadRows()
            }).catch(() => {}) // 失败保留默认页签
        },
        // 明细表内联定义兜底：detail 分区 tables[] 自带 columns/filters，表定义接口（5.1）失败/404 时保住表头与筛选，
        // 接口成功返回后仍以接口为准覆盖；筛选值模型按定义初始化（search → 输入框，其余 → 下拉）
        applyTableMeta(tableObj) {
            const meta = tableObj || {}
            if (!this.tableColumns.length && Array.isArray(meta.columns) && meta.columns.length) {
                this.tableColumns = meta.columns
            }
            if (!this.filterDefs.length && Array.isArray(meta.filters) && meta.filters.length) {
                this.filterDefs = meta.filters
                const searchValues = {}
                const selectValues = {}
                meta.filters.forEach(item => {
                    if (item.type === 'search') searchValues[item.id] = ''
                    else selectValues[item.id] = ''
                })
                this.searchValues = searchValues
                this.selectValues = selectValues
            }
        },
        // 明细表定义（5.1 通用接口）：表头列名 + 筛选定义动态渲染，列序以接口为准不再硬编码
        loadDefinition() {
            if (!this.listTable) return
            getContainerTableDefinition('enterprises', this.listTable, { dataVersion: this.dataVersion }).then(res => {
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
        // 企业列表（rows 通用接口）：筛选走服务端（keyword + filters），单页上限 100 固定拉第一页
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
            getContainerCardRows('enterprises', this.listTable, params).then(res => {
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
        // 企业分析（s1）：运量统计折线，grains 支持 近3个月/近6个月/全年12个月 粒度
        loadSection() {
            getContainerEnterpriseDetail({ section: this.activeSection, dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    // 无数据：折线与排名置空
                    this.grainData = {}
                    this.grainOptions = []
                    this.volumeChart = { title: this.volumeChart.title, labels: [], values: [], unit: '' }
                    this.rankChart = { title: this.rankChart.title, items: [] }
                    this.$nextTick(this.draw)
                    return
                }
                const data = (res && res.data) || {}
                // 运量折线取 kind=trend 的图表，排名横条取 kind=hbar（顺序以接口下发为准）
                const chart = (data.charts || []).find(item => item && item.kind === 'trend') || {}
                const grains = chart.grains || {}
                // 各粒度缓存：labels + values
                const grainData = {}
                Object.keys(grains).forEach(name => {
                    const grain = grains[name] || {}
                    const first = (grain.series && grain.series[0]) || {}
                    if (Array.isArray(grain.x) && Array.isArray(first.data)) {
                        grainData[name] = {
                            labels: grain.x,
                            values: first.data.map(value => toNum(value, 0))
                        }
                    }
                })
                const options = Object.keys(grainData)
                this.grainData = grainData
                this.grainOptions = options
                // 默认展示全年12个月粒度（与原型12个月走势一致），缺失时退回首个可选粒度
                this.grain = options.includes('全年12个月') ? '全年12个月' : (options[0] || '')
                const current = grainData[this.grain]
                if (current) {
                    this.volumeChart = {
                        title: chart.title || '上月运量统计',
                        labels: current.labels,
                        values: current.values,
                        unit: ''
                    }
                }
                // 运力排名横条（kind=hbar）：宽度按数值占比，无数据显示空态
                const hbar = (data.charts || []).find(item => item && item.kind === 'hbar')
                if (hbar && Array.isArray(hbar.x) && hbar.x.length) {
                    const seriesData = ((hbar.series && hbar.series[0]) || {}).data
                    const nums = hbar.x.map((name, index) => toNum(Array.isArray(seriesData) ? seriesData[index] : null, 0))
                    const max = Math.max(...nums, 0)
                    this.rankChart = {
                        title: hbar.title || '上月运力排名 TOP8',
                        items: hbar.x.map((name, index) => ({
                            name,
                            value: nums[index],
                            width: max ? Math.round((nums[index] / max) * 100) : 0
                        }))
                    }
                } else {
                    this.rankChart = { title: this.rankChart.title, items: [] }
                }
                // s1 分区自带明细表定义：表头/筛选内联兜底（表定义接口 404 时保住表头），main 未取到表名时兜底拉取列表
                const tableMeta = (Array.isArray(data.tables) && data.tables[0]) || {}
                this.applyTableMeta(tableMeta)
                if (!this.listTable && tableMeta.table) {
                    this.listTable = tableMeta.table
                    this.loadRows()
                }
                this.$nextTick(this.draw)
            }).catch(() => {}) // 失败显示空态
        },
        // 时间粒度切换：从缓存取对应粒度数据重画
        onGrainChange() {
            const current = this.grainData[this.grain]
            if (!current) return
            this.volumeChart = { ...this.volumeChart, labels: current.labels, values: current.values }
            this.$nextTick(this.draw)
        },
        onExport() {
            exportCsv('涉港集卡企业列表', this.tableColumns, this.rows.map(row => row.cells || []))
        },
        dispose() {
            if (this.chart) {
                this.chart.dispose()
                this.chart = null
            }
        },
        draw() {
            this.dispose()
            this.$nextTick(() => {
                const el = this.$refs.volumeChart
                if (!el) return
                this.chart = echarts.init(Array.isArray(el) ? el[0] : el)
                this.chart.setOption(lightLineOption(this.volumeChart.labels, this.volumeChart.values, this.volumeChart.unit))
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
