<template>
    <div v-if="innerVisible" class="screen-dialog" @click.self="closeDialog">
        <div class="screen-dialog__card" style="width: 1180px" role="dialog" aria-modal="true">
            <div class="screen-dialog__frame">
                <div class="screen-dialog__box">
                    <div class="screen-dialog__header">
                        <div class="screen-dialog__icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path d="M12 3 3 8l9 5 9-5Z" fill="currentColor" opacity="0.95" />
                                <path d="m3 12 9 5 9-5M3 16l9 5 9-5" stroke="currentColor" stroke-width="1.6" fill="none" />
                            </svg>
                        </div>
                        <div class="screen-dialog__titles">
                            <div class="screen-dialog__title">{{ dialogTitle }}</div>
                            <div class="screen-dialog__subtitle">{{ dialogSubtitle }}</div>
                        </div>
                        <button type="button" class="screen-dialog__close" aria-label="关闭" @click="closeDialog">
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                <path d="m3 3 10 10M13 3 3 13" stroke="currentColor" stroke-width="1.8" />
                            </svg>
                        </button>
                    </div>
                    <div class="screen-dialog__body">
                        <div v-if="initialized" class="logistics-drill">
                            <template v-if="detailRow">
                                <button type="button" class="logistics-drill__back" @click="backToList">
                                    <i class="el-icon-arrow-left" />返回上一级
                                </button>
                                <div class="logistics-drill__detail-name">{{ detailName }}</div>
                                <div class="logistics-drill__stats">
                                    <div v-for="item in detailStats" :key="item.label" class="logistics-drill__stat">
                                        <span>{{ item.label }}</span>
                                        <strong>{{ item.value }}<em>{{ item.unit }}</em></strong>
                                    </div>
                                </div>
                                <section class="logistics-drill__card is-full">
                                    <h3>基础信息</h3>
                                    <div class="logistics-drill__kv">
                                        <div v-for="item in detailFields" :key="item.label">
                                            <span>{{ item.label }}</span><strong :title="item.value">{{ item.value }}</strong>
                                        </div>
                                    </div>
                                </section>
                                <div class="logistics-drill__grid">
                                    <section class="logistics-drill__card is-full">
                                        <h3>{{ detailConfig.chart }}</h3>
                                        <Empty auto image-size="0px" description="暂无数据" />
                                    </section>
                                    <section v-for="table in detailConfig.tables" :key="table.title" class="logistics-drill__card is-full">
                                        <h3>{{ table.title }}</h3>
                                        <DrillTable :columns="table.cols" :rows="[]" />
                                    </section>
                                </div>
                            </template>

                            <template v-else>
                                <ScreenSegmenter
                                    v-if="tabs.length > 1"
                                    v-model="activeTab"
                                    class="logistics-drill__tabs"
                                    :options="tabs"
                                    variant="flat"
                                    block
                                />
                                <div v-if="view.analysis" class="logistics-drill__analysis">{{ view.analysis }}</div>
                                <div v-if="view.stats.length" class="logistics-drill__stats">
                                    <div v-for="item in view.stats" :key="item.label" class="logistics-drill__stat">
                                        <span>{{ item.label }}</span>
                                        <strong>{{ item.value }}<em>{{ item.unit }}</em></strong>
                                    </div>
                                </div>

                                <div class="logistics-drill__grid">
                                    <section
                                        v-for="chart in view.charts"
                                        :key="chart.title"
                                        class="logistics-drill__card"
                                        :class="{ 'is-full': view.charts.length === 1 }"
                                    >
                                        <h3>{{ chart.title }}</h3>
                                        <DrillChart v-if="chartHasData(chart)" :config="chart" />
                                        <Empty v-else auto image-size="0px" description="暂无数据" />
                                    </section>
                                </div>

                                <section v-if="kind === 'facility' && facilityConfig.table" class="logistics-drill__card is-full logistics-drill__table-card">
                                    <div class="logistics-drill__card-head">
                                        <h3>{{ facilityConfig.table.title }}</h3>
                                        <span>符合条件 <strong>{{ filteredFacilityRows.length }}</strong> 个</span>
                                    </div>
                                    <div class="logistics-drill__filters">
                                        <el-input
                                            v-model="filters.keyword"
                                            :placeholder="`请输入${facilityConfig.table.name}关键词`"
                                            prefix-icon="el-icon-search"
                                            clearable
                                            @keyup.enter.native="refreshFacilities"
                                            @clear="refreshFacilities"
                                        />
                                        <el-select v-model="filters.region" placeholder="全部区县" popper-class="screen-select-dropdown" @change="refreshFacilities">
                                            <el-option label="全部区县" value="" />
                                            <el-option v-for="item in regionOptions" :key="item.value" :label="item.label" :value="item.value" />
                                        </el-select>
                                        <el-select v-model="filters.cargo" placeholder="全部货种" popper-class="screen-select-dropdown" @change="facilityPage = 1">
                                            <el-option label="全部货种" value="" />
                                            <el-option v-for="item in cargoOptions" :key="item" :label="item" :value="item" />
                                        </el-select>
                                        <el-select v-model="filters.volume" placeholder="全部运输量" popper-class="screen-select-dropdown" @change="facilityPage = 1">
                                            <el-option v-for="item in volumeBands" :key="item.value" :label="item.label" :value="item.value" />
                                        </el-select>
                                        <el-select v-if="facilityConfig.table.enterprise" v-model="filters.enterprise" placeholder="全部企业" popper-class="screen-select-dropdown" @change="facilityPage = 1">
                                            <el-option label="全部企业" value="" />
                                            <el-option v-for="item in enterpriseOptions" :key="item" :label="item" :value="item" />
                                        </el-select>
                                        <button type="button" class="logistics-drill__button" @click="refreshFacilities">查询</button>
                                        <button type="button" class="logistics-drill__button is-plain" @click="resetFacilityFilters">重置</button>
                                        <button type="button" class="logistics-drill__button is-plain" @click="exportFacilities">导出</button>
                                    </div>
                                    <DrillTable
                                        :columns="facilityColumns"
                                        :rows="pagedFacilityRows"
                                        clickable
                                        @row-click="openFacilityDetail"
                                    />
                                    <div class="logistics-drill__pagination">
                                        <span>共 {{ filteredFacilityRows.length }} 条</span>
                                        <el-pagination
                                            :current-page.sync="facilityPage"
                                            :page-size="facilityPageSize"
                                            :total="filteredFacilityRows.length"
                                            layout="prev, pager, next"
                                            @current-change="facilityPage = $event"
                                        />
                                    </div>
                                </section>

                                <section v-for="table in view.tables" :key="table.title" class="logistics-drill__card is-full logistics-drill__table-card">
                                    <div class="logistics-drill__card-head">
                                        <h3>{{ table.title }}</h3>
                                        <span>共 {{ table.rows.length }} 条</span>
                                    </div>
                                    <DrillTable
                                        :columns="table.cols"
                                        :rows="table.rows"
                                        :clickable="table.rows.length > 0"
                                        @row-click="row => openTableDetail(table, row)"
                                    />
                                </section>
                            </template>
                        </div>
                        <div v-else v-loading="true" class="logistics-drill logistics-drill--loading" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { ScreenSegmenter } from '@/views/screen/components'
