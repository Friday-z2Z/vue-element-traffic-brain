<template>
    <!-- 运力主体下钻（企业/车辆/船舶/从业人员/区县分布）：列表与图表全部来自后端接口 -->
    <div v-loading="loading" class="capacity-drill">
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
        <!-- enterpriseDistrict 二级：所选区县的企业明细列表 -->
        <template v-else-if="district">
            <div class="detail-context">
                <div>当前区县：<strong>{{ district.name }}</strong><span>来自 {{ headingTitle }}</span></div>
                <button type="button" @click="backToDistricts">← 返回上级</button>
            </div>
            <div class="table-heading"><h4>{{ district.name }}货运企业明细 <small>共 {{ total == null ? '-' : total }} 条</small></h4></div>
            <div class="filters"><label>关键词 <el-input v-model.trim="keyword" size="mini" clearable placeholder="筛选当前页" /></label></div>
            <el-table :data="filteredRows" height="280" size="mini" @row-click="openDetail">
                <el-table-column v-for="col in tableColumns" :key="col.key" :label="col.label" :prop="col.key" :min-width="col.width" show-overflow-tooltip>
                    <template slot-scope="scope">{{ dash(scope.row[col.key]) }}</template>
                </el-table-column>
            </el-table>
            <el-pagination v-if="total > pageSize" class="capacity-drill__pagination" layout="prev, pager, next" :current-page="page" :page-size="pageSize" :total="total" @current-change="changePage" />
        </template>
        <!-- 一级：结构统计 + 业态/区县图表 + 明细列表 -->
        <template v-else>
            <div class="charts">
                <section v-if="statsItems.length" class="wide">
                    <h4>{{ statsTitle }} <small>共 {{ dash(formatNumber(statsTotal)) }} {{ unit }}</small></h4>
                    <div class="stats"><div v-for="item in statsItems" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ unit }}</small></strong></div></div>
                </section>
                <section v-if="pieItems.length"><h4>{{ statsTitle }}</h4><div ref="pie" class="chart" /></section>
                <section v-if="barItems.length"><h4>区县分布 <small>共 {{ dash(formatNumber(barTotal)) }} {{ unit }}</small></h4><div ref="bar" class="chart" /></section>
            </div>
            <div class="table-heading"><h4>{{ headingTitle }} <small>共 {{ total == null ? '-' : total }} 条</small></h4><el-button v-if="filteredRows.length" size="mini" type="primary" plain @click="exportRows">导出</el-button></div>
            <div class="filters"><label>关键词 <el-input v-model.trim="keyword" size="mini" clearable placeholder="筛选当前页" /></label></div>
            <el-table :data="filteredRows" height="280" size="mini" @row-click="rowClick">
                <el-table-column v-for="col in tableColumns" :key="col.key" :label="col.label" :prop="col.key" :min-width="col.width" show-overflow-tooltip>
                    <template slot-scope="scope">
                        <span v-if="col.badge" class="status" :class="{ busy: scope.row[col.key] === '停用' || scope.row[col.key] === '异常' }">{{ dash(scope.row[col.key]) }}</span>
                        <template v-else>{{ dash(scope.row[col.key]) }}</template>
                    </template>
                </el-table-column>
            </el-table>
            <el-pagination v-if="!isDistrictMain && total > pageSize" class="capacity-drill__pagination" layout="prev, pager, next" :current-page="page" :page-size="pageSize" :total="total" @current-change="changePage" />
        </template>
    </div>
</template>
<script>
import * as echarts from 'echarts'
import request from '@/utils/request'
import EnterpriseDetail from './EnterpriseDetail'
import VehicleDetail from './VehicleDetail'
import ShipDetail from './ShipDetail'
import PersonDetail from './PersonDetail'
import { getCapacityIndustries, getCapacityDistricts } from '@/api/screen/freight'
import { getBusinessYear, pickData } from '../../utils'

const dash = value => value == null || value === '' ? '-' : value
const formatNumber = value => value == null || value === '' ? '-' : Number(value).toLocaleString()

