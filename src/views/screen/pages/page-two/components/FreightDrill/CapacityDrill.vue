<template>
    <!-- 运力主体下钻（企业/车辆/船舶/从业人员/区县分布）：界面结构沿用旧版（统计卡/带图例饼图/柱状图/筛选栏/状态胶囊），数据全部来自后端接口 -->
    <div v-loading="loading" class="capacity-drill" :class="{ 'capacity-drill--enterprise': true, 'capacity-drill--district': isDistrictMain }">
        <!-- 二级：档案详情（仅渲染接口行字段，缺失显示 -） -->
        <template v-if="selected">
            <div class="detail-context">
                <div>当前记录：<strong>{{ selectedLabel }}</strong><span>来自 {{ headingTitle }}</span></div>
                <button type="button" @click="backToList">← 返回上级</button>
            </div>
            <EnterpriseDetail v-if="topic === 'enterprise' || topic === 'enterpriseDistrict'" :row="selected" />
            <VehicleDetail v-else-if="topic === 'vehicle'" :row="selected" />
            <ShipDetail v-else-if="topic === 'ship'" :row="selected" />
            <PersonDetail v-else :row="selected" />
        </template>
        <!-- 一级：结构统计 / 带图例饼图 / 区县分布柱状图 + 企业明细列表 -->
        <template v-else>
            <div class="charts">
                <section v-if="chartTitles.stats" class="wide">
                    <h4>{{ chartTitles.stats }} <small>共 {{ dash(formatNumber(statsTotal)) }} {{ unit }}</small></h4>
                    <div v-if="statsItems.length" class="stats"><div v-for="item in statsItems" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ unit }}</small></strong></div></div>
                    <Empty v-else icon-hide auto description="暂无数据" />
                </section>
                <section v-if="chartTitles.pie" class="wide">
                    <h4>{{ chartTitles.pie }}</h4>
                    <div v-if="pieItems.length" class="enterprise-pie">
                        <div ref="pie" class="chart enterprise-pie__chart" />
                        <div class="enterprise-pie__legend"><div v-for="(item, i) in pieItems" :key="item.name"><i :style="{ background: pieColors[i % pieColors.length] }" /><span>{{ item.name }}</span><strong>{{ formatNumber(item.value) }}</strong><em>{{ percent(item.value) }}</em></div></div>
                    </div>
                    <Empty v-else icon-hide auto description="暂无数据" />
                </section>
                <!-- 柱状图为该主题唯一图表区块时占满整行，避免右半留白；无数据显示暂无数据 -->
                <section v-if="chartTitles.bar" class="wide">
                    <h4>{{ chartTitles.bar }}</h4>
                    <div v-if="barItems.length" ref="bar" class="chart" />
                    <Empty v-else icon-hide auto description="暂无数据" />
                </section>
            </div>
            <div class="table-heading"><h4>{{ headingTitle }} <small>共 {{ total == null ? '-' : total }} 条</small></h4><el-button v-if="filteredRows.length" size="mini" type="primary" plain @click="exportRows">导出</el-button></div>
            <div class="filters">
                <label v-for="filter in activeFilters" :key="filter.key">{{ filter.label }}
                    <el-input v-if="filter.type === 'search'" v-model.trim="filterValues[filter.key]" size="mini" clearable :placeholder="filter.placeholder" @keyup.enter.native="applyFilters" @clear="applyFilters" />
                    <el-select v-else v-model="filterValues[filter.key]" size="mini" @change="applyFilters"><el-option v-for="option in filterOptions(filter)" :key="option.value" :label="option.label" :value="option.value" /></el-select>
                </label>
            </div>
            <el-table :data="filteredRows" height="280" size="mini" @row-click="openDetail">
                <el-table-column v-for="(col, i) in listColumns" :key="col.key" :label="col.label" :prop="col.key" :min-width="columnWidths[i]" :align="col.align || 'left'" show-overflow-tooltip>
                    <template slot-scope="scope">
                        <span v-if="col.badge" class="status" :class="pillClass(scope.row[col.key])">{{ dash(scope.row[col.key]) }}</span>
                        <template v-else>{{ dash(scope.row[col.key]) }}</template>
                    </template>
                </el-table-column>
            </el-table>
            <el-pagination v-if="total > pageSize" class="capacity-drill__pagination" layout="prev, pager, next" :current-page="page" :page-size="pageSize" :total="total" @current-change="changePage" />
        </template>
    </div>
