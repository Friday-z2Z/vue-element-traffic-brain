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
    getFreightVolumes, getFreightTurnovers, getCargoFlowsOverview,
    getDangerAnalysis, getCargoFlowSources, getPortThroughput,
    getMultimodalOverview, getPostalTrend, getCargoTypeVolumes,
    getAirportMail, getPostStations, getPostRoutes, getPostCargoTypes
} from '@/api/screen/freight'
import {
    ensureRegions, ensureOrganizations, optionStore
} from '@/views/screen/pages/page-one/components/ProjectOnline/optionStore'
import { formatNumberOrDash, formatScaledOrDash, getBusinessYear, hasValue, missText, pickData, toNum } from '../../../../utils'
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

// 货运量/周转量的展示换算：接口返回基础单位（吨 / 吨公里），图表与卡片口径为万吨 / 亿吨公里
const METRIC_SCALE = { volume: { series: 1e4, unit: '万吨', card: 1e8, cardUnit: '亿吨' },
    turnover: { series: 1e8, unit: '亿吨公里', card: 1e8, cardUnit: '亿吨公里' }}

// 场站总览统计卡的换算：接口基础单位（㎡ / 元 / 件）→ 展示口径
const STAT_SCALES = { area: 1e4, businessAmount: 1e8, expressVolume: 1e8 }

