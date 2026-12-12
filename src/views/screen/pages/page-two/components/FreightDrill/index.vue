<template>
    <ScreenDialog :visible="visible" :title="dialogTitle" :width="960" @update:visible="$emit('update:visible', $event)">
        <div v-loading="loading" class="freight-drill">
            <CapacityDrill v-if="visible && isCapacity" :key="topic" :topic="topic" @detail-change="capacityEntityDetail = $event" />
            <template v-else-if="detailRow">
                <ParkingDetail v-if="topic === 'parking'" :row="detailRow" @back="detailRow = null" />
                <BookingDetail v-else-if="topic === 'parkingReservation' || topic === 'yardReservation'" :row="detailRow" :type="topic === 'yardReservation' ? 'yard' : 'parking'" @back="detailRow = null" />
                <template v-else>
                    <button class="freight-drill__back" type="button" @click="detailRow = null">返回列表</button>
                    <div class="freight-drill__details">
                        <div v-for="column in columns" :key="column.key" class="freight-drill__detail">
                            <span>{{ column.label }}</span><strong>{{ display(detailRow[column.key], column.key) }}</strong>
                        </div>
                    </div>
                </template>
            </template>
            <template v-else-if="topic === 'parkingDistrict'">
                <SaturationDetail v-if="saturationRow" :row="saturationRow" @back="saturationRow = null" />
                <ParkingSaturation v-else :overview="responseData.overview" :region-code="regionCode" @detail="saturationRow = $event" />
            </template>
            <template v-else-if="topic === 'yard'">
                <YardDetail v-if="yardRow" :row="yardRow" @back="yardRow = null" />
                <YardFacility v-else :region-code="regionCode" @detail="yardRow = $event" />
            </template>
            <template v-else-if="topic === 'yardDistrict'">
                <YardRegionDetail v-if="yardDistrictRow" :row="yardDistrictRow" @back="yardDistrictRow = null" />
                <YardDistrictDetail v-else :region-code="regionCode" @detail="yardDistrictRow = $event" />
            </template>
            <template v-else-if="topic === 'portWarning'">
                <PortWarning v-if="visible" @detail-change="warningDetail = $event" />
            </template>
            <template v-else-if="topic === 'portCapacity'">
                <PortCapacity v-if="visible" @detail-change="capacityDetail = $event" />
            </template>
            <template v-else-if="topic === 'bills'">
                <WaybillDetail v-if="waybillRow" :row="waybillRow" @back="waybillRow = null" />
                <BillsOverview v-else :initial-tab="initialTab" @detail="waybillRow = $event" />
            </template>
            <template v-else>
                <div v-if="topic === 'parking' || chartRows.length" class="freight-drill__chart-section">
                    <div class="freight-drill__heading"><i />{{ chartTitle }}</div>
                    <div class="freight-drill__chart">
                        <VacancyChart v-if="topic === 'parking' && chartRows.length" :lots="chartRows" />
                        <BarChart v-else-if="topic !== 'parking' && chartRows.length" :rows="chartRows" />
                        <div v-else class="freight-drill__chart-empty">暂无港内和外部停车位空置率数据</div>
                    </div>
                </div>
                <div class="freight-drill__heading"><i />{{ listTitle }}<FreightExportButton :count="total" :columns="columns.map(col => col.label)" :rows="rows.map(row => columns.map(col => display(row[col.key], col.key)))" :filename="listTitle" /></div>
                <div v-if="keywordLabel" class="freight-drill__filters">
                    <span>{{ keywordLabel }}</span>
                    <el-input v-model.trim="parkingKeyword" size="mini" clearable placeholder="请输入关键词" @keyup.enter.native="searchParking" @clear="searchParking" />
                    <el-button size="mini" type="primary" @click="searchParking">查询</el-button>
                </div>
                <div class="freight-drill__table">
                    <div class="freight-drill__row freight-drill__row--head" :style="gridStyle">
                        <span v-for="column in columns" :key="column.key">{{ column.label }}</span>
                    </div>
                    <div v-if="rows.length" class="freight-drill__body">
                        <div v-for="(row, index) in rows" :key="row.id || row.recordCode || index" class="freight-drill__row freight-drill__row--clickable" :style="gridStyle" @click="detailRow = row">
                            <span v-for="column in columns" :key="column.key" :title="display(row[column.key], column.key)">{{ display(row[column.key], column.key) }}</span>
                        </div>
                    </div>
                    <Empty v-else icon-hide auto />
                </div>
                <el-pagination v-if="paged && total > pageSize" class="freight-drill__pagination" layout="prev, pager, next" :current-page="page" :page-size="pageSize" :total="total" @current-change="changePage" />
            </template>
        </div>
    </ScreenDialog>