</template>
<script>
import * as echarts from 'echarts'
import request from '@/utils/request'
import Empty from '@/components/Empty'
import EnterpriseDetail from './EnterpriseDetail'
import VehicleDetail from './VehicleDetail'
import ShipDetail from './ShipDetail'
import PersonDetail from './PersonDetail'
import { getCapacityIndustries, getCapacityDistricts } from '@/api/screen/freight'
import { getBusinessYear, pickData } from '../../utils'

const dash = value => value == null || value === '' ? '-' : value
const formatNumber = value => value == null || value === '' ? '-' : Number(value).toLocaleString()

const INDUSTRY_LABELS = { road: '道路运输', water: '水路运输', rail: '铁路运输', air: '民航货运', postal: '邮政快递' }
const FORMAT_LABELS = { dangerous: '危险运输企业', container: '涉港集卡企业', normal: '普通货运企业', cold: '冷链运输企业', network: '网络货运企业', ship: '水路货运企业' }
const STATUS_LABELS = { ACTIVE: '正常', INACTIVE: '停用', normal: '正常营运', expired: '已过期' }
const SHIP_TYPE_LABELS = { bulk: '散货船', general: '杂货船', container: '集装箱船', oil: '油船', chemical: '化学品船', other: '其他船型' }
const ROLE_LABELS = { driver: '驾驶员', supercargo: '押运员', loader: '装卸管理人员', safetyManager: '安全管理员', crew: '船员', coach: '教练员', engineer: '工程师', inspector: '检验员' }
const QUALIFICATION_LABELS = { normal: '正常', expiring: '即将到期', expired: '已过期' }
const SAFETY_CODE_LABELS = { green: '绿码', yellow: '黄码', red: '红码' }

// 旧版各主体图表标题；无对应数据接口的旧区块（活跃趋势/排放标准/船型船龄分布/籍贯结构等）不再展示，不编造数据
const CHART_TITLES = {
    enterprise: { pie: '企业分类占比（五类口径）' },
    vehicle: { stats: '分类车辆数量统计', pie: '车辆分类占比（实体口径）' },
    ship: { stats: '船舶运力核心指标' },
    practitioner: { stats: '从业人员分类统计', bar: '分类从业人员对比' },
    enterpriseDistrict: { bar: '按区县货运企业分布' }
}

// 旧版筛选栏结构；搜索与下拉均映射为服务端过滤参数（keyword/regionCode/枚举字段均为接口支持的等值过滤）
const FILTER_GROUPS = {
    enterprise: [
        { key: 'keyword', type: 'search', label: '企业名称', placeholder: '输入企业名称关键词' },
        { key: 'regionCode', type: 'select', label: '所在区县', source: 'regions', first: '全部区县' },
        { key: 'freightFormat', type: 'select', label: '企业类型', options: FORMAT_LABELS, first: '全部类型' },
        { key: 'status', type: 'select', label: '企业状态', options: { ACTIVE: '正常', INACTIVE: '停用' }, first: '全部状态' }
    ],
    vehicle: [
        { key: 'keyword', type: 'search', label: '车牌号', placeholder: '输入车牌号关键词' },
        { key: 'regionCode', type: 'select', label: '所在区县', source: 'regions', first: '全部区县' },
        { key: 'status', type: 'select', label: '车辆状态', options: { normal: '正常', expired: '已过期' }, first: '全部状态' }
    ],
    ship: [
        { key: 'keyword', type: 'search', label: '船名', placeholder: '输入船名关键词' },
        { key: 'regionCode', type: 'select', label: '所在区县', source: 'regions', first: '全部区县' },
        { key: 'shipType', type: 'select', label: '船型', options: SHIP_TYPE_LABELS, first: '全部船型' },
        { key: 'status', type: 'select', label: '船舶状态', options: { normal: '正常', expired: '已过期' }, first: '全部状态' }
    ],
    practitioner: [
        { key: 'keyword', type: 'search', label: '姓名', placeholder: '输入姓名关键词' },
        { key: 'regionCode', type: 'select', label: '所在区县', source: 'regions', first: '全部区县' },
        { key: 'role', type: 'select', label: '从业类型', options: ROLE_LABELS, first: '全部类型' },
        { key: 'qualificationStatus', type: 'select', label: '资格证状态', options: QUALIFICATION_LABELS, first: '全部状态' }
    ]
}