const INDUSTRY_LABELS = { road: '道路运输', water: '水路运输', dangerous: '危险运输', container: '涉港集卡', normal: '普通货运', cold: '冷链运输', network: '网络货运', ship: '船舶运输', port: '涉港业务', air: '民航货运', postal: '邮政快递' }
const STATUS_LABELS = { ACTIVE: '正常', INACTIVE: '停用', normal: '正常', abnormal: '异常' }
const ROLE_LABELS = { driver: '驾驶员', escort: '押运员', loader: '装卸管理人员', safety: '安全管理员', crew: '船员' }

// 各主体档案列表配置：url 为共享档案接口，filters 服务端过滤（businessType/assetType/regionCode 均已验证生效）
const SUBJECTS = {
    enterprise: {
        subjectType: 'enterprise', unit: '家', heading: '货运企业明细',
        url: '/v1/shared/enterprises', filters: { businessType: 'freight' },
        columns: [
            { key: 'name', label: '企业名称', width: 220 },
            { key: 'regionName', label: '所在区县', width: 130 },
            { key: 'industryLabel', label: '企业业态', width: 130 },
            { key: 'registeredOn', label: '注册日期', width: 110 },
            { key: 'statusLabel', label: '状态', width: 90, badge: true }
        ]
    },
    vehicle: {
        subjectType: 'vehicle', unit: '辆', heading: '货运车辆明细',
        url: '/v1/shared/assets', filters: { businessType: 'freight', assetType: 'vehicle' },
        columns: [
            { key: 'registrationNo', label: '车牌号', width: 140 },
            { key: 'vehicleType', label: '车辆类型', width: 140 },
            { key: 'regionName', label: '所在区县', width: 120 },
            { key: 'capacityText', label: '核定载质量（吨）', width: 140 },
            { key: 'enterpriseName', label: '所属企业', width: 200 },
            { key: 'statusLabel', label: '状态', width: 90, badge: true }
        ]
    },
    ship: {
        subjectType: 'ship', unit: '艘', heading: '货运船舶明细',
        url: '/v1/shared/assets', filters: { businessType: 'freight', assetType: 'ship' },
        columns: [
            { key: 'name', label: '船名', width: 150 },
            { key: 'vehicleType', label: '船型', width: 130 },
            { key: 'regionName', label: '所在区县', width: 120 },
            { key: 'capacityText', label: '总吨', width: 100 },
            { key: 'enterpriseName', label: '所属企业', width: 200 },
            { key: 'statusLabel', label: '状态', width: 90, badge: true }
        ]
    },
    practitioner: {
        subjectType: 'practitioner', unit: '人', heading: '从业人员明细',
        url: '/v1/shared/practitioners', filters: { businessType: 'freight' },
        columns: [
            { key: 'name', label: '姓名', width: 120 },
            { key: 'enterpriseName', label: '所属企业', width: 200 },
            { key: 'roleLabel', label: '从业类型', width: 120 },
            { key: 'regionName', label: '所在区县', width: 120 },
            { key: 'qualificationLabel', label: '资格证状态', width: 110, badge: true },
            { key: 'safetyCode', label: '安全码', width: 100 }
        ]
    }
}

