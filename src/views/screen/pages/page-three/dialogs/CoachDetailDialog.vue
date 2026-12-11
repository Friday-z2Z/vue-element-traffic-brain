<template>
    <ScreenDialog :visible.sync="currentVisible" :title="dialogTitle" :width="720">
        <div class="coach-detail">
            <Segmenter
                v-if="showTabs"
                v-model="activeTab"
                :options="tabs"
                block
                size="small"
                class="coach-detail__tabs"
            />

            <div class="coach-detail__grid">
                <div
                    v-for="(item, index) in visibleRows"
                    :key="`${activeTab}-${index}`"
                    class="coach-detail__row"
                >
                    <span class="coach-detail__label">{{ item[0].label }}</span>
                    <span class="coach-detail__value">{{ item[0].value }}</span>
                    <span class="coach-detail__label">{{ item[1].label }}</span>
                    <span class="coach-detail__value">{{ item[1].value }}</span>
                </div>
            </div>

            <div v-if="showVehicles" class="coach-detail__section">
                <div class="coach-detail__section-head">
                    <strong>关联车辆</strong>
                    <el-input v-model="vehicleKeyword" size="mini" clearable placeholder="搜索…" class="coach-detail__search" />
                </div>
                <table class="coach-detail__table">
                    <thead>
                        <tr><th>车牌号</th><th>车辆类型</th><th>状态</th></tr>
                    </thead>
                    <tbody>
                        <tr v-for="(row, index) in filteredVehicles" :key="`${row.plateNo || row.name}-${index}`">
                            <td>{{ row.plateNo || row.name || '—' }}</td>
                            <td>{{ row.vehicleType || row.lineType || '—' }}</td>
                            <td>{{ row.status || '—' }}</td>
                        </tr>
                        <tr v-if="!filteredVehicles.length">
                            <td colspan="3">暂无关联车辆</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </ScreenDialog>
</template>

<script>
import { Segmenter } from '@/components'
import { ScreenDialog } from '@/views/screen/components'
import { display, loadCoachLineDetail, loadCoachSubjectDetail, topicState } from '../travel/topic'

const cell = (label, value) => ({ label, value })
const row = (leftLabel, leftValue, rightLabel, rightValue) => [cell(leftLabel, leftValue), cell(rightLabel, rightValue)]
const pick = (data, fields, fallback = '—') => {
    for (let index = 0; index < fields.length; index++) {
        const value = data && data[fields[index]]
        if (value !== undefined && value !== null && value !== '') return display(value)
    }
    return fallback
}
const CODE_LABEL = { blue: '蓝码', green: '绿码', yellow: '黄码', orange: '橙码', red: '红码' }
const safety = data => CODE_LABEL[data && (data.safetyCode || data.safetyCodeLabel)] || pick(data, ['safetyCode', 'safetyCodeLabel'])

const DETAIL_TITLE = {
    staff: '人员详情',
    practitioner: '人员详情',
    vehicle: '车辆详情',
    vehicles: '车辆详情',
    company: '业户详情',
    enterprise: '业户详情',
    line: '线路详情',
    route: '线路详情'
}