// 各主体档案列表配置：列名与列宽沿用旧版模板；url 为共享档案接口，filters 服务端过滤。
// 企业按区县分布（enterpriseDistrict）复用企业配置：柱状图 + 企业明细列表，点行直接进详情。
const SUBJECTS = {
    enterprise: {
        subjectType: 'enterprise', unit: '家', heading: '货运企业明细',
        url: '/v1/shared/enterprises', filters: { businessType: 'freight' },
        columns: [
            { key: 'name', label: '企业名称', width: 220 },
            { key: 'regionName', label: '所在区县', width: 150 },
            { key: 'industryLabel', label: '企业类型', width: 200 },
            { key: 'vehicleCountText', label: '车辆数', width: 90, align: 'right' },
            { key: 'statusLabel', label: '状态', width: 100, badge: true }
        ]
    },
    vehicle: {
        subjectType: 'vehicle', unit: '辆', heading: '货运车辆明细',
        url: '/v1/shared/assets', filters: { businessType: 'freight', assetType: 'vehicle' },
        columns: [
            { key: 'registrationNo', label: '车牌', width: 140 },
            { key: 'vehicleType', label: '车辆类型', width: 150 },
            { key: 'regionName', label: '所在区县', width: 110 },
            { key: 'capacityText', label: '总质量(吨)', width: 110 },
            { key: 'enterpriseName', label: '所属企业', width: 220 },
            { key: 'statusLabel', label: '状态', width: 90, badge: true }
        ]
    },
    ship: {
        subjectType: 'ship', unit: '艘', heading: '货运船舶明细',
        url: '/v1/shared/assets', filters: { businessType: 'freight', assetType: 'ship' },
        columns: [
            { key: 'name', label: '船名', width: 150 },
            { key: 'shipTypeLabel', label: '船型', width: 120 },
            { key: 'regionName', label: '所在区县', width: 120 },
            { key: 'capacityText', label: '总吨', width: 70 },
            { key: 'ageText', label: '船龄', width: 70 },
            { key: 'enterpriseName', label: '所属企业', width: 220 },
            { key: 'statusLabel', label: '状态', width: 90, badge: true }
        ]
    },
    practitioner: {
        subjectType: 'practitioner', unit: '人', heading: '从业人员明细',
        url: '/v1/shared/practitioners', filters: { businessType: 'freight' },
        columns: [
            { key: 'name', label: '姓名', width: 120 },
            { key: 'enterpriseName', label: '所属企业', width: 200 },
            { key: 'roleLabel', label: '从业类型', width: 130 },
            { key: 'regionName', label: '所在区县', width: 110 },
            { key: 'qualificationLabel', label: '资格证状态', width: 110, badge: true },
            { key: 'safetyCodeLabel', label: '安全码', width: 100, badge: true }
        ]
    }
}

