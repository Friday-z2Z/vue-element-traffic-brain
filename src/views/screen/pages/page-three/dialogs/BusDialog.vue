<template>
    <ScreenDialog :visible.sync="currentVisible" :width="640">
        <template #title>
            <span class="bus-dialog__title">{{ dialogTitle }}</span>
        </template>

        <div class="bus-dialog">
            <Segmenter
                v-model="activeTab"
                :options="tabs"
                block
                size="small"
                class="bus-dialog__segmenter"
            />

            <div class="bus-dialog__grid">
                <div
                    v-for="(row, index) in rows"
                    :key="`${activeTab}-${index}`"
                    class="bus-dialog__row"
                >
                    <div class="bus-dialog__label">{{ row.left.label }}</div>
                    <div class="bus-dialog__value">
                        <span v-if="row.left.tag" :class="['bus-dialog__tag', `is-${row.left.tone || 'blue'}`]">{{ row.left.value }}</span>
                        <button v-else-if="row.left.action" type="button" class="bus-dialog__link" @click="handleAction(row.left)">{{ row.left.value }}</button>
                        <span v-else>{{ row.left.value }}</span>
                    </div>
                    <div class="bus-dialog__label">{{ row.right.label }}</div>
                    <div class="bus-dialog__value">
                        <span v-if="row.right.tag" :class="['bus-dialog__tag', `is-${row.right.tone || 'blue'}`]">{{ row.right.value }}</span>
                        <button v-else-if="row.right.action" type="button" class="bus-dialog__link" @click="handleAction(row.right)">{{ row.right.value }}</button>
                        <span v-else>{{ row.right.value }}</span>
                    </div>
                </div>
            </div>
        </div>
    </ScreenDialog>
</template>

<script>
import { Segmenter } from '@/components'
import { ScreenDialog } from '@/views/screen/components'
import { display, loadBusDetail, loadBusSubjectDetail } from '../travel/topic'

const TABS = [
    { label: '车辆信息', value: 'vehicle' },
    { label: '业户信息', value: 'company' },
    { label: '人员信息', value: 'staff' }
]

const cell = (label, value, extra = {}) => ({ label, value, ...extra })
const pick = (data, fields, fallback = '-') => {
    for (let index = 0; index < fields.length; index++) {
        const value = data && data[fields[index]]
        if (value !== undefined && value !== null && value !== '') return display(value)
    }
    return fallback
}

function vehicleRows(data) {
    const lng = data && (data.lng !== undefined ? data.lng : data.longitude)
    const lat = data && (data.lat !== undefined ? data.lat : data.latitude)
    const location = lng !== undefined && lng !== null && lat !== undefined && lat !== null ? `${lng}, ${lat}` : '-'
    return [
        { left: cell('车牌号', pick(data, ['plateNo', 'vehicleNo', 'name'])), right: cell('所属线路', pick(data, ['routeName', 'lineName', 'route'])) },
        { left: cell('行驶方向', pick(data, ['direction'])), right: cell('能源类型', pick(data, ['energyType', 'energy'])) },
        { left: cell('行驶速度', data && data.speed ? `${display(data.speed)} km/h` : '-'), right: cell('经纬度', location) },
        { left: cell('运营状态', pick(data, ['onlineStatus', 'status', 'operatingStatus']), { tag: true, tone: 'blue' }), right: cell('发车时间', pick(data, ['departTime', 'firstDepartTime'])) },
        { left: cell('当前站点', pick(data, ['currentStation', 'stationName'])), right: cell('下一站距离', pick(data, ['nextDistance'])) },
        { left: cell('下一站', pick(data, ['nextStation'])), right: cell('历史轨迹', '查看', { action: true, key: 'track' }) },
        { left: cell('营运公司', pick(data, ['companyName', 'enterpriseName'])), right: cell('视频监控', '查看', { action: true, key: 'video' }) },
        { left: cell('线路类别', pick(data, ['lineType', 'routeType'])), right: cell('数据更新时间', pick(data, ['updateTime', 'dataTime'])) }
    ]
}

function companyRows(data) {
    return [
        { left: cell('业户名称', pick(data, ['name', 'enterpriseName', 'companyName'])), right: cell('业户类型', pick(data, ['subjectType', 'enterpriseType'])) },
        { left: cell('经营许可证号', pick(data, ['licenseNo', 'certificateNo'])), right: cell('经营范围', pick(data, ['businessScope', 'scope'])) },
        { left: cell('证件有效期', pick(data, ['licenseValidUntil', 'validUntil'])), right: cell('所属区域', pick(data, ['districtName', 'regionName', 'district'])) },
        { left: cell('注册地址', pick(data, ['address', 'registeredAddress'])), right: cell('联系电话', pick(data, ['phone', 'contactPhone'])) },
        { left: cell('经营状态', pick(data, ['status', 'operatingStatus']), { tag: true, tone: 'blue' }), right: cell('许可证有效期', pick(data, ['licenseValidUntil', 'validUntil'])) }
    ]
}