function annualChart(data, kind) {
    const series = (data && data.series) || {}
    const years = Object.keys(series).sort()
    const scale = METRIC_SCALE[kind] || { series: 1, unit: '' }
    return {
        kind: 'line',
        title: kind === 'volume' ? '各运输方式年度货运量对比' : '公路/水路年度周转量对比',
        x: years,
        unit: scale.unit,
        series: (ANNUAL_MODES[kind] || []).map(([key, name, color]) => ({
            name,
            color,
            data: years.map(year => {
                const value = series[year] && hasValue(series[year][key]) ? series[year][key] : series[year] && series[year][name]
                return hasValue(value) ? scaleNum(value, scale.series) : null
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

// 区县年度数据(统计年鉴口径)通常滞后于所选业务年份,钉死所选年份会整图无数据;
// 取区县数据里最新有值的年份(全市统一口径,便于区县间对比),取不到再回退所选年份
function regionYear(source, labels, kind, fallback) {
    const modes = ANNUAL_MODES[kind] || []
    let latest = ''
    labels.forEach(label => {
        const period = source[label] || {}
        Object.keys(period).forEach(year => {
            const item = period[year] || {}
            if (modes.some(([key, name]) => hasValue(item[key]) || hasValue(item[name]))) {
                if (!latest || Number(year) > Number(latest)) latest = String(year)
            }
        })
    })
    return latest || fallback
}

function metricChart(config, data, kind, year) {
    if (config.source === 'annual') return annualChart(data, kind)
    const scale = METRIC_SCALE[kind] || { series: 1, unit: '' }
    const isMonthly = config.source === 'monthly'
    const source = (data && data[isMonthly ? 'monthlyTrend' : 'regionSeries']) || {}
    const labels = Object.keys(source).filter(label => isMonthly || label !== '宁波市').sort()
    const seriesYear = isMonthly ? null : regionYear(source, labels, kind, year)
    return {
        ...config,
        // 数据年份与所选业务年份不一致时,在标题中标注实际统计年份
        title: !isMonthly && seriesYear && String(seriesYear) !== String(year)
            ? `${config.title}(${seriesYear}年)`
            : config.title,
        x: labels,
        unit: scale.unit,
        series: transportSeries(source, labels, kind, seriesYear).map(item => ({
            ...item,
            // 接口为基础单位（吨 / 吨公里），图表口径万吨 / 亿吨公里
            data: item.data.map(value => (hasValue(value) ? scaleNum(value, scale.series) : null))
        })).filter(item => item.data.some(hasValue))
    }
}

// 数值缩放：缺失 → null；有值 → 原值 / scale（如 t → 万吨），保留两位小数
function scaleNum(value, scale) {
    if (!hasValue(value)) return null
    const num = toNum(value, null)
    return num == null ? null : Number((num / scale).toFixed(2))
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
            // 下钻图表/明细的扩展数据源：按需加载，null 表示尚未加载或无数据
            chartData: {
                cargoTypes: null, volumes: null, airportMail: null, postalTrend: null,
                danger: null, throughput: null, multimodal: null, multimodalYears: null,
                postCargoTypes: null, sources: null, postStations: null, postRoutes: null
            },
            filters: { keyword: '', region: '', cargo: '', volume: '', enterprise: '' },
            facilityPage: 1,
            facilityPageSize: 10,
            detailType: '',
            detailRow: null,
            requestId: 0,
            tabRequestId: 0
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
                        label, unit,
                        // 接口基础单位（㎡ / 元 / 件），卡片口径万㎡ / 亿元 / 亿件
                        value: formatScaledOrDash(stat[key], STAT_SCALES[key] || 1)
                    })),
                    charts: this.buildFacilityCharts(),
                    tables: []
                }
            }
            if (this.kind === 'volume' || this.kind === 'turnover') {
                const configs = this.kind === 'volume' ? VOLUME_TABS : TURNOVER_TABS
                const config = configs[this.currentTabIndex] || configs[0]
                if (this.currentTabIndex !== 0) return this.buildSubTabView(config)
                const data = this.metricData || {}
                return {
                    analysis: config.analysis,
                    stats: [
                        { label: this.kind === 'volume' ? '年货运总量' : '年周转总量', value: formatScaledOrDash(data.total, 1e8), unit: METRIC_SCALE[this.kind].cardUnit },
                        { label: '水路占比', value: hasValue(data.waterShare) ? display(toNum(data.waterShare)) : '-', unit: '%' }
                    ],
                    charts: config.charts.map(item => item.source ? metricChart(item, data, this.kind, this.year) : { ...item, x: [], series: [], data: [] }),
                    tables: []
                }
            }
            if (this.kind === 'cargo') {
                const data = this.metricData || {}
                const directions = (data.directions || [])
                    .filter(item => hasValue(item.dailyTrips))
                    .sort((a, b) => toNum(b.dailyTrips, 0) - toNum(a.dailyTrips, 0))
                    .slice(0, 8)
                const directionChart = {
                    kind: 'hbar', title: '宁波主要对外方向货运流量(日均交通量)',
                    x: directions.map(item => missText(item.name)),
                    series: [{ name: '日均交通量', data: directions.map(item => toNum(item.dailyTrips, null)) }]
                }
                const ranking = (this.chartData.postCargoTypes && this.chartData.postCargoTypes.items) || []
                const rankingChart = {
                    kind: 'hbar', title: '客货邮·运输货物类型排行', unit: '万件',
                    x: ranking.map(item => missText(item.name)),
                    series: [{ name: '运输量', data: ranking.map(item => scaleNum(item.volume, 1e4)) }]
                }
                const sources = this.chartData.sources || {}
                const provinceChart = {
                    kind: 'hbar', title: '集卡流向·省内各地市 TOP7', unit: '趟',
                    x: (sources.provinceSources || []).slice(0, 7).map(item => missText(item.name)),
                    series: [{ name: '趟次', data: (sources.provinceSources || []).slice(0, 7).map(item => toNum(item.trips, null)) }]
                }
                const otherChart = {
                    kind: 'hbar', title: '集卡流向·其他省份 TOP6', unit: '趟',
                    x: (sources.otherSources || []).slice(0, 6).map(item => missText(item.name)),
                    series: [{ name: '趟次', data: (sources.otherSources || []).slice(0, 6).map(item => toNum(item.trips, null)) }]
                }
                return {
                    analysis: '综合交调与收费站数据分析对外货运流向，并展示客货邮货物类型、站点运输量、物流线路和集卡流向。',
                    stats: [
                        { label: '对外日均交通量', value: formatNumberOrDash(data.dailyTrips), unit: '辆' },
                        { label: '集卡省内流向占比', value: hasValue(data.containerInProvinceShare) ? display(toNum(data.containerInProvinceShare)) : '-', unit: '%' }
                    ],
                    charts: [directionChart, rankingChart, provinceChart, otherChart],
                    tables: [this.postStationsTable(), this.postRoutesTable()]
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
                // 接口 annualVolume 为基础单位"吨"，明细列口径"万吨"，÷1e4
                const volume = hasValue(record.annualVolume) ? toNum(record.annualVolume, null) / 1e4 : null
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
            if (!this.visible || this.initializing) return
            if (this.kind === 'district') this.loadDistrict()
            else if (this.kind === 'volume' || this.kind === 'turnover') this.loadTabMetric()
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
            this.chartData = {
                cargoTypes: null, volumes: null, airportMail: null, postalTrend: null,
                danger: null, throughput: null, multimodal: null, multimodalYears: null,
                postCargoTypes: null, sources: null, postStations: null, postRoutes: null
            }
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
            this.loadFacilityChartData()
        },
        // 场站下钻图表数据：公路/水路/铁路用分货种运输量 + 货运量月度趋势；民航用机场货邮；邮政用邮政月度趋势
        async loadFacilityChartData() {
            const chartId = ++this.tabRequestId
            const year = this.year
            try {
                if (this.type === 'air') {
                    const data = pickData(await getAirportMail({ year }))
                    if (chartId === this.tabRequestId) this.chartData.airportMail = data
                } else if (this.type === 'postal') {
                    const data = pickData(await getPostalTrend({ year }))
                    if (chartId === this.tabRequestId) this.chartData.postalTrend = data
                } else {
                    const [cargoTypes, volumes] = await Promise.allSettled([
                        getCargoTypeVolumes({ year }),
                        getFreightVolumes({ year })
                    ])
                    if (chartId !== this.tabRequestId) return
                    this.chartData.cargoTypes = cargoTypes.status === 'fulfilled' ? pickData(cargoTypes.value) : null
                    this.chartData.volumes = volumes.status === 'fulfilled' ? pickData(volumes.value) : null
                }
            } catch (error) {
                console.warn('[物畅其流] 场站下钻图表数据请求失败', error)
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
                if (this.kind === 'cargo' && requestId === this.requestId) this.loadCargoExtras(requestId)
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
        // 货运量/周转量分析的非首个 tab：按需加载危险货物、舟山港吞吐量、多式联运数据
        async loadTabMetric() {
            const tabId = ++this.tabRequestId
            const year = this.year
            const settle = result => result.status === 'fulfilled' ? pickData(result.value) : null
            try {
                if (this.kind === 'volume' && this.currentTabIndex === 1) {
                    const data = pickData(await getDangerAnalysis({ year }))
                    if (tabId === this.tabRequestId) this.chartData.danger = data
                } else if (this.kind === 'volume' && this.currentTabIndex === 2) {
                    const data = pickData(await getPortThroughput({ year }))
                    if (tabId === this.tabRequestId) this.chartData.throughput = data
                } else if (this.kind === 'turnover' && this.currentTabIndex === 1) {
                    const years = []
                    for (let offset = 4; offset >= 0; offset--) years.push(year - offset)
                    const [overview, throughput, ...history] = await Promise.allSettled([
                        getMultimodalOverview({ year }),
                        getPortThroughput({ year }),
                        ...years.map(item => getMultimodalOverview({ year: item }))
                    ])
                    if (tabId !== this.tabRequestId) return
                    this.chartData.multimodal = settle(overview)
                    this.chartData.throughput = settle(throughput)
                    this.chartData.multimodalYears = history
                        .map((result, index) => {
                            const data = settle(result)
                            return data ? { year: years[index], ...data } : null
                        })
                        .filter(Boolean)
                }
            } catch (error) {
                console.warn('[物畅其流] 下钻 tab 数据请求失败', error)
            }
        },
        // 货运分析下钻的图表与明细数据：客货邮排行/站点/线路 + 集卡流向
        async loadCargoExtras(requestId) {
            try {
                const [ranking, sources, stations, routes] = await Promise.allSettled([
                    getPostCargoTypes({ year: this.year }),
                    getCargoFlowSources({ year: this.year, cargoType: 'container', direction: 'outbound' }),
                    getPostStations({ year: this.year, page: 1, pageSize: 100 }),
                    getPostRoutes({ page: 1, pageSize: 100 })
                ])
                if (requestId !== this.requestId) return
                this.chartData.postCargoTypes = ranking.status === 'fulfilled' ? pickData(ranking.value) : null
                this.chartData.sources = sources.status === 'fulfilled' ? pickData(sources.value) : null
                this.chartData.postStations = stations.status === 'fulfilled' ? pickData(stations.value) : null
                this.chartData.postRoutes = routes.status === 'fulfilled' ? pickData(routes.value) : null
            } catch (error) {
                console.warn('[物畅其流] 货运分析下钻数据请求失败', error)
            }
        },
        // ===== 视图构建：货运量/周转量分析的非首个 tab =====
        buildSubTabView(config) {
            if (this.kind === 'volume' && this.currentTabIndex === 1) return this.dangerView(config)
            if (this.kind === 'volume' && this.currentTabIndex === 2) return this.throughputView(config)
            if (this.kind === 'turnover' && this.currentTabIndex === 1) return this.multimodalView(config)
            return { analysis: config.analysis, stats: EMPTY_STATS(config.stats || []), charts: config.charts.map(item => ({ ...item, x: [], series: [], data: [] })), tables: [] }
        },
        // 危险货物分析：统计卡 + 10 张图表
        dangerView(config) {
            const data = this.chartData.danger
            const overview = (data && data.overview) || {}
            const statValues = data ? [
                scaleNum(overview.volume, 1e4),
                overview.dailyTrips,
                overview.regionCount,
                (data.hotRoutes || []).length
            ] : []
            return {
                analysis: config.analysis,
                stats: config.stats.map(([label, unit], index) => ({
                    label, unit,
                    value: data ? formatNumberOrDash(statValues[index]) : '-'
                })),
                charts: config.charts.map(chart => this.buildDangerChart(chart, data)),
                tables: []
            }
        },
        buildDangerChart(chart, data) {
            const builders = {
                dangerRegionVolumeYearly: () => this.yearlyRegionChart(data && data.regionVolume, '年运输量', 1e4),
                dangerRegionVolumeRank: () => this.rankChart(data && data.regionVolumeRank, '年运输量', 1e4),
                dangerRegionTripsYearly: () => this.yearlyRegionChart(data && data.regionDailyTrips, '日均流量', 1),
                dangerRegionTripsRank: () => this.rankChart(data && data.regionDailyTripsRank, '日均流量', 1),
                dangerInternalTrend: () => this.trendLineChart(data && data.internalTrend, '市域内部运输量'),
                dangerInboundTrend: () => this.trendLineChart(data && data.inboundTrend, '市外流入量'),
                dangerOutboundTrend: () => this.trendLineChart(data && data.outboundTrend, '流向市外量'),
                dangerHotRoutes: () => this.hotRouteChart(data && data.hotRoutes),
                dangerOutboundStats: () => this.outboundStatsChart(data && data.outboundStats),
                dangerFlowShare: () => this.dangerFlowShareChart(data)
            }
            const builder = builders[chart.source]
            return builder ? { ...chart, ...builder() } : { ...chart, x: [], series: [], data: [] }
        },
        // 各区县按年序列：regionVolume / regionDailyTrips 行结构 { name, yearly: { 年份: 值 } }
        yearlyRegionChart(rows, seriesName, scale) {
            const list = rows || []
            const years = [...new Set(list.flatMap(item => Object.keys(item.yearly || {})))].sort()
            return {
                x: list.map(item => missText(item.name)),
                unit: seriesName === '年运输量' ? '万吨' : '辆',
                series: years.map(year => ({
                    name: year,
                    data: list.map(item => scaleNum(item.yearly && item.yearly[year], scale))
                })).filter(item => item.data.some(hasValue)),
                data: []
            }
        },
        rankChart(rows, seriesName, scale) {
            const list = rows || []
            return {
                x: list.map(item => missText(item.name)),
                unit: seriesName === '年运输量' ? '万吨' : '辆',
                series: [{ name: seriesName, data: list.map(item => scaleNum(item.value, scale)) }],
                data: []
            }
        },
        trendLineChart(rows, seriesName) {
            const list = rows || []
            return {
                x: list.map(item => missText(item.year)),
                unit: '万吨',
                series: [{ name: seriesName, data: list.map(item => scaleNum(item.volume, 1e4)) }],
                data: []
            }
        },
        hotRouteChart(rows) {
            const list = (rows || []).slice(0, 8)
            return {
                x: list.map(item => `${missText(item.origin)} → ${missText(item.destination)}`),
                unit: '辆/月',
                series: [{ name: '月均车流量', data: list.map(item => hasValue(item.monthlyTrips) ? toNum(item.monthlyTrips, null) : null) }],
                data: []
            }
        },
        outboundStatsChart(rows) {
            const list = rows || []
            return {
                x: list.map(item => missText(item.year)),
                unit: '万吨',
                series: [
                    { name: '市外流入', data: list.map(item => scaleNum(item.inbound, 1e4)) },
                    { name: '流向市外', data: list.map(item => scaleNum(item.outbound, 1e4)) }
                ].filter(item => item.data.some(hasValue)),
                data: []
            }
        },
        // 危险货物流向构成饼图：接口无分货类数据，改用市域内部/市外流入/流向市外三段构成
        dangerFlowShareChart(data) {
            if (!data) return { data: [] }
            const year = String(this.year)
            const pick = list => {
                const row = (list || []).find(item => String(item.year) === year)
                return row ? toNum(row.volume, null) : null
            }
            return {
                data: [
                    ['市域内部', pick(data.internalTrend)],
                    ['市外流入', pick(data.inboundTrend)],
                    ['流向市外', pick(data.outboundTrend)]
                ]
                    .filter(([, value]) => hasValue(value))
                    .map(([name, value]) => ({ name, value: scaleNum(value, 1e4) }))
            }
        },
        // 舟山港吞吐量分析
        throughputView(config) {
            const data = this.chartData.throughput
            const series = (data && data.series) || {}
            const years = Object.keys(series).sort()
            const cargoDefs = [
                ['containerTeu', '集装箱', 1e4],
                ['oreTonnes', '矿石', 1e8],
                ['crudeTonnes', '原油', 1e8],
                ['coalTonnes', '煤炭', 1e8],
                ['grainTonnes', '粮食', 1e8]
            ]
            const charts = config.charts.map(chart => {
                if (chart.source === 'throughputTotal') {
                    return {
                        ...chart, x: years, unit: '亿吨',
                        series: [{ name: '货物吞吐量', data: years.map(year => scaleNum(series[year] && series[year].totalTonnes, 1e8)) }]
                    }
                }
                if (chart.source === 'throughputByCargo') {
                    return {
                        ...chart, x: years, unit: '万TEU / 亿吨',
                        series: cargoDefs
                            .map(([key, name, scale]) => ({ name, data: years.map(year => scaleNum(series[year] && series[year][key], scale)) }))
                            .filter(item => item.data.some(hasValue))
                    }
                }
                return { ...chart, x: [], series: [], data: [] }
            })
            return { analysis: config.analysis, stats: EMPTY_STATS(config.stats || []), charts, tables: [] }
        },
        // 多式联运分析
        multimodalView(config) {
            const data = this.chartData.multimodal
            const totals = (data && data.yearlyTotals) || {}
            const yoy = (data && data.yearOnYear) || {}
            const history = this.chartData.multimodalYears || []
            const share = this.multimodalContainerShare(data)
            const statValues = data ? [
                totals.sea_rail,
                yoy.sea_rail,
                totals.sea_river,
                yoy.sea_river,
                share
            ] : []
            const monthly = (data && data.monthlyTrend) || []
            const charts = config.charts.map(chart => {
                if (chart.source === 'multimodalAnnual') {
                    const years = history.slice().sort((a, b) => Number(a.year) - Number(b.year))
                    return {
                        ...chart, x: years.map(item => String(item.year)), unit: '万标箱',
                        series: ['sea_rail', 'sea_river'].map((key, index) => ({
                            name: index === 0 ? '海铁联运' : '海河联运',
                            data: years.map(item => scaleNum(item.yearlyTotals && item.yearlyTotals[key], 1))
                        }))
                    }
                }
                if (chart.source === 'multimodalMonthly') {
                    return {
                        ...chart,
                        x: monthly.map(item => missText(item.month).slice(5)),
                        unit: '万标箱',
                        series: [
                            { name: '海铁联运', data: monthly.map(item => scaleNum(item.sea_rail, 1)) },
                            { name: '海河联运', data: monthly.map(item => scaleNum(item.sea_river, 1)) }
                        ]
                    }
                }
                return { ...chart, x: [], series: [], data: [] }
            })
            return {
                analysis: config.analysis,
                stats: config.stats.map(([label, unit], index) => ({
                    label, unit,
                    value: data ? (index === 1 || index === 3
                        ? (hasValue(statValues[index]) ? display(toNum(statValues[index])) : '-')
                        : formatNumberOrDash(statValues[index])) : '-'
                })),
                charts,
                tables: []
            }
        },
        // 多式联运占集装箱吞吐量比重：联运量(万标箱→TEU) ÷ 舟山港集装箱吞吐量(TEU)
        multimodalContainerShare(data) {
            if (!data) return null
            const totals = data.yearlyTotals || {}
            if (!hasValue(totals.sea_rail) || !hasValue(totals.sea_river)) return null
            const throughput = this.chartData.throughput
            const point = throughput && throughput.series && throughput.series[String(data.year)]
            const teu = point && point.containerTeu
            if (!hasValue(teu) || toNum(teu, 0) <= 0) return null
            const teuTotal = (toNum(totals.sea_rail, 0) + toNum(totals.sea_river, 0)) * 1e4
            return Number(((teuTotal / toNum(teu, 0)) * 100).toFixed(2))
        },
        // ===== 场站下钻图表构建 =====
        buildFacilityCharts() {
            const data = this.chartData
            const mode = this.type
            return this.facilityConfig.charts.map(chart => {
                if (chart.source === 'cargoTypeVolume') {
                    const groups = (data.cargoTypes && data.cargoTypes.modes && data.cargoTypes.modes[mode]) || []
                    return {
                        ...chart, x: groups.map(item => missText(item.name)), unit: '万吨',
                        series: [
                            { name: '货运量', data: groups.map(item => scaleNum(item.volume, 1e4)) },
                            { name: '发送量', data: groups.map(item => scaleNum(item.sentVolume, 1e4)) }
                        ].filter(item => item.data.some(hasValue))
                    }
                }
                if (chart.source === 'volumeMonthly') {
                    const monthly = (data.volumes && data.volumes.monthlyTrend) || {}
                    const labels = Object.keys(monthly).sort()
                    return {
                        ...chart, x: labels, unit: '万吨',
                        series: [{ name: '运输量', data: labels.map(label => scaleNum(monthly[label] && monthly[label][mode], 1e4)) }]
                    }
                }
                if (chart.source === 'volumeRegionMonthly') {
                    const regionMonthly = (data.volumes && data.volumes.regionMonthlyTrend) || {}
                    const labels = Object.keys(regionMonthly['宁波市'] || {}).sort()
                    return {
                        ...chart, x: labels, unit: '万吨',
                        series: Object.keys(regionMonthly).map(region => ({
                            name: region,
                            data: labels.map(label => scaleNum(regionMonthly[region][label] && regionMonthly[region][label][mode], 1e4))
                        }))
                    }
                }
                if (chart.source === 'airCargoShare') {
                    const share = (data.airportMail && data.airportMail.cargoShare) || []
                    return { ...chart, data: share.map(item => ({ name: missText(item.name), value: scaleNum(item.value, 1e4) })) }
                }
                if (chart.source === 'airMonthly') {
                    const monthly = (data.airportMail && data.airportMail.monthlyTrend) || {}
                    const labels = Object.keys(monthly).sort()
                    return {
                        ...chart, x: labels, unit: '万吨',
                        series: [{ name: '货邮吞吐量', data: labels.map(label => scaleNum(monthly[label], 1e4)) }]
                    }
                }
                if (chart.source === 'postalBusinessMonthly' || chart.source === 'postalExpressMonthly') {
                    const monthly = (data.postalTrend && data.postalTrend.monthlyTrend) || {}
                    const labels = Object.keys(monthly).sort()
                    const isBusiness = chart.source === 'postalBusinessMonthly'
                    return {
                        // 接口为基础单位（元 / 件），图表口径亿元 / 亿件
                        ...chart, x: labels, unit: isBusiness ? '亿元' : '亿件',
                        series: [{
                            name: isBusiness ? '邮政业务总量' : '快递业务量',
                            data: labels.map(label => scaleNum(monthly[label] && monthly[label][isBusiness ? 'businessAmount' : 'expressVolume'], 1e8))
                        }]
                    }
                }
                return { ...chart, x: [], series: [], data: [] }
            })
        },
        // ===== 货运分析下钻明细表 =====
        postStationsTable() {
            const config = CARGO_TABLES[0]
            const data = this.chartData.postStations
            const rows = ((data && data.list) || []).map(item => ({
                key: `${item.name}|${item.level}`,
                cells: [missText(item.name), missText(item.levelName), display(item.monthVolume), formatNumberOrDash(scaleNum(item.yearVolume, 1e4))],
                raw: item
            }))
            return { ...config, rows }
        },
        postRoutesTable() {
            const config = CARGO_TABLES[1]
            const data = this.chartData.postRoutes
            const rows = ((data && data.list) || []).map(item => ({
                key: item.name,
                cells: [
                    missText(item.name),
                    `${missText(item.origin)} → ${missText(item.destination)}`,
                    formatNumberOrDash(scaleNum(item.monthlyVolume, 1e4)),
                    display(item.stationCount)
                ],
                raw: item
            }))
            return { ...config, rows }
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