</template>

<script>
import FreightExportButton from './FreightExportButton'
import { ScreenDialog } from '@/views/screen/components'
import Empty from '@/components/Empty'
import BarChart from '../PortSmooth/components/BillAnalysis/BarChart'
import VacancyChart from './VacancyChart'
import ParkingDetail from './ParkingDetail'
import BookingDetail from './BookingDetail'
import ParkingSaturation from './ParkingSaturation'
import SaturationDetail from './SaturationDetail'
import YardFacility from './YardFacility'
import YardDetail from './YardDetail'
import YardDistrictDetail from './YardDistrictDetail'
import YardRegionDetail from './YardRegionDetail'
import BillsOverview from './BillsOverview'
import WaybillDetail from './WaybillDetail'
import PortCapacity from './PortCapacity'
import PortWarning from './PortWarning'
import CapacityDrill from './CapacityDrill'
import request from '@/utils/request'
import { getFacilitySnapshots, getPortRecords } from '@/api/screen/freight'
import { getRegions } from '@/api/projectOnline'
import { getBusinessYear, getBusinessMonth } from '../../utils'

const col = (key, label) => ({ key, label })
const facilities = [col('name', '设施名称'), col('regionName', '所在区县'), col('capacity', '容量'), col('occupied', '已占用'), col('available', '可用'), col('reservationCount', '预约数')]
const details = data => (data.details && data.details.list) || []
const regionRows = data => (((data.distribution || {}).regionCode) || []).map(row => ({ ...row, name: row.dimension }))
const list = data => data.list || []
const DEFINITIONS = {
    parking: {
        title: '停车场情况',
        listTitle: '停车场明细列表',
        keywordLabel: '停车场名称',
        url: '/v1/freight/parking/overview',
        period: 'month',
        columns: [col('name', '停车场名称'), col('regionName', '所在区县'), col('capacity', '停车位数'), col('reservationCount', '今日预约')],
        rows: details
    },
    yard: { title: '设施情况（堆场）', url: '/v1/freight/yards/overview', period: 'month', columns: facilities, rows: details },
    parkingDistrict: { title: '县市区占比情况（停车场）', url: '/v1/freight/parking/overview', period: 'month', columns: [col('name', '区县'), col('total', '设施数量'), col('capacity', '停车位数'), col('utilizationRate', '利用率（%）'), col('vacancyRate', '空置率（%）')], rows: regionRows },
    yardDistrict: { title: '县市区占比情况（堆场）', url: '/v1/freight/yards/overview', period: 'month', columns: [col('name', '区县'), col('total', '堆场数量'), col('capacity', '容量'), col('emptyRate', '空箱率（%）')], rows: regionRows },
    parkingReservation: { title: '预约情况（停车场）', listTitle: '集卡停车场预约记录', keywordLabel: '车牌号', url: '/v1/freight/reservations/records', period: 'month', filters: { type: 'parking' }, columns: [col('name', '停车场名称'), col('plateNo', '车牌'), col('slot', '预约时段')], rows: list, paged: true },
    yardReservation: { title: '预约情况（堆场）', listTitle: '堆场预约记录', keywordLabel: '车牌号', url: '/v1/freight/reservations/records', period: 'month', filters: { type: 'yard' }, columns: [col('name', '堆场名称'), col('plateNo', '车牌'), col('boxType', '箱型'), col('slot', '预约时段')], rows: list, paged: true },
    // 弹窗已改为 BillsOverview 专用组件（原型 rightCards[0]），title 供弹窗头使用，url 保留待接口对接
    bills: { title: '进口电子货运单情况分析', url: '/v1/freight/port/bills/overview', period: 'month', columns: [col('name', '记录名称'), col('regionName', '区县'), col('recordDate', '日期'), col('status', '状态'), col('declaredCount', '申报量'), col('tripCount', '趟次')], rows: details },
    portFlows: { title: '港口流量流向', url: '/v1/freight/port/flows', period: 'month', columns: [col('name', '记录名称'), col('origin', '起点'), col('destination', '目的地'), col('volume', '货运量（吨）'), col('trips', '运输趟次')], rows: details },
    portCapacity: { title: '港口整体运输能力统计', url: '/v1/freight/port/capacity-details', period: 'year', columns: [col('name', '企业业态'), col('value', '企业数量'), col('share', '占比（%）')], rows: data => data.enterpriseDistribution || [] },
    portWarning: { title: '集卡聚集预警清单', url: '/v1/freight/port/gathering-alerts', period: 'year', columns: [col('plateNo', '预警对象'), col('enterpriseName', '所属企业'), col('location', '位置'), col('vehicleCount', '聚集车辆数'), col('durationMinutes', '持续（分钟）'), col('status', '处置状态')], rows: list, paged: true },
    enterprise: { title: '货运企业明细', url: '/v1/shared/enterprises', filters: { businessType: 'freight' }, columns: [col('name', '企业名称'), col('regionName', '所在区县'), col('industryCode', '企业类型'), col('vehicleCount', '车辆数'), col('status', '状态')], rows: list, paged: true },
    vehicle: { title: '货运车辆明细', url: '/v1/shared/assets', filters: { businessType: 'freight', assetType: 'vehicle' }, columns: [col('registrationNo', '车牌'), col('vehicleType', '车辆类型'), col('regionName', '所在区县'), col('capacity', '总质量（吨）'), col('enterpriseName', '所属企业'), col('status', '状态')], rows: list, paged: true },
    ship: { title: '货运船舶明细', url: '/v1/shared/assets', filters: { businessType: 'freight', assetType: 'ship' }, columns: [col('name', '船名'), col('vehicleType', '船型'), col('regionName', '所在区县'), col('capacity', '总吨'), col('shipAge', '船龄'), col('enterpriseName', '所属企业'), col('status', '状态')], rows: list, paged: true },
    practitioner: { title: '从业人员明细', url: '/v1/shared/practitioners', filters: { businessType: 'freight' }, columns: [col('name', '姓名'), col('enterpriseName', '所属企业'), col('role', '从业类型'), col('regionName', '所在区县'), col('status', '资格证状态'), col('safetyCode', '安全码')], rows: list, paged: true },
    safety: { title: '安全与合规事件清单', url: '/v1/freight/warning-clues', filters: { period: '7d' }, columns: [col('name', '预警名称'), col('regionName', '区县'), col('type', '预警类型'), col('location', '发生地点'), col('status', '状态'), col('triggeredAt', '触发时间')], rows: list, paged: true },
    credit: { title: '企业信用与事故明细', url: '/v1/freight/enterprise-rankings', period: 'year', columns: [col('name', '企业名称'), col('grade', '信用等级'), col('score', '信用得分'), col('accidentCount', '事故数量')], rows: data => data.ranking || [] },
    supply: { title: '区县供需运行明细', url: '/v1/freight/supply-demand', period: 'year', columns: [col('name', '区县'), col('dailyVolume', '日均货运量（吨）')], rows: data => data.districts || [] }
}
const LABELS = { parking: '停车场', yard: '堆场', reserved: '待入场', arrived: '已入场', cancelled: '已取消', completed: '已完成', submitted: '已申报', pending: '待处置', processing: '处理中', disposed: '已处置', freight: '货运', ACTIVE: '正常', INACTIVE: '停用', fatigue: '疲劳驾驶', license: '资质预警', speeding: '超速' }