function staffRows(data) {
    return [
        { left: cell('姓名', pick(data, ['name', 'driverName'])), right: cell('性别', pick(data, ['gender'])) },
        { left: cell('从业资格证号', pick(data, ['qualificationNo', 'certificateNo'])), right: cell('准驾车型', pick(data, ['licenseType'])) },
        { left: cell('驾龄', pick(data, ['drivingYears'])), right: cell('联系电话', pick(data, ['phone', 'driverPhone'])) },
        { left: cell('在岗状态', pick(data, ['status', 'workingStatus']), { tag: true, tone: 'blue' }), right: cell('健康状况', pick(data, ['healthStatus'])) }
    ]
}

export default {
    name: 'BusDialog',
    components: { ScreenDialog, Segmenter },
    props: {
        visible: { type: Boolean, default: false },
        record: { type: Object, default: null },
        type: { type: String, default: 'vehicle' }
    },
    data() {
        return { activeTab: 'vehicle', tabs: TABS, detail: null, subjectDetail: null }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        dialogTitle() {
            return pick(this.record, ['routeName', 'lineName', 'name', 'plateNo'], '-')
        },
        rows() {
            const data = this.detail || this.record || {}
            if (this.activeTab === 'company') return companyRows(this.subjectDetail)
            if (this.activeTab === 'staff') return staffRows(this.subjectDetail)
            return vehicleRows(data)
        }
    },
    watch: {
        visible(value) {
            if (value) {
                this.activeTab = 'vehicle'
                this.detail = null
                this.subjectDetail = null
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
            if (this.activeTab === 'vehicle') {
                this.detail = await loadBusDetail(this.type, record.id || record.vehicleId || record.code)
                return
            }
            const id = this.activeTab === 'company'
                ? record.enterpriseId || record.companyId
                : record.driverId || record.practitionerId || record.staffId
            this.subjectDetail = await loadBusSubjectDetail(id)
        },
        handleAction(item) {
            this.$emit('action', { key: item.key, record: this.record, detail: this.detail || this.subjectDetail })
        }
    }
}
</script>

<style lang="scss" scoped>
::v-deep .screen-dialog__header {
    padding: 20px 24px 12px;
}

::v-deep .screen-dialog__icon {
    display: none;
}

::v-deep .screen-dialog__titles {
    padding-right: 0;
    text-align: center;
}

::v-deep .screen-dialog__title {
    font-size: 18px;
    letter-spacing: 4px;
}

.bus-dialog__title {
    display: inline-block;
}

.bus-dialog {
    color: #243352;
    font-size: 14px;
}

.bus-dialog__segmenter {
    width: 232px;
    margin: 0 0 18px;
}

.bus-dialog__grid {
    border: 1px solid #d7e7fa;
    border-radius: 6px;
    overflow: hidden;
}

.bus-dialog__row {
    display: grid;
    grid-template-columns: 120px 1fr 120px 1fr;
}

.bus-dialog__label,
.bus-dialog__value {
    min-height: 38px;
    padding: 8px 14px;
    display: flex;
    align-items: center;
    border-bottom: 1px solid #e3ecf8;
}

.bus-dialog__row:nth-child(even) > .bus-dialog__label,
.bus-dialog__row:nth-child(even) > .bus-dialog__value {
    background: #f5f9ff;
}

.bus-dialog__label {
    color: #6b7c99;
    border-right: 1px solid #e3ecf8;
}

.bus-dialog__value {
    color: #1b3a63;
    font-weight: 600;
    background: #fff;

    &:nth-child(2) {
        border-right: 1px solid #e3ecf8;
    }
}

.bus-dialog__row:last-child > .bus-dialog__label,
.bus-dialog__row:last-child > .bus-dialog__value {
    border-bottom: none;
}

.bus-dialog__tag {
    display: inline-flex;
    align-items: center;
    height: 24px;
    padding: 0 10px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 700;

    &.is-blue {
        color: #2d87ff;
        background: #eaf3ff;
    }
}

.bus-dialog__link {
    padding: 0;
    border: 0;
    background: transparent;
    color: #2c87ff;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
}
</style>
