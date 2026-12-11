<template>
    <ScreenDialog :visible.sync="currentVisible" :width="640">
        <template #title>
            <span class="coach-dialog__title">{{ dialogTitle }}</span>
        </template>

        <div class="coach-dialog">
            <Segmenter
                v-model="activeTab"
                :options="tabs"
                block
                size="small"
                class="coach-dialog__segmenter"
            />

            <div class="coach-dialog__grid">
                <div
                    v-for="(row, index) in rows"
                    :key="`${activeTab}-${index}`"
                    class="coach-dialog__row"
                >
                    <div class="coach-dialog__label">{{ row.left.label }}</div>
                    <div class="coach-dialog__value">{{ row.left.value }}</div>
                    <div class="coach-dialog__label">{{ row.right.label }}</div>
                    <div class="coach-dialog__value">{{ row.right.value }}</div>
                </div>
            </div>
        </div>
    </ScreenDialog>
</template>

<script>
import { Segmenter } from '@/components'
import { ScreenDialog } from '@/views/screen/components'
import { display, loadCoachSafetyDetail, loadCoachSubjectDetail, topicState } from '../travel/topic'

const TABS = [
    { label: '车辆信息', value: 'vehicle' },
    { label: '安全码', value: 'safety' }
]

const cell = (label, value) => ({ label, value })
const row = (leftLabel, leftValue, rightLabel, rightValue) => ({
    left: cell(leftLabel, leftValue),
    right: cell(rightLabel, rightValue)
})
const pick = (data, fields, fallback = '-') => {
    for (let index = 0; index < fields.length; index++) {
        const value = data && data[fields[index]]
        if (value !== undefined && value !== null && value !== '') return display(value)
    }
    return fallback
}
const CODE_LABEL = { blue: '绿码', green: '绿码', yellow: '黄码', orange: '橙码', red: '红码' }

export default {
    name: 'CoachDialog',
    components: { ScreenDialog, Segmenter },
    props: {
        visible: { type: Boolean, default: false },
        record: { type: Object, default: null },
        type: { type: String, default: 'coach' }
    },
    data() {
        return { activeTab: 'vehicle', tabs: TABS, subject: null, safetyDetail: null }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        recordId() {
            const record = this.record || {}
            return record.id || record.vehicleId || record.code
        },
        dialogTitle() {
            return pick(this.record, ['routeName', 'lineName', 'plateNo', 'name'], '两客车信息')
        },
        rows() {
            if (this.activeTab === 'safety') {
                const data = this.safetyDetail || {}
                const code = data.safetyCode || data.code || data.level
                return [
                    row('安全码', CODE_LABEL[code] || pick(data, ['name']), '安全分', pick(data, ['safetyScore', 'score'])),
                    row('编码对象', pick(data, ['subjectTypeLabel', 'safetySubjectLabel', 'subjectType']), '编码周期', pick(data, ['period'])),
                    row('车牌号', pick(data, ['plateNo', 'vehicleNo']), '企业名称', pick(data, ['enterpriseName', 'companyName'])),
                    row('驾驶员', pick(data, ['driverName']), '数据更新时间', pick(data, ['updateTime']))
                ]
            }
            const data = this.subject || this.record || {}
            return [
                row('车牌号', pick(data, ['plateNo', 'vehicleNo', 'name']), '所属线路', pick(data, ['routeName', 'lineName'])),
                row('线路类别', pick(data, ['lineTypeLabel', 'lineType']), '运营状态', pick(data, ['status', 'operatingStatus'])),
                row('所属企业', pick(data, ['enterpriseName', 'companyName']), '驾驶员', pick(data, ['driverName'])),
                row('安全码', CODE_LABEL[data.safetyCode || data.safetyCodeLabel] || pick(data, ['safetyCode']), '数据更新时间', pick(data, ['updateTime']))
            ]
        }
    },
    watch: {
        visible(value) {
            if (value) {
                this.activeTab = 'vehicle'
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
                this.subject = await loadCoachSubjectDetail(this.recordId)
                this.safetyDetail = null
                return
            }
            const codes = topicState.coach.safetyCodes || []
            const key = this.recordId
            const matched = codes.find(item =>
                (key && String(item.vehicleId || item.id || item.code) === String(key)) ||
                (record.plateNo && item.plateNo === record.plateNo)
            )
            this.safetyDetail = await loadCoachSafetyDetail(record.safetyCodeId || (matched && matched.id)) || matched || null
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

.coach-dialog__title {
    display: inline-block;
}

.coach-dialog {
    color: #243352;
    font-size: 14px;
}

.coach-dialog__segmenter {
    width: 232px;
    margin: 0 0 18px;
}

.coach-dialog__grid {
    border: 1px solid #d7e7fa;
    border-radius: 6px;
    overflow: hidden;
}

.coach-dialog__row {
    display: grid;
    grid-template-columns: 120px 1fr 120px 1fr;
}

.coach-dialog__label,
.coach-dialog__value {
    min-height: 38px;
    padding: 8px 14px;
    display: flex;
    align-items: center;
    border-bottom: 1px solid #e3ecf8;
}

.coach-dialog__row:nth-child(even) > .coach-dialog__label,
.coach-dialog__row:nth-child(even) > .coach-dialog__value {
    background: #f5f9ff;
}

.coach-dialog__label {
    color: #6b7c99;
    border-right: 1px solid #e3ecf8;
}

.coach-dialog__value {
    color: #1b3a63;
    font-weight: 600;
    background: #fff;

    &:nth-child(2) {
        border-right: 1px solid #e3ecf8;
    }
}

.coach-dialog__row:last-child > .coach-dialog__label,
.coach-dialog__row:last-child > .coach-dialog__value {
    border-bottom: none;
}
</style>