export default {
    name: 'FreightDrill',
    components: { FreightExportButton, CapacityDrill, ScreenDialog, Empty, BarChart, VacancyChart, ParkingDetail, BookingDetail, ParkingSaturation, SaturationDetail, YardFacility, YardDetail, YardDistrictDetail, YardRegionDetail, BillsOverview, WaybillDetail, PortCapacity, PortWarning },
    props: {
        visible: Boolean,
        topic: { type: String, default: '' },
        regionCode: { type: String, default: '' },
        // 主面板带过来的初始页签（仅 bills 弹窗使用：bill/flow）
        initialTab: { type: String, default: '' }
    },
    data() { return { rows: [], responseData: {}, regionNames: {}, enterpriseNames: {}, parkingKeyword: '', appliedParkingKeyword: '', total: null, page: 1, pageSize: 10, detailRow: null, saturationRow: null, yardRow: null, yardDistrictRow: null, waybillRow: null, capacityDetail: false, warningDetail: '', capacityEntityDetail: false, loading: false, requestId: 0 } },
    computed: {
        isCapacity() { return ['enterprise', 'vehicle', 'ship', 'practitioner', 'enterpriseDistrict'].includes(this.topic) },
        definition() { return DEFINITIONS[this.topic] || {} },
        title() { return this.definition.title || '明细' },
        // 详情态弹窗标题：各主题专用二级页，其余沿用 标题+详情
        dialogTitle() {
            if (this.topic === 'practitioner' && this.capacityEntityDetail) return '重载普货从业人员详情'
            if (this.topic === 'enterpriseDistrict') return this.capacityEntityDetail ? '货运企业详情' : '企业按区县分布'
            if (this.isCapacity) return ({ enterprise: '货运企业', vehicle: '货运车辆', ship: '货运船舶', practitioner: '从业人员' })[this.topic] + (this.capacityEntityDetail ? '详情' : '总数')
            if (this.topic === 'portWarning') return this.warningDetail || '预警清单'
            if (this.topic === 'portCapacity' && this.capacityDetail) return '货代/船代企业详情'
            if (!this.detailRow && !this.saturationRow && !this.yardRow && !this.yardDistrictRow && !this.waybillRow) return this.title
            return {
                parking: '停车场详情',
                parkingReservation: '停车场预约详情',
                yardReservation: '堆场预约详情',
                parkingDistrict: '停车场饱和详情',
                yard: '堆场详情',
                yardDistrict: '堆场县市区占比详情',
                bills: '电子运单详情'
            }[this.topic] || `${this.title}详情`
        },
        listTitle() { return this.definition.listTitle || this.title },
        keywordLabel() { return this.definition.keywordLabel || '' },
        columns() { return this.definition.columns || [] },
        paged() { return !!this.definition.paged },
        chartTitle() {
            return { parking: '停车位空置率对比（港内/外部）', yard: '各区县堆场空箱率', parkingDistrict: '各区县接入停车场分布', yardDistrict: '各区县接入堆场分布', bills: '提箱单申报完成率分析', portCapacity: '港口运输量统计' }[this.topic] || ''
        },
        // 停车场港内/外部空置率对比：优先按明细行 type 分类（后端字段就绪即生效）；
        parkingLots() {
            const records = (this.responseData.details && this.responseData.details.list) || []
            const kindOf = type => {
                const text = String(type == null ? '' : type).trim()
                if (['inside', 'in', '港内'].includes(text) || text.includes('港内')) return 'inside'
                if (['external', 'out', '外部', '港外'].includes(text) || text.includes('外部') || text.includes('港外')) return 'external'
                return null
            }
            const lots = {}
            const order = []
            records.forEach(row => {
                if (!(row.name in lots)) {
                    lots[row.name] = { name: row.name, inside: null, external: null }
                    order.push(row.name)
                }
                const lot = lots[row.name]
                if (row.capacity == null || Number(row.capacity) <= 0 || row.available == null) return
                const kind = kindOf(row.type)
                if (!kind || lot[kind] != null) return
                lot[kind] = Math.round(Number(row.available) / Number(row.capacity) * 1000) / 10
            })
            const parsed = order.map(name => lots[name]).filter(lot => lot.inside != null || lot.external != null)
            if (parsed.length) return parsed
            return []
        },
        chartRows() {
            if (this.topic === 'parking') return this.parkingLots
            // yard 主题已改用 YardFacility 专用组件，不走通用图表
            if (this.topic === 'parkingDistrict' || this.topic === 'yardDistrict') {
                return this.rows.filter(row => row.total != null && row.total !== '' && Number.isFinite(Number(row.total))).map(row => ({ name: this.display(row.name, 'name'), value: Number(row.total) }))
            }
            if (this.topic === 'bills') return (this.responseData.trend || []).filter(row => row.declarationCompletionRate != null).map(row => ({ name: row.dimension, value: Number(row.declarationCompletionRate) }))
            if (this.topic === 'portCapacity') return (this.responseData.dailyVolumes || []).filter(row => row.cargoWeight != null).map(row => ({ name: row.date, value: Number(row.cargoWeight) }))
            return []
        },
        gridStyle() { return { gridTemplateColumns: `repeat(${Math.max(this.columns.length, 1)}, minmax(0, 1fr))` } }
    },
    watch: {
        visible(value) { if (value) this.reset() },
        topic() { if (this.visible) this.reset() }
    },
    created() {
        getRegions().then(res => {
            const names = {}
            const visit = node => {
                if (!node) return
                if (node.code && node.name) names[String(node.code)] = node.name
                if (Array.isArray(node.children)) node.children.forEach(visit)
            }
            const data = res && res.data
            if (Array.isArray(data)) data.forEach(visit)
            this.regionNames = names
        }).catch(() => {})
        const params = { page: 1, pageSize: 100 }
        request({ url: '/v1/shared/enterprises', method: 'get', params }).then(res => {
            const names = {}
            const rows = res && res.data && res.data.list
            if (Array.isArray(rows)) rows.forEach(row => { if (row.id && row.name) names[String(row.id)] = row.name })
            this.enterpriseNames = names
        }).catch(() => {})
    },
    methods: {
        display(value, key) {
            if (value === null || value === undefined || value === '') return '-'
            if (key === 'name' && this.regionNames[String(value)]) return this.regionNames[String(value)]
            if (key === 'enterpriseName') return this.enterpriseNames[String(value)] || String(value)
            if (key === 'status' || key === 'type' || key === 'businessType') return LABELS[value] || String(value)
            return String(value)
        },
        reset() { this.page = 1; this.detailRow = null; this.saturationRow = null; this.yardRow = null; this.yardDistrictRow = null; this.waybillRow = null; this.capacityDetail = false; this.warningDetail = ''; this.capacityEntityDetail = false; this.parkingKeyword = ''; this.appliedParkingKeyword = ''; this.load() },
        searchParking() { this.appliedParkingKeyword = this.parkingKeyword.trim(); this.page = 1; this.load() },
        changePage(page) { this.page = page; this.load() },
        load() {
            const definition = this.definition
            if (this.isCapacity || this.topic === 'portCapacity' || this.topic === 'portWarning') { this.requestId++; this.loading = false; return }
            if (!definition.url) return
            const id = ++this.requestId
            this.loading = true
            this.rows = []
            this.responseData = {}
            const params = { ...(definition.filters || {}) }
            if (this.regionCode) params.regionCode = this.regionCode
            if (this.appliedParkingKeyword) params[definition.url === '/v1/freight/reservations/records' ? 'plateNo' : 'keyword'] = this.appliedParkingKeyword
            if (definition.period) params.year = getBusinessYear()
            if (definition.period === 'month') params.month = getBusinessMonth()
            if (definition.paged) { params.page = this.page; params.pageSize = this.pageSize }
            request({ url: definition.url, method: 'get', params }).then(async res => {
                if (id !== this.requestId) return
                const data = (res && res.data) || {}
                if (this.topic === 'parking') {
                    const filters = { year: params.year, month: params.month, dataVersion: res.meta && res.meta.dataVersion }
                    if (params.regionCode) filters.regionCode = params.regionCode
                    if (params.keyword) filters.keyword = params.keyword
                    const records = await getFacilitySnapshots('parking', filters)
                    const profileFilters = { year: params.year, month: params.month, type: 'parking', dataVersion: filters.dataVersion }
                    if (params.regionCode) profileFilters.regionCode = params.regionCode
                    const profiles = await getPortRecords('/v1/freight/port/facility-profiles', profileFilters).catch(() => ({ records: [] }))
                    if (id !== this.requestId) return
                    const rows = records.map(row => {
                        const matches = profiles.records.filter(profile => String(profile.facilityId) === String(row.facilityId))
                        const locations = [...new Set(matches.map(profile => profile.locationType).filter(Boolean))]
                        return { ...row, type: locations.length === 1 ? locations[0] : null }
                    })
                    data.details = { list: rows, total: rows.length }
                }
                this.responseData = data
                this.rows = definition.rows(data).map(row => ({ ...row, dataVersion: res.meta && res.meta.dataVersion, asOfDate: res.meta && res.meta.asOfDate, enterpriseName: row.enterpriseName || row.enterpriseId }))
                this.total = definition.paged ? (data.total == null ? null : data.total) : (data.details && data.details.total != null ? data.details.total : this.rows.length)
            }).catch(err => {
                if (id === this.requestId) { this.rows = []; this.total = null }
                console.warn('[物畅其流] 下钻接口请求失败', err)
            }).finally(() => { if (id === this.requestId) this.loading = false })
        }
    }
}
</script>