import Empty from '@/components/Empty'
import '@/views/screen/components/Dialog/index.scss'
import {
    getFacilitiesOverview, getFacilities, getFacilitiesDistricts,
    getFreightVolumes, getFreightTurnovers, getCargoFlowsOverview
} from '@/api/screen/freight'
import {
    ensureRegions, ensureOrganizations, optionStore
} from '@/views/screen/pages/page-one/components/ProjectOnline/optionStore'
import { formatNumberOrDash, getBusinessYear, hasValue, missText, pickData, toNum } from '../../../../utils'
import DrillChart from './DrillChart'
import DrillTable from './DrillTable'
import {
    FACILITY_CONFIG, DISTRICT_TABS, VOLUME_TABS, TURNOVER_TABS,
    CARGO_TABLES, DETAIL_CONFIG, EMPTY_STATS
} from './config'

const KIND_TITLES = { volume: '货运量分析', turnover: '周转量分析', cargo: '货运分析', district: '各区县场站占比情况' }
const STATUS_TEXT = { normal: '正常运营', maintenance: '维护中' }
const ANNUAL_MODES = {
    volume: [['road', '公路', '#7c6cf5'], ['water', '水路', '#35c2a1'], ['rail', '铁路', '#f0555f'], ['air', '航空', '#38c3d6']],
    turnover: [['road', '公路', '#7c6cf5'], ['water', '水路', '#35c2a1']]
}

