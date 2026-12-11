<template>
    <div class="port-drill__stack">
        <div class="port-drill__tabs">
            <button :class="['port-drill__tab', { 'is-active': facilityTab === 'parking' }]" type="button" @click="facilityTab = 'parking'">停车场</button>
            <button :class="['port-drill__tab', { 'is-active': facilityTab === 'yard' }]" type="button" @click="facilityTab = 'yard'">堆场</button>
        </div>

        <!-- 停车场：区县分布柱图 + 类型构成 3D 环图 + 停车场列表 -->
        <div v-if="facilityTab === 'parking'" key="parking" class="port-drill__stack">
            <div class="port-drill__row2">
                <section class="port-drill__card">
                    <div class="port-drill__head">
                        <h4>{{ parkingDist.title }}</h4>
                        <span class="port-drill__info"><i class="el-icon-info" /></span>
                    </div>
                    <div ref="parkingDistChart" class="port-drill__chart port-drill__chart--sm" />
                </section>
                <section class="port-drill__card">
                    <div class="port-drill__head">
                        <h4>{{ parkingTypeTitle }}</h4>
                        <span class="port-drill__info"><i class="el-icon-info" /></span>
                    </div>
                    <div class="port-drill__pie">
                        <div class="port-drill__pie-wrap">
                            <Pie3DChart :data="parkingTypePie" :distance="140" unit="个" />
                            <div class="port-drill__pie-center">
                                <strong>{{ parkingTypeTotal }}</strong>
                                <span>合计</span>
                            </div>
                        </div>
                        <ul class="port-drill__legend">
                            <li v-for="item in parkingTypePie" :key="item.name">
                                <i class="port-drill__dot" :style="{ backgroundColor: item.color }" />
                                <span class="port-drill__legend-name">{{ item.name }}</span>
                                <span class="port-drill__legend-value">{{ item.value }}</span>
                                <span class="port-drill__legend-percent">{{ item.percent }}%</span>
                            </li>
                        </ul>
                    </div>
                </section>
            </div>

            <section class="port-drill__card">
                <div class="port-drill__head">
                    <h4>停车场列表</h4>
                    <span class="port-drill__info"><i class="el-icon-info" /></span>
                    <span class="port-drill__total">共 {{ parkingTotal }} 条</span>
                    <el-button size="mini" type="primary" plain @click="onParkingExport">导出</el-button>
                </div>
                <!-- 筛选行按表定义 filters 动态渲染（search→输入框，其余→下拉选项） -->
                <div class="port-drill__filter">
                    <template v-for="def in parkingFilterDefs">
                        <span :key="def.id + '-label'">{{ def.label }}</span>
                        <el-input
                            v-if="def.type === 'search'"
                            :key="def.id + '-field'"
                            v-model.trim="parkingSearchValues[def.id]"
                            size="mini"
                            clearable
                            placeholder="请输入关键词"
                            @change="loadParkingRows"
                        />
                        <el-select v-else :key="def.id + '-field'" v-model="parkingSelectValues[def.id]" size="mini" @change="loadParkingRows">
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
                    <div v-if="parkingTableColumns.length" class="port-drill__tr is-head" :style="gridColumns(parkingTableColumns.length)">
                        <span v-for="(label, index) in parkingTableColumns" :key="index">{{ label }}</span>
                    </div>
                    <div class="port-drill__tbody">
                        <div v-for="row in parkingRows" :key="row.id" class="port-drill__tr is-clickable" :style="gridColumns(parkingTableColumns.length)" @click="openDetail('parking', row)">
                            <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                                <i v-if="cellBadge(parkingTableColumns[index], cell)" :class="cellBadge(parkingTableColumns[index], cell)">{{ cell }}</i>
                                <template v-else>{{ cell == null || cell === '' ? '-' : cell }}</template>
                            </span>
                        </div>
                    </div>
                    <div v-if="!parkingRows.length" class="port-drill__empty">暂无数据</div>
                </div>
            </section>
        </div>

        <!-- 堆场：区县分布柱图 + 能力与预约柱线组合图 + 堆场列表 -->
        <div v-else key="yard" class="port-drill__stack">
            <div class="port-drill__row2">
                <section class="port-drill__card">
                    <div class="port-drill__head">
                        <h4>{{ yardDist.title }}</h4>
                        <span class="port-drill__info"><i class="el-icon-info" /></span>
                    </div>
                    <div ref="yardDistChart" class="port-drill__chart port-drill__chart--sm" />
                </section>
                <section class="port-drill__card">
                    <div class="port-drill__head">
                        <h4>{{ yardCombo.title }}</h4>
                        <span class="port-drill__info"><i class="el-icon-info" /></span>
                        <!-- TODO-miss 拥堵状态标签无对应接口字段，按「无数据显示空态」要求移除，待接口确认后恢复 -->
                        <span class="port-drill__tag is-info"><i class="el-icon-time" />月更新</span>
                        <!-- 粒度切换（近3个月/近6个月/全年12个月）：grains 数据一次请求后客户端缓存切换 -->
                        <el-select v-if="yardGrainOptions.length" v-model="yardGrain" size="mini" class="port-drill__grain" @change="onYardGrain">
                            <el-option v-for="item in yardGrainOptions" :key="item" :label="item" :value="item" />
                        </el-select>
                    </div>
                    <div ref="yardComboChart" class="port-drill__chart port-drill__chart--sm" />
                </section>
            </div>

            <section class="port-drill__card">
                <div class="port-drill__head">
                    <h4>堆场列表</h4>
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
                        <div v-for="row in yardRows" :key="row.id" class="port-drill__tr is-clickable" :style="gridColumns(yardTableColumns.length)" @click="openDetail('yard', row)">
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
    </div>
