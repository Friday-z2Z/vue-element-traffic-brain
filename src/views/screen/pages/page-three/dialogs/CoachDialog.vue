<template>
    <ScreenDialog :visible.sync="currentVisible" title="车辆详情" :width="760">
        <div class="coach-vehicle">
            <Segmenter v-model="activeTab" :options="tabs" block size="small" class="coach-vehicle__tabs" />

            <div class="coach-vehicle__body">
                <template v-if="activeTab === 'vehicle'">
                    <div v-for="section in vehicleSections" :key="section.title" class="coach-vehicle__section">
                        <div class="coach-vehicle__section-title">{{ section.title }}</div>
                        <div class="coach-vehicle__grid">
                            <template v-for="item in section.rows">
                                <span :key="`${section.title}-${item[0]}-label`" class="coach-vehicle__label">{{ item[0] }}</span>
                                <span :key="`${section.title}-${item[0]}-value`" class="coach-vehicle__value">{{ item[1] }}</span>
                            </template>
                        </div>
                    </div>
                </template>

                <template v-else-if="activeTab === 'enterprise'">
                    <div class="coach-vehicle__section-title">业户信息</div>
                    <div class="coach-vehicle__grid">
                        <template v-for="item in enterpriseRows">
                            <span :key="`${item[0]}-label`" class="coach-vehicle__label">{{ item[0] }}</span>
                            <span :key="`${item[0]}-value`" class="coach-vehicle__value">{{ item[1] }}</span>
                        </template>
                    </div>
                </template>

                <template v-else-if="activeTab === 'staff'">
                    <div class="coach-vehicle__toolbar">
                        <el-input v-model="staffKeyword" size="mini" clearable placeholder="搜索…" class="coach-vehicle__search" />
                    </div>
                    <table class="coach-vehicle__table">
                        <thead>
                            <tr><th>姓名</th><th>从业资格类别</th><th>安全码</th><th>联系电话</th></tr>
                        </thead>
                        <tbody>
                            <tr v-for="(row, index) in filteredStaff" :key="`${row.name}-${index}`">
                                <td>{{ row.name }}</td>
                                <td>{{ row.certificate }}</td>
                                <td>{{ row.safetyCode }}</td>
                                <td>{{ row.phone }}</td>
                            </tr>
                            <tr v-if="!filteredStaff.length"><td colspan="4">暂无人员数据</td></tr>
                        </tbody>
                    </table>
                </template>

                <template v-else>
                    <div class="coach-vehicle__section-title">标志牌信息</div>
                    <div class="coach-vehicle__grid">
                        <template v-for="item in signRows">
                            <span :key="`${item[0]}-label`" class="coach-vehicle__label">{{ item[0] }}</span>
                            <span :key="`${item[0]}-value`" class="coach-vehicle__value">{{ item[1] }}</span>
                        </template>
                    </div>
                    <div class="coach-vehicle__section-title is-sub">历史标志牌 · 历史</div>
                    <table class="coach-vehicle__table">
                        <thead><tr><th>标志牌号</th><th>起讫站点</th><th>有效期</th></tr></thead>
                        <tbody>
                            <tr v-for="(row, index) in signHistory" :key="`${row.no}-${index}`">
                                <td>{{ row.no }}</td><td>{{ row.stations }}</td><td>{{ row.period }}</td>
                            </tr>
                            <tr v-if="!signHistory.length"><td colspan="3">暂无历史标志牌</td></tr>
                        </tbody>
                    </table>
                </template>

                <div class="coach-vehicle__location">
                    已在地图定位（经纬度 {{ coordinateText }}），图标位于弹窗左侧可见区
                </div>
            </div>

            <div class="coach-vehicle__footer">
                <el-button size="mini" type="primary" plain @click="handleLocate">车辆跟踪</el-button>
                <el-button size="mini" type="primary" @click="handleTrack">轨迹查询</el-button>
            </div>
        </div>
    </ScreenDialog>
</template>

<script>
import { Segmenter } from '@/components'
import { ScreenDialog } from '@/views/screen/components'
import { display, loadCoachLineDetail, loadCoachSubjectDetail, topicState } from '../travel/topic'

const TABS = [
    { label: '车辆信息', value: 'vehicle' },
    { label: '业户', value: 'enterprise' },
    { label: '人员', value: 'staff' },
    { label: '标志牌信息', value: 'sign' }
]