function display(value, unit = '') {
    if (!hasValue(value)) return '-'
    const text = typeof value === 'number' ? value.toLocaleString('zh-CN') : String(value)
    return unit ? `${text} ${unit}` : text
}

function annualChart(data, kind) {
    const series = (data && data.series) || {}
    const years = Object.keys(series).sort()
    return {
        kind: 'line',
        title: kind === 'volume' ? '各运输方式年度货运量对比' : '公路/水路年度周转量对比',
        x: years,
        unit: (data && data.unit) || (kind === 'volume' ? '万吨' : '亿吨公里'),
        series: (ANNUAL_MODES[kind] || []).map(([key, name, color]) => ({
            name,
            color,
            data: years.map(year => {
                const value = series[year] && hasValue(series[year][key]) ? series[year][key] : series[year] && series[year][name]
                return hasValue(value) ? toNum(value, null) : null
            })
        })).filter(item => item.data.some(hasValue))
    }
}

function transportSeries(source, labels, kind, year) {
    return (ANNUAL_MODES[kind] || []).map(([key, name, color]) => ({
        name,
        color,
        data: labels.map(label => {
            const period = source[label] || {}
            const item = year ? (period[String(year)] || {}) : period
            const value = hasValue(item[key]) ? item[key] : item[name]
            return hasValue(value) ? toNum(value, null) : null
        })
    })).filter(item => item.data.some(hasValue))
}

function metricChart(config, data, kind, year) {
    if (config.source === 'annual') return annualChart(data, kind)
    const isMonthly = config.source === 'monthly'
    const source = (data && data[isMonthly ? 'monthlyTrend' : 'regionSeries']) || {}
    const labels = Object.keys(source).filter(label => isMonthly || label !== '宁波市').sort()
    return {
        ...config,
        x: labels,
        unit: (data && data.unit) || '',
        series: transportSeries(source, labels, kind, isMonthly ? null : year)
    }
}

function emptyTable(table) {
    return { ...table, rows: [] }
}