export default {
    name: 'CoachDetailDialog',
    components: { ScreenDialog, Segmenter },
    props: {
        visible: { type: Boolean, default: false },
        record: { type: Object, default: null },
        dimension: { type: String, default: 'company' },
        mode: { type: String, default: 'all' }
    },
    data() {
        return { activeTab: 'main', main: null, company: null, vehicleKeyword: '' }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        isLine() {
            return this.dimension === 'line' || this.dimension === 'route'
        },
        isCompany() {
            return this.dimension === 'company' || this.dimension === 'enterprise'
        },
        dialogTitle() {
            if (this.isLine) return this.mode === 'charter' ? '线路详情' : '班车线路详情'
            return DETAIL_TITLE[this.dimension] || '详情'
        },
        tabs() {
            if (this.isLine) return [{ label: '线路信息', value: 'main' }, { label: '业户', value: 'company' }]
            return [{ label: '详情信息', value: 'main' }, { label: '业户', value: 'company' }]
        },
        showTabs() {
            return !this.isCompany
        },
        showVehicles() {
            return this.isCompany && this.activeTab === 'main'
        },
        filteredVehicles() {
            const keyword = (this.vehicleKeyword || '').trim()
            const vehicles = this.main && Array.isArray(this.main.vehicles)
                ? this.main.vehicles
                : (topicState.coach.subjects || []).filter(item => {
                    const type = String(item.subjectType || item.type || '').toLowerCase()
                    const ownerId = item.enterpriseId || item.companyId
                    return type === 'vehicle' && ownerId && this.main && String(ownerId) === String(this.main.id)
                })
            return vehicles.filter(item => !keyword || String(item.plateNo || item.name || '').indexOf(keyword) >= 0)
        },
        visibleRows() {
            if (this.activeTab === 'company') return this.companyRows
            if (this.isLine) return this.lineRows
            return this.subjectRows
        },
        companyRows() {
            const data = this.company || {}
            return [
                row('业户名称', pick(data, ['name', 'enterpriseName']), '所在地市', pick(data, ['cityName', 'city'], '宁波市')),
                row('所在区县', pick(data, ['districtName', 'regionName', 'district']), '经济类型', pick(data, ['economicType', 'enterpriseType'])),
                row('经营许可证号', pick(data, ['licenseNo', 'certificateNo']), '业户状态', pick(data, ['status', 'operatingStatus'])),
                row('法定代表人', pick(data, ['legalPerson', 'legalRepresentative']), '负责人', pick(data, ['principal', 'responsiblePerson'])),
                row('负责人手机', pick(data, ['principalPhone', 'legalPersonPhone']), '业户电话', pick(data, ['phone', 'contactPhone'])),
                row('注册地址', pick(data, ['address', 'registeredAddress']), '统一社会信用代码', pick(data, ['creditCode', 'uniformSocialCreditCode'])),
                row('经营范围', pick(data, ['businessScope', 'scope']), '发证机关', pick(data, ['authority', 'issuingAuthority'])),
                row('有效期起', pick(data, ['validFrom', 'licenseValidFrom']), '有效期止', pick(data, ['validUntil', 'licenseValidUntil'])),
                row('车辆数', pick(data, ['vehicleCount', 'vehicles']), '从业人员数', pick(data, ['practitionerCount', 'staffCount'])),
                row('安全码', safety(data), '备注', pick(data, ['remark', 'memo']))
            ]
        },
        lineRows() {
            const data = this.main || {}
            if (this.mode === 'charter') {
                return [
                    row('线路名称', pick(data, ['name', 'lineName', 'routeName']), '权证类型', pick(data, ['licenseType', 'certificateType'])),
                    row('起点', pick(data, ['origin', 'startPlace']), '讫点', pick(data, ['destination', 'endPlace'])),
                    row('主要途经地', pick(data, ['via', 'majorRoutes', 'waypoints']), '日发班次', pick(data, ['dailyTrips', 'dailyFrequency'])),
                    row('始发站', pick(data, ['startStation', 'originStation']), '终到站', pick(data, ['endStation', 'destinationStation'])),
                    row('途经线路', pick(data, ['viaLines', 'passingRoutes']), '停靠站点', pick(data, ['stops', 'stopCount'])),
                    row('有效期起', pick(data, ['validFrom', 'licenseValidFrom']), '有效期止', pick(data, ['validUntil', 'licenseValidUntil'])),
                    row('标志牌数', pick(data, ['plateCount', 'signCount']), '状态', pick(data, ['status', 'operatingStatus']))
                ]
            }
            return [
                row('标志牌号', pick(data, ['signNo', 'plateNo', 'licenseNo']), '标志牌种类', pick(data, ['signType', 'plateType'])),
                row('线路类型', pick(data, ['lineTypeLabel', 'lineType']), '有效期起止', `${pick(data, ['validFrom', 'licenseValidFrom'])} ~ ${pick(data, ['validUntil', 'licenseValidUntil'])}`),
                row('起点', pick(data, ['origin', 'startPlace']), '讫点', pick(data, ['destination', 'endPlace'])),
                row('始发站名', pick(data, ['startStation', 'originStation']), '终到站名', pick(data, ['endStation', 'destinationStation'])),
                row('途经线路', pick(data, ['viaLines', 'passingRoutes']), '日发班车次', pick(data, ['dailyTrips', 'dailyFrequency'])),
                row('主要途经地', pick(data, ['via', 'majorRoutes', 'waypoints']), '所属企业', pick(this.company, ['name', 'enterpriseName']))
            ]
        },
        subjectRows() {
            const data = this.main || {}
            return [
                row('姓名/车牌号', pick(data, ['name', 'plateNo', 'vehicleNo']), '证照号码', pick(data, ['licenseNo', 'certificateNo'])),
                row('类型', pick(data, ['lineTypeLabel', 'vehicleType', 'subjectType']), '所在区县', pick(data, ['districtName', 'regionName', 'district'])),
                row('经营范围', pick(data, ['businessScope', 'scope']), '状态', pick(data, ['status', 'operatingStatus'])),
                row('安全码', safety(data), '所属企业', pick(this.company, ['name', 'enterpriseName']))
            ]
        }
    },
    watch: {
        visible(value) {
            if (value) {
                this.activeTab = 'main'
                this.vehicleKeyword = ''
                this.loadDetail()
            }
        },
        activeTab() {
            this.loadDetail()
        }
    },
    methods: {
        async loadDetail() {
            const record = this.record || {}
            const id = record.id || record.subjectId || record.lineId || record.code
            this.main = this.isLine
                ? await loadCoachLineDetail(id) || record
                : await loadCoachSubjectDetail(id) || record
            const ownerId = this.main.enterpriseId || this.main.companyId || record.enterpriseId || record.companyId
            if (this.isCompany) this.company = this.main
            else this.company = ownerId ? await loadCoachSubjectDetail(ownerId) : null
        }
    }
}
</script>