const pick = (data, fields, fallback = '—') => {
    for (let index = 0; index < fields.length; index++) {
        const value = data && data[fields[index]]
        if (value !== undefined && value !== null && value !== '') return display(value)
    }
    return fallback
}
const pickRaw = (data, fields, fallback = null) => {
    for (let index = 0; index < fields.length; index++) {
        const value = data && data[fields[index]]
        if (value !== undefined && value !== null && value !== '') return value
    }
    return fallback
}
const period = (data, fromFields, toFields) =>
    `${pick(data, fromFields)} ~ ${pick(data, toFields)}`

export default {
    name: 'CoachDialog',
    components: { ScreenDialog, Segmenter },
    props: {
        visible: { type: Boolean, default: false },
        record: { type: Object, default: null },
        type: { type: String, default: 'coach' }
    },
    data() {
        return { activeTab: 'vehicle', tabs: TABS, subject: null, enterprise: null, line: null, staffKeyword: '' }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        vehicle() {
            return this.subject || this.record || {}
        },
        plateNo() {
            return pick(this.vehicle, ['plateNo', 'vehicleNo', 'name'])
        },
        coordinate() {
            const lng = Number(pickRaw(this.vehicle, ['lng', 'longitude']))
            const lat = Number(pickRaw(this.vehicle, ['lat', 'latitude']))
            return Number.isNaN(lng) || Number.isNaN(lat) ? null : { lng, lat }
        },
        coordinateText() {
            return this.coordinate ? `${this.coordinate.lng}, ${this.coordinate.lat}` : '—'
        },
        vehicleSections() {
            const data = this.vehicle
            return [
                {
                    title: '车辆信息',
                    rows: [
                        ['车牌号', this.plateNo], ['车辆类型', pick(data, ['vehicleTypeName', 'vehicleType'])],
                        ['车辆品牌', pick(data, ['brand'])], ['核定载客', pick(data, ['seatCount', 'capacity'])],
                        ['注册地址', pick(data, ['address', 'registerAddress'])], ['车辆状态', pick(data, ['status', 'operatingStatus'])],
                        ['车辆识别代号', pick(data, ['vin'])], ['发动机号', pick(data, ['engineNo'])],
                        ['有效期起', pick(data, ['validFrom'])], ['有效期止', pick(data, ['validUntil'])],
                        ['安全码', pick(data, ['safetyCodeLabel', 'safetyCode'])], ['备注', pick(data, ['remark', 'memo'])]
                    ]
                },
                {
                    title: '道路运输证信息',
                    rows: [
                        ['道路运输证号', pick(data, ['transportLicenseNo', 'roadTransportNo'])], ['经营许可证号', pick(data, ['licenseNo'])],
                        ['核发机关', pick(data, ['authority', 'issuingAuthority'])], ['核定日期', pick(data, ['approvedDate'])],
                        ['有效期起', pick(data, ['transportValidFrom'])], ['有效期止', pick(data, ['transportValidUntil'])]
                    ]
                },
                {
                    title: '车辆年审信息',
                    rows: [
                        ['年审结果', pick(data, ['annualCheckResult'])], ['年审有效期止', pick(data, ['annualCheckValidUntil'])],
                        ['年审人', pick(data, ['annualChecker'])], ['年审日期', pick(data, ['annualCheckDate'])]
                    ]
                },
                {
                    title: '承运人责任险信息',
                    rows: [
                        ['保险公司', pick(data, ['insuranceCompany'])], ['保险投保起', pick(data, ['insuranceFrom'])],
                        ['保险有效期止', pick(data, ['insuranceUntil'])], ['人身伤亡每座保额', pick(data, ['insuranceAmount'])]
                    ]
                }
            ]
        },
        enterpriseRows() {
            const data = this.enterprise || this.vehicle
            return [
                ['业户名称', pick(data, ['name', 'enterpriseName'])], ['经济类型', pick(data, ['economicType'])],
                ['经营许可证号', pick(data, ['licenseNo'])], ['业户状态', pick(data, ['status'])],
                ['注册地址', pick(data, ['address', 'registeredAddress'])], ['负责人', pick(data, ['principal', 'legalPerson'])],
                ['负责人手机', pick(data, ['principalPhone', 'phone'])], ['经营范围', pick(data, ['businessScope', 'scope'])]
            ]
        },
        staffList() {
            return (topicState.coach.subjects || [])
                .filter(row => {
                    const type = String(row.subjectType || row.type || '').toLowerCase()
                    const ownerId = row.enterpriseId || row.companyId
                    const myOwner = this.vehicle.enterpriseId || this.vehicle.companyId
                    return ['practitioner', 'staff'].indexOf(type) >= 0 && (!myOwner || String(ownerId) === String(myOwner))
                })
                .map(row => ({
                    name: pick(row, ['name', 'driverName']),
                    certificate: pick(row, ['qualificationType', 'certificateType', 'position']),
                    safetyCode: pick(row, ['safetyCodeLabel', 'safetyCode']),
                    phone: pick(row, ['phone', 'driverPhone'])
                }))
        },
        filteredStaff() {
            const keyword = (this.staffKeyword || '').trim()
            return keyword ? this.staffList.filter(row => Object.keys(row).some(key => String(row[key]).indexOf(keyword) >= 0)) : this.staffList
        },
        signRows() {
            const data = this.line || this.vehicle
            return [
                ['标志牌号', pick(data, ['signNo', 'plateNo', 'licenseNo'])], ['有效起止期', period(data, ['validFrom'], ['validUntil'])],
                ['标志牌种类', pick(data, ['signType', 'plateType'])], ['起点', pick(data, ['origin', 'startPlace'])],
                ['讫点', pick(data, ['destination', 'endPlace'])], ['线路类型', pick(data, ['lineTypeLabel', 'lineType'])],
                ['始发站', pick(data, ['startStation'])], ['终到站', pick(data, ['endStation'])],
                ['途经线路', pick(data, ['viaLines', 'passingRoutes'])], ['停靠站点', pick(data, ['stops', 'stopCount'])],
                ['标志牌状态', pick(data, ['signStatus', 'status'])], ['发放日期', pick(data, ['issueDate'])]
            ]
        },
        signHistory() {
            return (this.line && this.line.signHistory) || []
        }
    },
    watch: {
        visible(value) {
            if (value) {
                this.activeTab = 'vehicle'
                this.staffKeyword = ''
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
            const id = record.id || record.vehicleId || record.code
            this.subject = await loadCoachSubjectDetail(id) || record
            const ownerId = this.vehicle.enterpriseId || this.vehicle.companyId || record.enterpriseId || record.companyId
            this.enterprise = ownerId ? await loadCoachSubjectDetail(ownerId) : null
            const lineId = this.vehicle.lineId || record.lineId
            this.line = lineId ? await loadCoachLineDetail(lineId) : null
        },
        handleLocate() {
            if (!this.coordinate) {
                this.$message && this.$message.warning('当前车辆暂无定位信息')
                return
            }
            this.$emit('locate', { ...this.coordinate, plateNo: this.plateNo })
        },
        handleTrack() {
            this.$emit('track', { plateNo: this.plateNo, record: this.vehicle })
        }
    }
}
</script>

<style lang="scss" scoped>
.coach-vehicle {
    color: #243352;
    font-size: 13px;
}

.coach-vehicle__tabs {
    width: 320px;
    margin-bottom: 14px;
}

.coach-vehicle__body {
    max-height: 520px;
    overflow-y: auto;
}

.coach-vehicle__section-title {
    padding: 7px 10px;
    margin-bottom: 8px;
    border-left: 3px solid #2d87ff;
    background: #f1f6ff;
    color: #214a7d;
    font-weight: 700;

    &.is-sub {
        margin-top: 14px;
    }
}

.coach-vehicle__grid {
    display: grid;
    grid-template-columns: 110px 1fr 110px 1fr;
    border: 1px solid #dce9f8;
    border-bottom: 0;
    margin-bottom: 12px;
}

.coach-vehicle__label,
.coach-vehicle__value {
    min-height: 32px;
    display: flex;
    align-items: center;
    padding: 6px 10px;
    border-bottom: 1px solid #dce9f8;
}

.coach-vehicle__label {
    color: #6b7c99;
    background: #f7faff;
    border-right: 1px solid #dce9f8;
}

.coach-vehicle__value {
    color: #1b3a63;
    font-weight: 600;
    border-right: 1px solid #dce9f8;

    &:nth-child(4n) {
        border-right: none;
    }
}

.coach-vehicle__toolbar {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 10px;
}

.coach-vehicle__search {
    width: 180px;
}

.coach-vehicle__table {
    width: 100%;
    border-collapse: collapse;

    th,
    td {
        height: 34px;
        padding: 0 8px;
        text-align: center;
        border: 1px solid #dce9f8;
    }

    th {
        background: #eaf3ff;
        color: #34547d;
    }
}

.coach-vehicle__location {
    padding: 8px 0;
    color: #8aa0c0;
    font-size: 12px;
}

.coach-vehicle__footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    padding-top: 12px;
    border-top: 1px solid #e7f1fe;
}
</style>