export default {
    name: 'LogisticsDrill',
    components: { ScreenSegmenter, DrillChart, DrillTable, Empty },
    props: {
        visible: { type: Boolean, default: false },
        kind: { type: String, default: 'facility' },
        type: { type: String, default: 'road' },
        initialTab: { type: String, default: '' }
    },
    data() {
        return {
            year: getBusinessYear(),
            loading: false,
            initializing: false,
            initialized: false,
            activeTab: '',
            overview: {},
            metricData: null,
            districtData: null,
            records: [],
            filters: { keyword: '', region: '', cargo: '', volume: '', enterprise: '' },
            facilityPage: 1,
            facilityPageSize: 10,
            detailType: '',
            detailRow: null,
            requestId: 0
        }
    },
    computed: {
        innerVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        facilityConfig() {
            return FACILITY_CONFIG[this.type] || FACILITY_CONFIG.road
        },
        detailConfig() {
            return DETAIL_CONFIG[this.detailType] || DETAIL_CONFIG.road
        },
        dialogTitle() {
            if (this.detailRow) return this.detailConfig.title
            if (this.kind === 'facility') return this.facilityConfig.title
            return KIND_TITLES[this.kind] || '物流图谱'
        },
        dialogSubtitle() {
            if (this.detailRow) return `${this.detailName} · ${this.detailConfig.source}`
            return `${this.year}年 · 物流图谱`
        },
        tabs() {
            if (this.kind === 'volume') return VOLUME_TABS.map((item, index) => ({ label: item.label, value: String(index) }))
            if (this.kind === 'turnover') return TURNOVER_TABS.map((item, index) => ({ label: item.label, value: String(index) }))
            if (this.kind === 'district') return DISTRICT_TABS.map(item => ({ label: item.label, value: item.key }))
            return []
        },
        currentTabIndex() {
            return Math.max(0, Number(this.activeTab) || 0)
        },
        currentDistrictTab() {
            return DISTRICT_TABS.find(item => item.key === this.activeTab) || DISTRICT_TABS[0]
        },
        view() {
            if (this.kind === 'facility') {
                const stat = (this.overview.types && this.overview.types[this.type]) || {}
                return {
                    analysis: this.facilityConfig.analysis,
                    stats: this.facilityConfig.stats.map(([key, label, unit]) => ({
                        label, unit, value: key === 'businessAmount' ? missText(stat[key]) : formatNumberOrDash(stat[key])
                    })),
                    charts: this.facilityConfig.charts.map(item => ({ ...item, x: [], series: [], data: [] })),
                    tables: []
                }
            }
            if (this.kind === 'volume' || this.kind === 'turnover') {
                const configs = this.kind === 'volume' ? VOLUME_TABS : TURNOVER_TABS
                const config = configs[this.currentTabIndex] || configs[0]
                const isMain = this.currentTabIndex === 0
                const data = this.metricData || {}
                return {
                    analysis: config.analysis,
                    stats: isMain ? [
                        { label: this.kind === 'volume' ? '年货运总量' : '年周转总量', value: formatNumberOrDash(data.total), unit: this.kind === 'volume' ? '亿吨' : '亿吨公里' },
                        { label: '水路占比', value: hasValue(data.waterShare) ? display(toNum(data.waterShare)) : '-', unit: '%' }
                    ] : EMPTY_STATS(config.stats || []),
                    charts: config.charts.map(item => item.source ? metricChart(item, data, this.kind, this.year) : { ...item, x: [], series: [], data: [] }),
                    tables: []
                }
            }
            if (this.kind === 'cargo') {
                const data = this.metricData || {}
                const directions = (data.directions || []).filter(item => hasValue(item.dailyTrips))
                const directionChart = {
                    kind: 'hbar', title: '宁波主要对外方向货运流量(日均交通量)',
                    x: directions.map(item => missText(item.name)),
                    series: [{ name: '日均交通量', data: directions.map(item => toNum(item.dailyTrips, null)) }]
                }
                const titles = [
                    directionChart,
                    { kind: 'hbar', title: '客货邮·运输货物类型排行' },
                    { kind: 'hbar', title: '集卡流向·省内各地市 TOP7' },
                    { kind: 'hbar', title: '集卡流向·其他省份 TOP6' }
                ]
                return {
                    analysis: '综合交调与收费站数据分析对外货运流向，并展示客货邮货物类型、站点运输量、物流线路和集卡流向。',
                    stats: [
                        { label: '对外日均交通量', value: formatNumberOrDash(data.dailyTrips), unit: '辆' },
                        { label: '集卡省内流向占比', value: hasValue(data.containerInProvinceShare) ? display(toNum(data.containerInProvinceShare)) : '-', unit: '%' }
                    ],
                    charts: titles.map((item, index) => index === 0 ? item : { ...item, x: [], series: [] }),
                    tables: CARGO_TABLES.map(emptyTable)
                }
            }
            const data = this.districtData || {}
            const items = Array.isArray(data.items) ? data.items : []
            const label = this.currentDistrictTab.label
            const unit = this.currentDistrictTab.key === 'water' ? '座' : '个'
            return {
                analysis: `按区县统计${label === '全部' ? '全市各类' : label}货运场站分布、数量与占比。`,
                stats: [],
                charts: [
                    { kind: 'pie', title: `${label}场站·各区县占比`, data: items.map(item => ({ name: missText(item.name), value: hasValue(item.value) ? toNum(item.value, null) : null })) },
                    { kind: 'bar', title: `${label}场站·各区县数量`, x: items.map(item => missText(item.name)), series: [{ name: `场站数(${unit})`, data: items.map(item => hasValue(item.value) ? toNum(item.value, null) : null) }] }
                ],
                tables: [{
                    title: `${label}场站·各区县明细`,
                    cols: ['区县', `场站数(${unit})`, '占比'],
                    rows: items.map((item, index) => ({
                        key: item.code || item.name || index,
                        cells: [missText(item.name), display(item.value), hasValue(item.share) ? `${toNum(item.share).toFixed(2)}%` : '-'],
                        raw: { ...item, total: data.total, type: this.currentDistrictTab.key }
                    })),
                    detailType: 'district'
                }]
            }
        },
        regionOptions() {
            return optionStore.regionOptions.map(item => ({ label: item.name || item.label, value: item.name || item.label }))
        },
        facilityColumns() {
            const table = this.facilityConfig.table
            const columns = [table.name, '所在区县', '主要货种', table.volume]
            if (table.enterprise) columns.push('运营企业')
            return columns
        },
        normalizedFacilityRows() {
            if (!this.facilityConfig.table) return []
            return this.records.map((record, index) => {
                const enterprise = record.enterpriseName || optionStore.organizationMap[String(record.enterpriseId)] || '-'
                const cargo = missText(record.mainCargoType)
                const volume = hasValue(record.annualVolume) ? toNum(record.annualVolume, null) : null
                return {
                    key: record.id || record.recordCode || index,
                    raw: record,
                    cargo,
                    volume,
                    enterprise,
                    cells: this.facilityConfig.table.enterprise
                        ? [missText(record.name), missText(record.regionName), cargo, formatNumberOrDash(volume), enterprise]
                        : [missText(record.name), missText(record.regionName), cargo, formatNumberOrDash(volume)]
                }
            })
        },
        filteredFacilityRows() {
            return this.normalizedFacilityRows.filter(row => {
                if (this.filters.cargo && row.cargo !== this.filters.cargo) return false
                if (this.filters.enterprise && row.enterprise !== this.filters.enterprise) return false
                if (this.filters.volume) {
                    if (!hasValue(row.volume)) return false
                    const band = this.volumeBands.find(item => item.value === this.filters.volume)
                    if (!band || (band.min !== null && row.volume < band.min) || (band.max !== null && row.volume > band.max)) return false
                }
                return true
            })
        },
        pagedFacilityRows() {
            const start = (this.facilityPage - 1) * this.facilityPageSize
            return this.filteredFacilityRows.slice(start, start + this.facilityPageSize)
        },
        cargoOptions() {
            return [...new Set(this.normalizedFacilityRows.map(row => row.cargo).filter(value => value !== '-'))]
        },
        enterpriseOptions() {
            return [...new Set(this.normalizedFacilityRows.map(row => row.enterprise).filter(value => value !== '-'))]
        },
        volumeBands() {
            const water = this.type === 'water'
            return [
                { label: water ? '全部吞吐量' : '全部运输量', value: '', min: null, max: null },
                { label: water ? '1000万吨以下' : '100万吨以下', value: 'low', min: 0, max: water ? 999.99 : 99.99 },
                { label: water ? '1000-3000万吨' : '100-300万吨', value: 'middle', min: water ? 1000 : 100, max: 3000 },
                { label: water ? '3000万吨以上' : '300万吨以上', value: 'high', min: water ? 3000.01 : 300.01, max: null }
            ]
        },
        detailName() {
            if (!this.detailRow) return ''
            return missText(this.detailRow.name || (this.detailRow.cells && this.detailRow.cells[0]), '详情')
        },
        detailStats() {
            const row = this.detailRow || {}
            let values = []
            if (this.detailType === 'road') values = [display(row.capacity), '-', '-', display(row.technicalGrade)]
            else if (this.detailType === 'water') values = ['-', '-', display(row.capacity), '-']
            else if (this.detailType === 'rail') values = ['-', display(row.area), display(row.capacity), '-']
            else if (this.detailType === 'district') values = [display(row.value), '-', '-', display(row.share)]
            else values = ['-', '-', '-', '-']
            return this.detailConfig.stats.map(([label, unit], index) => ({ label, unit, value: values[index] || '-' }))
        },
        detailFields() {
            const row = this.detailRow || {}
            if (this.detailType === 'district') {
                const tab = DISTRICT_TABS.find(item => item.key === row.type) || DISTRICT_TABS[0]
                return [
                    { label: '区县', value: display(row.name) },
                    { label: '场站总数', value: display(row.value, '个') },
                    { label: '占全市', value: hasValue(row.share) ? `${toNum(row.share).toFixed(2)}%` : '-' },
                    { label: '场站类型', value: tab.label },
                    { label: '统计时间', value: `${this.year}年` },
                    { label: '数据来源', value: this.detailConfig.source }
                ]
            }
            const fields = [
                ['名称', display(row.name)], ['业务编号', display(row.recordCode)], ['所在区县', display(row.regionName)],
                ['设施类型', display(row.facilityType)], ['技术等级', display(row.technicalGrade)], ['所属路线', display(row.routeName)],
                ['有效容量', display(row.capacity)], ['场地面积', display(row.area, (row.units && row.units.area) || '')],
                ['运营企业', display(optionStore.organizationMap[String(row.enterpriseId)])],
                ['建成日期', display(row.builtOn)], ['统计日期', display(row.recordDate)], ['场站状态', display(STATUS_TEXT[row.status] || row.status)]
            ]
            return fields.map(([label, value]) => ({ label, value }))
        }
    },
    watch: {
        visible(value) {
            if (value) {
                document.addEventListener('keydown', this.onKeydown)
                this.initialize()
            } else {
                document.removeEventListener('keydown', this.onKeydown)
                this.requestId += 1
                this.backToList()
            }
        },
        kind() { if (this.visible) this.initialize() },
        type() { if (this.visible) this.initialize() },
        activeTab() {
            if (this.visible && this.kind === 'district' && !this.initializing) this.loadDistrict()
        },
        filteredFacilityRows() {
            const pages = Math.max(1, Math.ceil(this.filteredFacilityRows.length / this.facilityPageSize))
            if (this.facilityPage > pages) this.facilityPage = pages
        }
    },
    beforeDestroy() {
        document.removeEventListener('keydown', this.onKeydown)
    },
    methods: {
        closeDialog() {
            this.innerVisible = false
            this.handleClose()
        },
        onKeydown(event) {
            if (event.key === 'Escape') this.closeDialog()
        },
        chartHasData(chart) {
            if (chart.kind === 'pie') return (chart.data || []).some(item => hasValue(item.value))
            return (chart.series || []).some(item => (item.data || []).some(hasValue))
        },
        initialize() {
            this.initializing = true
            this.initialized = false
            this.backToList()
            this.overview = {}
            this.metricData = null
            this.districtData = null
            this.records = []
            this.facilityPage = 1
            if (this.kind === 'district') this.activeTab = this.initialTab || this.type || 'all'
            else if (this.kind === 'volume' || this.kind === 'turnover') this.activeTab = this.initialTab || '0'
            else this.activeTab = ''
            this.initializing = false
            if (this.kind === 'facility') {
                ensureRegions()
                ensureOrganizations()
                this.loadFacility()
            } else if (this.kind === 'district') {
                this.loadDistrict()
            } else {
                this.loadMetric()
            }
        },
        async loadFacility() {
            const requestId = ++this.requestId
            this.loading = true
            try {
                const [overview, records] = await Promise.all([
                    getFacilitiesOverview({ year: this.year }).then(pickData),
                    this.fetchAllFacilities()
                ])
                if (requestId !== this.requestId) return
                this.overview = overview || {}
                this.records = records
            } catch (error) {
                if (requestId !== this.requestId) return
                console.warn('[物畅其流] 场站弹窗接口请求失败', error)
                this.overview = {}
                this.records = []
            } finally {
                if (requestId === this.requestId) {
                    this.loading = false
                    this.initialized = true
                }
            }
        },
        async fetchAllFacilities() {
            const params = {
                type: this.type,
                year: this.year,
                keyword: this.filters.keyword.trim() || undefined,
                regionName: this.filters.region || undefined
            }
            const first = pickData(await getFacilities({ ...params, page: 1, pageSize: 100 })) || {}
            const list = Array.isArray(first.list) ? [...first.list] : []
            const pages = Math.min(100, Math.ceil((Number(first.total) || 0) / 100))
            for (let page = 2; page <= pages; page++) {
                const next = pickData(await getFacilities({ ...params, page, pageSize: 100 })) || {}
                if (Array.isArray(next.list)) list.push(...next.list)
            }
            return list
        },
        async refreshFacilities() {
            this.facilityPage = 1
            this.initialized = false
            const requestId = ++this.requestId
            this.loading = true
            try {
                const records = await this.fetchAllFacilities()
                if (requestId === this.requestId) this.records = records
            } catch (error) {
                if (requestId === this.requestId) {
                    console.warn('[物畅其流] 场站明细接口请求失败', error)
                    this.records = []
                }
            } finally {
                if (requestId === this.requestId) {
                    this.loading = false
                    this.initialized = true
                }
            }
        },
        resetFacilityFilters() {
            this.filters = { keyword: '', region: '', cargo: '', volume: '', enterprise: '' }
            this.refreshFacilities()
        },
        async loadMetric() {
            const requestId = ++this.requestId
            this.loading = true
            const fetcher = this.kind === 'volume' ? getFreightVolumes : this.kind === 'turnover' ? getFreightTurnovers : getCargoFlowsOverview
            try {
                const data = pickData(await fetcher({ year: this.year }))
                if (requestId === this.requestId) this.metricData = data
            } catch (error) {
                if (requestId === this.requestId) {
                    console.warn(`[物畅其流] ${KIND_TITLES[this.kind]}弹窗接口请求失败`, error)
                    this.metricData = null
                }
            } finally {
                if (requestId === this.requestId) {
                    this.loading = false
                    this.initialized = true
                }
            }
        },
        async loadDistrict() {
            this.initialized = false
            const requestId = ++this.requestId
            this.loading = true
            try {
                const data = pickData(await getFacilitiesDistricts({
                    year: this.year,
                    type: this.currentDistrictTab.type || undefined
                }))
                if (requestId === this.requestId) this.districtData = data
            } catch (error) {
                if (requestId === this.requestId) {
                    console.warn('[物畅其流] 区县场站弹窗接口请求失败', error)
                    this.districtData = null
                }
            } finally {
                if (requestId === this.requestId) {
                    this.loading = false
                    this.initialized = true
                }
            }
        },
        openFacilityDetail(row) {
            this.detailType = this.type
            this.detailRow = row.raw
        },
        openTableDetail(table, row) {
            this.detailType = table.detailType || 'district'
            this.detailRow = row.raw || { name: row.cells[0], cells: row.cells }
        },
        backToList() {
            this.detailType = ''
            this.detailRow = null
        },
        handleClose() {
            this.backToList()
        },
        exportFacilities() {
            const escape = value => `"${String(value == null ? '' : value).replace(/"/g, '""')}"`
            const lines = [this.facilityColumns.map(escape).join(',')]
            this.filteredFacilityRows.forEach(row => lines.push(row.cells.map(escape).join(',')))
            const blob = new Blob([`\ufeff${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = `${this.facilityConfig.table.title}_${this.year}.csv`
            document.body.appendChild(link)
            link.click()
            link.remove()
            URL.revokeObjectURL(url)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