<style lang="scss" scoped>
.coach-detail {
    color: #243352;
    font-size: 13px;
}

.coach-detail__tabs {
    width: 232px;
    margin-bottom: 18px;
}

.coach-detail__grid {
    border: 1px solid #dce9f8;
    border-radius: 6px;
    overflow: hidden;
}

.coach-detail__row {
    display: grid;
    grid-template-columns: 110px 1fr 110px 1fr;

    &:nth-child(even) {
        background: #f7faff;
    }
}

.coach-detail__label,
.coach-detail__value {
    min-height: 34px;
    padding: 7px 12px;
    display: flex;
    align-items: center;
    border-bottom: 1px solid #e6eef9;
}

.coach-detail__label {
    color: #6b7c99;
    border-right: 1px solid #e6eef9;
    background: #f0f6ff;
}

.coach-detail__value {
    color: #1b3a63;
    font-weight: 600;
    border-right: 1px solid #e6eef9;

    &:last-child {
        border-right: none;
    }
}

.coach-detail__row:last-child > .coach-detail__label,
.coach-detail__row:last-child > .coach-detail__value {
    border-bottom: none;
}

.coach-detail__section {
    margin-top: 18px;
}

.coach-detail__section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 8px;
    color: #2d87ff;
}

.coach-detail__search {
    width: 180px;
}

.coach-detail__table {
    width: 100%;
    border-collapse: collapse;

    th,
    td {
        height: 34px;
        border: 1px solid #dce9f8;
        text-align: center;
    }

    th {
        background: #eaf3ff;
        color: #34547d;
    }
}
</style>