<style lang="scss" scoped>
.freight-drill {
    min-height: 240px;
    &__heading { display: flex; align-items: center; gap: 7px; margin-bottom: 12px; color: #2d4066; font-weight: 600; }
    &__heading i { width: 8px; height: 8px; background: #2f7cf5; transform: rotate(45deg); }
    &__heading span { margin-left: 8px; color: #8697ad; font-size: 12px; font-weight: normal; }
    &__heading .el-button { margin-left: auto; }
    &__table { border-radius: 8px; overflow: hidden; box-shadow: inset 0 0 0 1px rgba(190, 213, 244, .5); }
    &__body { max-height: 340px; overflow-y: auto; }
    &__row { display: grid; gap: 8px; align-items: center; min-height: 38px; padding: 0 16px; color: #2d4066; font-size: 13px; }
    &__row span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    &__row--head { color: #5b7295; font-weight: 600; background: #eef4ff; }
    &__row--clickable { cursor: pointer; }
    &__row--clickable:nth-child(even) { background: rgba(226, 238, 255, .45); }
    &__pagination { text-align: right; margin-top: 12px; }
    &__chart-section { margin-bottom: 14px; }
    &__chart { height: 180px; }
    &__chart-empty { height: 100%; display: flex; align-items: center; justify-content: center; color: #8697ad; font-size: 13px; }
    &__filters { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; color: #5b7295; font-size: 12px; }
    &__filters .el-input { width: 170px; }
    &__back { color: #2f7cf5; border: 0; background: transparent; cursor: pointer; margin-bottom: 14px; }
    &__details { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1px; background: #dbe8f8; border: 1px solid #dbe8f8; border-radius: 8px; overflow: hidden; }
    &__detail { display: flex; justify-content: space-between; gap: 12px; padding: 14px; background: #f6faff; color: #5b7295; }
    &__detail strong { color: #2d4066; }
}
</style>