</template>

<script>
import * as echarts from 'echarts'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { exportCsv, lightBarOption, lightComboOption, lightLineOption, cellBadge, gridColumns } from './shared-miss'
import { getContainerEnterpriseDetail, getContainerCardRows, getContainerTableDefinition } from '@/api/screen/port-container-miss'
import { toNum } from '@/views/screen/pages/page-two/utils'

// 3D 环图配色：接口饼图数据按顺序取色
const PIE_COLORS = ['#2D7CFF', '#1B63D9', '#17C0BC', '#8B72E8', '#5AA0FF', '#2D87FF']

// 涉港企业分析弹窗·配套设施分析页签：停车场（s3）/ 堆场（s4）子页签内容；
// 列表行点击触发 detail 事件（父弹窗显隐切换详情视图，非二级弹窗）；
// 图表接口对接：接口成功覆盖，NO_DATA 置空，请求失败显示空态
export default {
    name: 'PortFacilityPanel',
    components: { Pie3DChart },
    props: {
        // 总览返回的 meta.dataVersion，详情请求原样回传
        dataVersion: { type: String, default: '' }
    },
    data() {
        return {
            facilityTab: 'parking',
            // 明细表定义（definition 接口返回后覆盖）：表头列名 + 筛选定义，列序以接口为准不再硬编码
            parkingTableColumns: [],
            parkingFilterDefs: [],
            parkingSearchValues: {},
            parkingSelectValues: {},
            yardTableColumns: [],
            yardFilterDefs: [],
            yardSearchValues: {},
            yardSelectValues: {},
            // 停车场/堆场列表（rows 接口返回后覆盖）：表名从 s3/s4 分区 tables[].table 获取；
            // total 为筛选后命中的全量条数（接口口径），「共 N 条」取该值
            parkingRows: [],
            yardRows: [],
            parkingTotal: 0,
            yardTotal: 0,
            parkingTable: '',
            yardTable: '',
            // 区县分布柱图（s3/s4 接口返回后覆盖）
            parkingDist: { title: '各区县停车场数量分布', labels: [], values: [] },
            yardDist: { title: '各区县堆场数量分布', labels: [], values: [] },
            // 停车场类型构成饼图（s3）
            parkingTypeTitle: '停车场类型构成',
            parkingTypeGroups: [],
            // 堆场能力与预约柱线组合（s4）：grains 粒度（近3个月/近6个月/全年12个月）一次请求后客户端缓存切换；
            // 粒度内柱线双系列，单系列退化为折线
            yardCombo: { title: '堆场能力与预约统计（可选时间）', labels: [], bars: [], line: [] },
            yardGrain: '全年12个月',
            yardGrainData: {},
            yardGrainOptions: [],
            charts: []
        }
    },
    computed: {
        parkingTypeTotal() {
            return this.parkingTypeGroups.reduce((sum, item) => sum + item.value, 0)
        },
        parkingTypePie() {
            const total = this.parkingTypeTotal
            return this.parkingTypeGroups.map(item => ({
                ...item,
                percent: total ? (item.value / total * 100).toFixed(1) : '0.0'
            }))
        }
    },
    watch: {
        // 子页签切换后重画当前可见图表（切走时 DOM 被移除）
        facilityTab() {
            this.$nextTick(this.draw)
        }
    },
    mounted() {
        // 先按空数据绘制，停车场（s3）/ 堆场（s4）接口返回后重画
        this.fetchParking()
        this.fetchYard()
        this.draw()
    },
    beforeDestroy() {
        this.dispose()
    },
    methods: {
        // 列表行点击：table 为 s3/s4 分区 tables[].table，父弹窗透传给档案接口
        openDetail(type, row) {
            const table = type === 'parking' ? this.parkingTable : this.yardTable
            this.$emit('detail', { type, row, table })
        },
        // 模板内使用的共享工具（Vue2 模板需 methods 显式注册）
        cellBadge, gridColumns,
        // 明细表定义（5.1 通用接口）：表头列名 + 筛选定义动态渲染，列序以接口为准不再硬编码
        loadParkingDefinition() {
            if (!this.parkingTable) return
            getContainerTableDefinition('enterprises', this.parkingTable, { dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') return
                const def = (res && res.data) || {}
                if (Array.isArray(def.columns) && def.columns.length) this.parkingTableColumns = def.columns
                if (Array.isArray(def.filters)) {
                    this.parkingFilterDefs = def.filters
                    const searchValues = {}
                    const selectValues = {}
                    def.filters.forEach(item => {
                        if (item.type === 'search') searchValues[item.id] = ''
                        else selectValues[item.id] = ''
                    })
                    this.parkingSearchValues = searchValues
                    this.parkingSelectValues = selectValues
                }
            }).catch(() => {}) // 失败保持空态（表头/筛选为空）
        },
        loadYardDefinition() {
            if (!this.yardTable) return
            getContainerTableDefinition('enterprises', this.yardTable, { dataVersion: this.dataVersion }).then(res => {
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
        // 停车场列表（rows 通用接口）：筛选走服务端（keyword + filters），单页上限 100 固定拉第一页
        loadParkingRows() {
            if (!this.parkingTable) return
            const params = { page: 1, pageSize: 100, dataVersion: this.dataVersion }
            const keyword = this.firstKeyword(this.parkingFilterDefs, this.parkingSearchValues)
            if (keyword) params.keyword = keyword
            const filters = this.buildFilters(this.parkingFilterDefs, this.parkingSelectValues)
            if (filters) params.filters = filters
            getContainerCardRows('enterprises', this.parkingTable, params).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.parkingRows = []
                    this.parkingTotal = 0
                    return
                }
                const data = (res && res.data) || {}
                // 行为 {id, cells} 原始结构，cells 按表定义 columns 列序
                this.parkingRows = Array.isArray(data.list) ? data.list : []
                this.parkingTotal = toNum(data.total, this.parkingRows.length)
            }).catch(() => {}) // 失败显示空态
        },
        // 堆场列表（rows 通用接口）：筛选走服务端（keyword + filters），单页上限 100 固定拉第一页
        loadYardRows() {
            if (!this.yardTable) return
            const params = { page: 1, pageSize: 100, dataVersion: this.dataVersion }
            const keyword = this.firstKeyword(this.yardFilterDefs, this.yardSearchValues)
            if (keyword) params.keyword = keyword
            const filters = this.buildFilters(this.yardFilterDefs, this.yardSelectValues)
            if (filters) params.filters = filters
            getContainerCardRows('enterprises', this.yardTable, params).then(res => {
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
        onParkingExport() {
            exportCsv('停车场列表', this.parkingTableColumns, this.parkingRows.map(row => row.cells || []))
        },
        onYardExport() {
            exportCsv('堆场列表', this.yardTableColumns, this.yardRows.map(row => row.cells || []))
        },
        // 粒度切换：从客户端缓存取对应粒度数据并重画，不重新请求
        onYardGrain() {
            const current = this.yardGrainData[this.yardGrain]
            if (!current) return
            this.yardCombo = { ...this.yardCombo, labels: current.labels, bars: current.bars, line: current.line }
            this.$nextTick(this.draw)
        },
        dispose() {
            this.charts.forEach(chart => chart.dispose())
            this.charts = []
        },
        // 停车场（s3）：区县分布柱图 + 类型构成饼图，并取明细表名拉取停车场列表
        fetchParking() {
            getContainerEnterpriseDetail({ section: 's3', dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    // 无数据：柱图置空、环图置空、列表置空
                    this.parkingDist = { ...this.parkingDist, values: [] }
                    this.parkingTypeGroups = []
                    this.parkingRows = []
                    this.parkingTotal = 0
                    this.$nextTick(this.draw)
                    return
                }
                const data = (res && res.data) || {}
                const charts = data.charts || []
                const barChart = charts.find(item => item.kind === 'bar')
                if (barChart && Array.isArray(barChart.x)) {
                    const first = (barChart.series && barChart.series[0]) || {}
                    this.parkingDist = {
                        title: barChart.title || this.parkingDist.title,
                        labels: barChart.x,
                        values: Array.isArray(first.data) ? first.data.map(value => toNum(value, 0)) : []
                    }
                }
                const pieChart = charts.find(item => item.kind === 'pie')
                if (pieChart && Array.isArray(pieChart.data) && pieChart.data.length) {
                    this.parkingTypeTitle = pieChart.title || this.parkingTypeTitle
                    this.parkingTypeGroups = pieChart.data.map((item, index) => ({
                        name: item.name,
                        value: toNum(item.value, 0),
                        color: PIE_COLORS[index % PIE_COLORS.length]
                    }))
                }
                // 明细表名（t1…）从 s3 分区 tables[].table 获取
                this.parkingTable = (Array.isArray(data.tables) && data.tables[0] && data.tables[0].table) || ''
                this.loadParkingDefinition()
                this.loadParkingRows()
                this.$nextTick(this.draw)
            }).catch(() => {}) // 失败显示空态
        },
        // 堆场（s4）：区县分布柱图 + 能力与预约柱线组合（单系列退化为折线），并取明细表名拉取堆场列表
        fetchYard() {
            getContainerEnterpriseDetail({ section: 's4', dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.yardDist = { ...this.yardDist, values: [] }
                    this.yardCombo = { ...this.yardCombo, bars: [], line: [] }
                    this.yardGrainData = {}
                    this.yardGrainOptions = []
                    this.yardRows = []
                    this.yardTotal = 0
                    this.$nextTick(this.draw)
                    return
                }
                const data = (res && res.data) || {}
                const charts = data.charts || []
                const barChart = charts.find(item => item.kind === 'bar')
                if (barChart && Array.isArray(barChart.x)) {
                    const first = (barChart.series && barChart.series[0]) || {}
                    this.yardDist = {
                        title: barChart.title || this.yardDist.title,
                        labels: barChart.x,
                        values: Array.isArray(first.data) ? first.data.map(value => toNum(value, 0)) : []
                    }
                }
                // 能力与预约统计（kind=trend）：数据在 grains 粒度结构内（近3个月/近6个月/全年12个月），
                // 粒度内 kind=mix 柱线双系列：柱=总堆场能力、线=预约量（type: line）
                const trendChart = charts.find(item => item.kind !== 'bar' && item.kind !== 'pie')
                if (trendChart) {
                    const grains = trendChart.grains || {}
                    const grainData = {}
                    Object.keys(grains).forEach(key => {
                        const grain = grains[key] || {}
                        const seriesList = grain.series || []
                        const barSeries = seriesList.find(item => item && item.type !== 'line') || {}
                        const lineSeries = seriesList.find(item => item && item.type === 'line') || {}
                        grainData[key] = {
                            labels: Array.isArray(grain.x) ? grain.x : [],
                            bars: Array.isArray(barSeries.data) ? barSeries.data.map(value => toNum(value, 0)) : [],
                            line: Array.isArray(lineSeries.data) ? lineSeries.data.map(value => toNum(value, 0)) : []
                        }
                    })
                    this.yardGrainData = grainData
                    this.yardGrainOptions = Object.keys(grains)
                    if (!grainData[this.yardGrain]) this.yardGrain = this.yardGrainOptions[0] || ''
                    const current = grainData[this.yardGrain]
                    if (current) {
                        this.yardCombo = {
                            title: trendChart.title || this.yardCombo.title,
                            labels: current.labels,
                            bars: current.bars,
                            line: current.line
                        }
                    }
                }
                // 明细表名（t1…）从 s4 分区 tables[].table 获取
                this.yardTable = (Array.isArray(data.tables) && data.tables[0] && data.tables[0].table) || ''
                this.loadYardDefinition()
                this.loadYardRows()
                this.$nextTick(this.draw)
            }).catch(() => {}) // 失败显示空态
        },
        draw() {
            this.dispose()
            // 堆场组合图双轴上限按数据自适应：4 等分向上取整（保留 1 位小数步长）
            const barMax = this.yardCombo.bars.length ? Math.max(...this.yardCombo.bars) : 0
            const lineMax = this.yardCombo.line.length ? Math.max(...this.yardCombo.line) : 0
            const barStep = Math.max(Math.ceil(barMax * 10 / 4) / 10, 0.5)
            const lineStep = Math.max(Math.ceil(lineMax * 10 / 4) / 10, 0.5)
            const options = [
                ['parkingDistChart', lightBarOption(this.parkingDist.labels, this.parkingDist.values)],
                ['yardDistChart', lightBarOption(this.yardDist.labels, this.yardDist.values)]
            ]
            // 能力与预约：双系列柱线组合；单系列退化为折线
            if (this.yardCombo.bars.length && this.yardCombo.line.length) {
                options.push(['yardComboChart', lightComboOption(this.yardCombo.labels, this.yardCombo.bars, this.yardCombo.line, [
                    { max: barStep * 4, interval: barStep },
                    { max: lineStep * 4, interval: lineStep }
                ])])
            } else {
                const values = this.yardCombo.bars.length ? this.yardCombo.bars : this.yardCombo.line
                options.push(['yardComboChart', lightLineOption(this.yardCombo.labels, values)])
            }
            options.forEach(([ref, option]) => {
                const el = this.$refs[ref]
                if (!el) return
                const chart = echarts.init(Array.isArray(el) ? el[0] : el)
                chart.setOption(option)
                this.charts.push(chart)
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
