<template>
    <ScreenDialog :visible.sync="currentVisible" :title="dialogTitle" :width="680">
        <div class="taxi-dialog">
            <div class="taxi-dialog__grid">
                <template v-for="row in rows">
                    <div :key="`${row.key}-label`" class="taxi-dialog__label">{{ row.label }}</div>
                    <div :key="`${row.key}-value`" class="taxi-dialog__value">
                        <span
                            v-if="row.tag"
                            :class="['taxi-dialog__tag', `is-${row.tone}`]"
                        >{{ row.value }}</span>
                        <button
                            v-else-if="row.action"
                            type="button"
                            class="taxi-dialog__link"
                            @click="handleAction(row)"
                        >{{ row.value }}</button>
                        <span v-else>{{ row.value }}</span>
                    </div>
                </template>
            </div>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'

const DEFAULT_RECORDS = {
    cruise: {
        plateNo: '浙BT1141',
        company: '宁波环球出租汽车有限公司',
        vehicleStatus: '重车'
    },
    online: {
        plateNo: '浙BD1141',
        company: '宁波环球网约出租车有限公司',
        vehicleStatus: '接单'
    }
}

const COMMON_RECORD = {
    driverName: '徐静',
    energyType: '纯电',
    speed: '73 km/h',
    location: '象山县环城北路10号',
    faceCertified: '有',
    vehicleCertified: '有',
    updateTime: '2026-09-20 10:37:03'
}

export default {
    name: 'TaxiDialog',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        record: { type: Object, default: null },
        type: {
            type: String,
            default: 'cruise',
            validator: value => value === 'cruise' || value === 'online'
        }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        dialogTitle() {
            return this.type === 'online' ? '网约出租车信息' : '巡游出租车信息'
        },
        taxiData() {
            return Object.assign({}, COMMON_RECORD, DEFAULT_RECORDS[this.type] || DEFAULT_RECORDS.cruise, this.record || {})
        },
        rows() {
            const data = this.taxiData
            return [
                { key: 'plateNo', label: '车牌号', value: data.plateNo },
                { key: 'driverName', label: '驾驶员姓名', value: data.driverName },
                { key: 'company', label: '营运公司', value: data.company },
                { key: 'energyType', label: '能源类型', value: data.energyType },
                { key: 'speed', label: '行驶速度', value: data.speed },
                { key: 'location', label: '当前位置', value: data.location },
                { key: 'vehicleStatus', label: '车辆状态', value: data.vehicleStatus, tag: true, tone: 'orange' },
                { key: 'faceCertified', label: '人证', value: data.faceCertified, tag: true, tone: 'green' },
                { key: 'vehicleCertified', label: '车证', value: data.vehicleCertified, tag: true, tone: 'green' },
                { key: 'updateTime', label: '数据更新时间', value: data.updateTime },
                { key: 'track', label: '历史轨迹', value: '查看', action: true }
            ]
        }
    },
    methods: {
        handleAction(row) {
            this.$emit('action', { key: row.key, record: this.taxiData })
        }
    }
}
</script>

<style lang="scss" scoped>
.taxi-dialog {
    color: #243352;
    font-size: 14px;
}

.taxi-dialog__grid {
    display: grid;
    grid-template-columns: 120px 1fr 120px 1fr;
    border: 1px solid #d7e7fa;
    border-radius: 6px;
    overflow: hidden;
}

.taxi-dialog__label,
.taxi-dialog__value {
    min-height: 40px;
    padding: 9px 14px;
    display: flex;
    align-items: center;
    border-bottom: 1px solid #d7e7fa;
}

.taxi-dialog__label {
    color: #6b7c99;
    background: #f5f9ff;
}

.taxi-dialog__value {
    color: #1b3a63;
    font-weight: 600;
    background: #fff;
}

.taxi-dialog__grid > :nth-child(4n),
.taxi-dialog__grid > :nth-child(4n - 1) {
    border-right: none;
}

.taxi-dialog__grid > :nth-last-child(-n + 4) {
    border-bottom: none;
}

.taxi-dialog__tag {
    display: inline-flex;
    align-items: center;
    height: 24px;
    padding: 0 10px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 700;

    &.is-orange {
        color: #f0821e;
        background: rgba(240, 130, 30, 0.14);
    }

    &.is-green {
        color: #18a058;
        background: rgba(24, 160, 88, 0.14);
    }
}

.taxi-dialog__link {
    padding: 0;
    border: 0;
    background: transparent;
    color: #2c87ff;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
}
</style>