export default {
    name: 'CapacityDrill',
    components: { EnterpriseDetail, VehicleDetail, ShipDetail, PersonDetail },
    props: { topic: { type: String, required: true }},
    data() { return { rows: [], total: null, page: 1, pageSize: 20, keyword: '', selected: null, district: null, enterpriseNames: {}, statsItems: [], statsTotal: null, pieItems: [], barItems: [], barTotal: null, charts: [], loading: false } },
    computed: {
        isDistrictMain() { return this.topic === 'enterpriseDistrict' },
        config() { return this.isDistrictMain ? SUBJECTS.enterprise : SUBJECTS[this.topic] || {} },
        unit() { return this.isDistrictMain ? '家' : (this.config.unit || '') },
        headingTitle() { return this.isDistrictMain ? '区县企业分布' : this.config.heading },
        statsTitle() { return this.isDistrictMain ? '企业业态结构' : (this.config.heading || '').replace('明细', '结构') },
        selectedLabel() { return dash(this.selected && (this.selected.name || this.selected.registrationNo)) },
        // 一级视图表格：区县分布主题展示区县汇总行，其余主题展示档案明细行
        tableColumns() {
            if (this.isDistrictMain) return [{ key: 'name', label: '区县', width: 200 }, { key: 'value', label: '企业数', width: 120 }, { key: 'share', label: '占比（%）', width: 110 }]
            return this.config.columns || []
        },
        filteredRows() {
            if (!this.keyword) return this.rows
            const keyword = this.keyword.toLowerCase()
            const fields = ['name', 'registrationNo', 'enterpriseName', 'regionName']
            return this.rows.filter(row => fields.some(field => String(row[field] || '').toLowerCase().includes(keyword)))
        }
    },
    mounted() {
        this.fetchEnterpriseNames()
        this.load()
    },
    beforeDestroy() { this.disposeCharts() },
    methods: {
        dash,
        formatNumber,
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
        mapRow(row) {
            const industry = row.freightFormat || row.industryCode
            return {
                ...row,
                industryLabel: dash(INDUSTRY_LABELS[industry] || industry),
                statusLabel: dash(STATUS_LABELS[row.status] || row.status),
                roleLabel: dash(ROLE_LABELS[row.role] || row.role),
                qualificationLabel: dash(STATUS_LABELS[row.qualificationStatus] || row.qualificationStatus),
                safetyCode: dash(row.safetyCode),
                enterpriseName: row.enterpriseName || this.enterpriseNames[String(row.enterpriseId)] || dash(row.enterpriseId),
                capacityText: row.capacity == null ? '-' : formatNumber(row.capacity)
            }
        },
        load() {
            this.keyword = ''
            this.selected = null
            this.district = null
            this.page = 1
            const year = getBusinessYear()
            const subjectType = this.config.subjectType
            if (this.isDistrictMain) {
                // 区县分布主题：取区县汇总；明细走点击区县后按 regionCode 过滤的企业列表
                this.loading = true
                getCapacityDistricts({ year, subjectType }).then(res => {
                    const data = pickData(res) || {}
                    this.barItems = (data.items || []).map(item => ({ name: dash(item.name), value: Number(item.value) || 0 }))
                    this.barTotal = data.total
                    this.rows = (data.items || []).map(item => ({ name: dash(item.name), value: formatNumber(item.value), share: item.share == null ? '-' : item.share, code: item.code }))
                    this.total = data.total != null ? data.total : this.rows.length
                }).catch(err => { this.barItems = []; this.rows = []; this.total = null; console.warn('[物畅其流] 区县分布查询失败', err) }).finally(() => { this.loading = false; this.drawCharts() })
                return
            }
            this.loading = true
            Promise.all([
                getCapacityIndustries({ year, subjectType }).then(res => pickData(res)).catch(err => { console.warn('[物畅其流] 业态结构查询失败', err); return null }),
                getCapacityDistricts({ year, subjectType }).then(res => pickData(res)).catch(err => { console.warn('[物畅其流] 区县分布查询失败', err); return null })
            ]).then(([industries, districts]) => {
                const items = (industries && industries.items) || []
                this.statsItems = items.map(item => ({ label: dash(item.name), value: formatNumber(item.value) }))
                this.statsTotal = industries && industries.total
                this.pieItems = items.map(item => ({ name: dash(item.name), value: Number(item.value) || 0 }))
                this.barItems = ((districts && districts.items) || []).map(item => ({ name: dash(item.name), value: Number(item.value) || 0 }))
                this.barTotal = districts && districts.total
            }).finally(() => { this.loading = false; this.drawCharts() })
            this.loadList()
        },
        loadList() {
            const params = { page: this.page, pageSize: this.pageSize, ...(this.config.filters || {}) }
            if (this.district && this.district.code) params.regionCode = this.district.code
            return request({ url: this.config.url, method: 'get', params }).then(res => {
                const data = res && res.data || {}
                this.rows = (data.list || []).map(row => this.mapRow(row))
                this.total = data.total != null ? data.total : this.rows.length
            }).catch(err => { this.rows = []; this.total = null; console.warn('[物畅其流] 档案明细查询失败', err) })
        },
        changePage(page) { this.page = page; this.loadList() },
        // 一级表格行点击：区县分布主题进入该区县企业列表，其余主题打开档案详情
        rowClick(row) {
            if (this.isDistrictMain) { this.district = row; this.page = 1; this.keyword = ''; this.loadList() } else this.openDetail(row)
        },
        openDetail(row) { this.selected = row; this.disposeCharts(); this.$emit('detail-change', true) },
        backToList() { this.selected = null; this.$emit('detail-change', false) },
        backToDistricts() { this.district = null; this.page = 1; this.keyword = '' },
        exportRows() {
            const escape = value => '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"'
            const csv = [this.tableColumns.map(col => col.label), ...this.filteredRows.map(row => this.tableColumns.map(col => dash(row[col.key])))].map(row => row.map(escape).join(',')).join('\r\n')
            const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
            const link = document.createElement('a'); link.href = url; link.download = this.headingTitle + '.csv'; link.click(); URL.revokeObjectURL(url)
        },
        disposeCharts() { this.charts.forEach(chart => chart.dispose()); this.charts = [] },
        drawCharts() {
            this.$nextTick(() => {
                this.disposeCharts()
                if (this.$refs.pie && this.pieItems.length) {
                    const pie = echarts.init(this.$refs.pie)
                    this.charts.push(pie)
                    pie.setOption({ tooltip: { trigger: 'item' }, legend: { bottom: 0, type: 'scroll' }, series: [{ type: 'pie', radius: ['42%', '70%'], data: this.pieItems }] })
                }
                if (this.$refs.bar && this.barItems.length) {
                    const bar = echarts.init(this.$refs.bar)
                    this.charts.push(bar)
                    bar.setOption({
                        tooltip: { trigger: 'axis' },
                        grid: { left: 55, right: 20, top: 20, bottom: 55 },
                        xAxis: { type: 'category', data: this.barItems.map(item => item.name), axisLabel: { interval: 0, rotate: 20 }},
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
.capacity-drill { color: #304769; h4 { margin: 12px 0; color: #294770; } h4 small { color: #8ca0b9; font-weight: normal; } &__pagination { text-align: right; margin-top: 12px; } ::v-deep .el-table__row { cursor: pointer; } }
.charts { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; section { background: #f6faff; border: 1px solid #e2edfb; border-radius: 6px; padding: 4px 12px; min-width: 0; } .wide { grid-column: 1 / -1; } }
.chart { height: 220px; } .stats { display: flex; flex-wrap: wrap; gap: 10px; padding-bottom: 10px; div { flex: 1; min-width: 120px; background: white; padding: 12px; } span, strong { display: block; } span { font-size: 12px; color: #8193ab; } strong { color: #2e80f6; font-size: 20px; margin-top: 7px; } small { font-size: 12px; margin-left: 4px; } }
.filters { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 12px; label { display: flex; align-items: center; gap: 5px; font-size: 12px; } .el-input { width: 170px; } }
.detail-context { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 0 0 12px; color: #8da4c3; font-size: 12px; strong { color: #496587; font-weight: 600; } span { margin-left: 10px; } button { padding: 4px 10px; border: 0; background: transparent; color: #2e80f6; cursor: pointer; white-space: nowrap; } }
.table-heading { display: flex; align-items: center; justify-content: space-between; }
.status { color: #10a778; background: #e8f7f1; border-radius: 10px; padding: 2px 9px; &.busy { color: #8295ad; background: #eff3f8; } }
</style>