export default {
    name: 'CapacityDrill',
    components: { EnterpriseDetail, VehicleDetail, ShipDetail, PersonDetail, Empty },
    props: { topic: { type: String, required: true }},
    data() { return { rows: [], total: null, page: 1, pageSize: 20, selected: null, enterpriseNames: {}, statsItems: [], statsTotal: null, pieItems: [], barItems: [], barTotal: null, charts: [], regionOptions: [], filterValues: {}, loading: false } },
    computed: {
        isDistrictMain() { return this.topic === 'enterpriseDistrict' },
        config() { return SUBJECTS[this.topic] || SUBJECTS.enterprise },
        unit() { return this.config.unit || '' },
        headingTitle() { return this.config.heading },
        chartTitles() { return CHART_TITLES[this.topic] || {} },
        activeFilters() { return FILTER_GROUPS[this.topic] || FILTER_GROUPS.enterprise },
        selectedLabel() { return dash(this.selected && (this.selected.name || this.selected.registrationNo)) },
        pieColors: () => ['#3284f8', '#2166cc', '#06a9bb', '#6664ef', '#4487f7', '#50bf75'],
        barColors: () => ['#3284f8', '#ff9f36', '#20b99c', '#8d6cf5', '#68b2fa'],
        listColumns() { return this.config.columns || [] },
        columnWidths() { return this.listColumns.map(col => col.width) },
        filteredRows() { return this.rows }
    },
    mounted() {
        this.resetFilters()
        this.fetchEnterpriseNames()
        this.load()
    },
    beforeDestroy() { this.disposeCharts() },
    methods: {
        dash,
        formatNumber,
        pillClass(value) {
            if (value === '正常' || value === '绿码' || value === '正常营运') return ''
            if (value === '即将到期' || value === '黄码') return 'warn'
            return 'busy'
        },
        percent(value) {
            if (value == null || this.pieItems.some(item => item.value == null)) return '-'
            const total = this.pieItems.reduce((sum, item) => sum + item.value, 0)
            return total ? (value / total * 100).toFixed(1) + '%' : '-'
        },
        filterOptions(filter) {
            const list = filter.source === 'regions'
                ? this.regionOptions.map(item => ({ value: item.code, label: item.name }))
                : Object.entries(filter.options || {}).map(([value, label]) => ({ value, label }))
            return [{ value: '', label: filter.first }].concat(list)
        },
        resetFilters() {
            const values = {}
            this.activeFilters.forEach(filter => { values[filter.key] = '' })
            this.filterValues = values
        },
        // 筛选变更：下拉与搜索均转为服务端参数重新查询
        applyFilters() {
            this.page = 1
            this.loadList()
        },
        // 所属企业名称映射：档案行只带 enterpriseId，尽力用企业列表前 100 条翻译，翻译不到回退原值
        fetchEnterpriseNames() {
            request({ url: '/v1/shared/enterprises', method: 'get', params: { page: 1, pageSize: 100 }}).then(res => {
                const names = {}
                const rows = res && res.data && res.data.list
                if (Array.isArray(rows)) rows.forEach(row => { if (row.id && row.name) names[String(row.id)] = row.name })
                this.enterpriseNames = names
                this.rows = this.rows.map(row => this.mapRow(row))
            }).catch(() => {})
        },
        shipAge(builtOn) {
            if (!builtOn) return null
            const built = new Date(String(builtOn).replace(/-/g, '/'))
            if (Number.isNaN(built.getTime())) return null
            const years = Math.max(Math.floor((Date.now() - built.getTime()) / (365.25 * 24 * 3600 * 1000)), 0)
            return years + '年'
        },
        mapRow(row) {
            const industry = row.freightFormat || row.industryCode
            return {
                ...row,
                industryLabel: dash(FORMAT_LABELS[industry] || INDUSTRY_LABELS[industry] || industry),
                statusLabel: dash(STATUS_LABELS[row.status] || row.status),
                roleLabel: dash(ROLE_LABELS[row.role] || row.role),
                qualificationLabel: dash(QUALIFICATION_LABELS[row.qualificationStatus] || row.qualificationStatus),
                safetyCodeLabel: dash(SAFETY_CODE_LABELS[row.safetyCode] || row.safetyCode),
                shipTypeLabel: dash(SHIP_TYPE_LABELS[row.shipType] || row.shipType),
                enterpriseName: row.enterpriseName || this.enterpriseNames[String(row.enterpriseId)] || dash(row.enterpriseId),
                capacityText: row.capacity == null ? '-' : formatNumber(row.capacity),
                ageText: dash(this.shipAge(row.builtOn)),
                // 档案接口无企业车辆数字段，旧版该列为编造值，现按缺失展示
                vehicleCountText: '-'
            }
        },
        load() {
            this.selected = null
            this.page = 1
            this.resetFilters()
            const year = getBusinessYear()
            const subjectType = this.config.subjectType
            this.loading = true
            Promise.all([
                // 区县分布主题没有统计卡/饼图区块，跳过业态聚合查询
                this.chartTitles.stats || this.chartTitles.pie
                    ? getCapacityIndustries({ year, subjectType }).then(res => pickData(res)).catch(err => { console.warn('[物畅其流] 业态结构查询失败', err); return null })
                    : Promise.resolve(null),
                getCapacityDistricts({ year, subjectType }).then(res => pickData(res)).catch(err => { console.warn('[物畅其流] 区县分布查询失败', err); return null })
            ]).then(([industries, districts]) => {
                const items = (industries && industries.items) || []
                this.statsItems = (this.chartTitles.stats ? items : []).map(item => ({ label: dash(item.name), value: formatNumber(item.value) }))
                this.statsTotal = industries && industries.total
                this.pieItems = (this.chartTitles.pie ? items : []).map(item => ({ name: dash(item.name), value: item.value != null && item.value !== '' && Number.isFinite(Number(item.value)) ? Number(item.value) : null }))
                this.barItems = ((districts && districts.items) || []).filter(item => item.value != null && item.value !== '' && Number.isFinite(Number(item.value))).map(item => ({ name: dash(item.name), value: Number(item.value) }))
                this.barTotal = districts && districts.total
                this.regionOptions = ((districts && districts.items) || []).filter(item => item.code)
            }).finally(() => { this.loading = false; this.drawCharts() })
            this.loadList()
        },
        loadList() {
            const params = { page: this.page, pageSize: this.pageSize, ...(this.config.filters || {}) }
            this.activeFilters.forEach(filter => {
                const value = this.filterValues[filter.key]
                if (value) params[filter.key] = value
            })
            return request({ url: this.config.url, method: 'get', params }).then(res => {
                const data = res && res.data || {}
                this.rows = (data.list || []).map(row => this.mapRow(row))
                this.total = data.total != null ? data.total : this.rows.length
            }).catch(err => { this.rows = []; this.total = null; console.warn('[物畅其流] 档案明细查询失败', err) })
        },
        changePage(page) { this.page = page; this.loadList() },
        openDetail(row) { this.selected = row; this.disposeCharts(); this.$emit('detail-change', true) },
        backToList() { this.selected = null; this.$emit('detail-change', false) },
        exportRows() {
            const escape = value => '"' + String(value == null ? '' : value).replace(/"/g, '""').replace(/\r?\n/g, ' ') + '"'
            const csv = [this.listColumns.map(col => col.label), ...this.filteredRows.map(row => this.listColumns.map(col => dash(row[col.key])))].map(row => row.map(escape).join(',')).join('\r\n')
            const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
            const link = document.createElement('a'); link.href = url; link.download = this.headingTitle + '.csv'; link.click(); URL.revokeObjectURL(url)
        },
        disposeCharts() { this.charts.forEach(chart => chart.dispose()); this.charts = [] },
        drawCharts() {
            this.$nextTick(() => {
                this.disposeCharts()
                const total = this.pieItems.some(item => item.value == null) ? null : this.pieItems.reduce((sum, item) => sum + item.value, 0)
                if (this.$refs.pie && this.pieItems.length) {
                    const pie = echarts.init(this.$refs.pie)
                    this.charts.push(pie)
                    pie.setOption({
                        color: this.pieColors,
                        title: { text: total == null ? '-' : total.toLocaleString(), subtext: '合计', left: 'center', top: '40%', textStyle: { color: '#15243d', fontSize: 22 }, subtextStyle: { color: '#8ca0bb' }, itemGap: 4 },
                        tooltip: { trigger: 'item' },
                        series: [{ type: 'pie', radius: ['55%', '78%'], label: { show: false }, labelLine: { show: false }, data: this.pieItems }]
                    })
                }
                if (this.$refs.bar && this.barItems.length && this.chartTitles.bar) {
                    const bar = echarts.init(this.$refs.bar)
                    this.charts.push(bar)
                    bar.setOption({
                        color: this.barColors,
                        tooltip: { trigger: 'axis' },
                        legend: { bottom: 0, type: 'scroll' },
                        grid: { left: 55, right: 20, top: 20, bottom: 55 },
                        xAxis: { type: 'category', data: this.barItems.map(item => item.name), axisLabel: { interval: 0, rotate: 0 }},
                        yAxis: { type: 'value' },
                        series: [{ type: 'bar', barMaxWidth: 24, data: this.barItems.map(item => item.value) }]
                    })
                }
            })
        }
    }
}
</script>
<style lang="scss" scoped>
.capacity-drill { color: #304769; .analysis { line-height: 1.7; color: #6d809b; font-size: 13px; } h4 { margin: 12px 0; color: #294770; } h4 small { color: #8ca0b9; font-weight: normal; } &__pagination { text-align: right; margin-top: 12px; } ::v-deep .el-table__row { cursor: pointer; } }
.charts { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; section { background: #f6faff; border: 1px solid #e2edfb; border-radius: 6px; padding: 4px 12px; min-width: 0; } .wide { grid-column: 1 / -1; } }
.chart { height: 220px; } .stats { display: flex; flex-wrap: wrap; gap: 10px; padding-bottom: 10px; div { flex: 1; min-width: 120px; background: white; padding: 12px; } span, strong { display: block; } span { font-size: 12px; color: #8193ab; } strong { color: #2e80f6; font-size: 20px; margin-top: 7px; } small { font-size: 12px; margin-left: 4px; } }
.filters { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 12px; label { display: flex; align-items: center; gap: 5px; font-size: 12px; } .el-input, .el-select { width: 130px; } }
.detail-context { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 0 0 12px; color: #8da4c3; font-size: 12px; strong { color: #496587; font-weight: 600; } span { margin-left: 10px; } button { padding: 4px 10px; border: 0; background: transparent; color: #2e80f6; cursor: pointer; white-space: nowrap; } }
.table-heading { display: flex; align-items: center; justify-content: space-between; }
.capacity-drill--enterprise {
    .charts section { background: #fff; border-color: #d7e5f9; }
    .stats div { background: #f0f6ff; border: 1px solid #bbd4ff; border-radius: 4px; }
    .stats strong { color: #1c2e49; }
    h4::before { content: ''; display: inline-block; width: 3px; height: 14px; background: #3988ff; margin-right: 8px; vertical-align: -2px; }
    .filters { padding: 10px; margin: 0; border: 1px solid #e3edfa; border-bottom: 0; background: #fff; }
    ::v-deep .el-table th { background: #f5f9ff !important; color: #849cbd; border-bottom: 1px solid #d5e4f8; }
    ::v-deep .el-table td.el-table__cell { border-bottom: 1px solid #edf2f9; }
}
.capacity-drill--district .chart { height: 320px; }
.enterprise-pie { display: flex; align-items: center; min-height: 280px; }
.enterprise-pie__chart { width: 55%; height: 260px; }
.enterprise-pie__legend { flex: 1; padding: 0 20px; font-size: 12px; div { display: flex; align-items: center; gap: 7px; margin: 12px 0; } i { width: 9px; height: 9px; border-radius: 2px; } span { flex: 1; } strong { color: #253752; font-weight: normal; } em { color: #879dbb; width: 45px; text-align: right; font-style: normal; } }
.status { color: #10a778; background: #e8f7f1; border-radius: 10px; padding: 2px 9px; &.busy { color: #8295ad; background: #eff3f8; } &.warn { color: #d98221; background: #fff1df; } }
</style>
