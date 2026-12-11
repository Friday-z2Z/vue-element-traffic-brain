<template>
    <ScreenDialog :visible.sync="currentVisible" title="互联网租赁自行车(电动车)信息" :width="680">
        <div class="bike-dialog">
            <div class="bike-dialog__grid">
                <template v-for="row in rows">
                    <div :key="`${row.key}-label`" class="bike-dialog__label">{{ row.label }}</div>
                    <div :key="`${row.key}-value`" class="bike-dialog__value">
                        <span
                            v-if="row.tag"
                            :class="['bike-dialog__tag', `is-${row.tone}`]"
                        >{{ row.value }}</span>
                        <button
                            v-else-if="row.action"
                            type="button"
                            class="bike-dialog__link"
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
    bike: {
        vehicleNo: 'BK202748',
        platform: '喵走',
        vehicleType: '单车',
        battery: '-',
        status: '正常',
        usageCount: '72 次',
        location: '镇海区江东北路5号',
        updateTime: '2026-05-25 09:22:15'
    },
    'e-bike': {
        vehicleNo: 'EB202933',
        platform: '喵走',
        vehicleType: '电单车',
        battery: '73%',
        status: '正常',
        usageCount: '137 次',
        location: '镇海区江东北路10号',
        updateTime: '2026-05-25 09:37:15'
    }
}

export default {
    name: 'BikeDialog',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        record: { type: Object, default: null },
        type: { type: String, default: 'bike' }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        bikeData() {
            return Object.assign({}, DEFAULT_RECORDS[this.type] || DEFAULT_RECORDS.bike, this.record || {})
        },
        rows() {
            const data = this.bikeData
            return [
                { key: 'vehicleNo', label: '车辆编号', value: data.vehicleNo },
                { key: 'platform', label: '平台', value: data.platform },
                { key: 'vehicleType', label: '车辆类型', value: data.vehicleType },
                { key: 'battery', label: '电量', value: data.battery },
                { key: 'status', label: '当前状态', value: data.status, tag: true, tone: 'green' },
                { key: 'usageCount', label: '累计使用', value: data.usageCount },
                { key: 'location', label: '当前位置', value: data.location },
                { key: 'updateTime', label: '数据更新', value: data.updateTime },
                { key: 'track', label: '历史轨迹', value: '查询', action: true }
            ]
        }
    },
    methods: {
        handleAction(row) {
            this.$emit('action', { key: row.key, record: this.bikeData })
        }
    }
}
</script>

<style lang="scss" scoped>
.bike-dialog {
    color: #243352;
    font-size: 14px;
}

.bike-dialog__grid {
    display: grid;
    grid-template-columns: 120px 1fr 120px 1fr;
    border: 1px solid #d7e7fa;
    border-radius: 6px;
    overflow: hidden;
}

.bike-dialog__label,
.bike-dialog__value {
    min-height: 40px;
    padding: 9px 14px;
    display: flex;
    align-items: center;
    border-bottom: 1px solid #d7e7fa;
}

.bike-dialog__label {
    color: #6b7c99;
    background: #f5f9ff;
}

.bike-dialog__value {
    color: #1b3a63;
    font-weight: 600;
    background: #fff;
}

.bike-dialog__grid > :nth-child(4n),
.bike-dialog__grid > :nth-child(4n - 1) {
    border-right: none;
}

.bike-dialog__grid > :nth-last-child(-n + 4) {
    border-bottom: none;
}

.bike-dialog__tag {
    display: inline-flex;
    align-items: center;
    height: 24px;
    padding: 0 10px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 700;

    &.is-green {
        color: #18a058;
        background: rgba(24, 160, 88, 0.14);
    }
}

.bike-dialog__link {
    padding: 0;
    border: 0;
    background: transparent;
    color: #2c87ff;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
}
</style>
