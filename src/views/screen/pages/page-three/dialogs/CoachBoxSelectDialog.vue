<template>
    <ScreenDialog :visible.sync="currentVisible" title="框选识别 · 运行车辆" :width="860">
        <div class="box-select">
            <p class="box-select__summary">
                框选范围识别：<b>{{ records.length }}</b> 辆运行中车辆（近5分钟位置变化）：已排除停运车辆
            </p>
            <table class="box-select__table">
                <thead>
                    <tr>
                        <th>序号</th>
                        <th>车牌号</th>
                        <th>车辆类型</th>
                        <th>业户名称</th>
                        <th>驾驶员</th>
                        <th>联系电话</th>
                        <th>状态</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(row, index) in records" :key="`${row.plateNo || row.name}-${index}`">
                        <td>{{ index + 1 }}</td>
                        <td class="is-name">{{ pick(row, ['plateNo', 'vehicleNo', 'name']) }}</td>
                        <td>{{ pick(row, ['vehicleTypeLabel', 'lineTypeLabel', 'vehicleType', 'lineType']) }}</td>
                        <td>{{ pick(row, ['enterpriseName', 'companyName']) }}</td>
                        <td>{{ pick(row, ['driverName']) }}</td>
                        <td>{{ pick(row, ['driverPhone', 'phone']) }}</td>
                        <td>{{ pick(row, ['status', 'operatingStatus'], '运行中') }}</td>
                    </tr>
                    <tr v-if="!records.length">
                        <td colspan="7">框选范围内暂无运行中车辆</td>
                    </tr>
                </tbody>
            </table>
            <div class="box-select__actions">
                <button type="button" class="box-select__btn is-primary" @click="$emit('notify', records)">
                    <i class="el-icon-bell" />一键新政拨打提醒负责人
                </button>
                <button type="button" class="box-select__btn" @click="$emit('export', records)">
                    <i class="el-icon-document" />导出停运告知短信清单
                </button>
            </div>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'

const pick = (data, fields, fallback = '—') => {
    for (let index = 0; index < fields.length; index++) {
        const value = data && data[fields[index]]
        if (value !== undefined && value !== null && value !== '') return value
    }
    return fallback
}

export default {
    name: 'CoachBoxSelectDialog',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        records: { type: Array, default: () => [] },
        bounds: { type: Object, default: null }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        }
    },
    methods: { pick }
}
</script>

<style lang="scss" scoped>
.box-select {
    color: #243352;
    font-size: 13px;
}

.box-select__summary {
    margin: 0 0 14px;
    padding: 8px 12px;
    background: #f2f7ff;
    color: #5a6c88;

    b {
        color: #2d87ff;
    }
}

.box-select__table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;

    th,
    td {
        height: 36px;
        padding: 0 8px;
        text-align: center;
        border: 1px solid #dce9f8;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    th {
        background: #eaf3ff;
        color: #34547d;
        font-weight: 600;
    }

    td.is-name {
        color: #2d87ff;
        font-weight: 600;
    }
}

.box-select__actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    padding-top: 16px;
}

.box-select__btn {
    padding: 7px 14px;
    border: 1px solid #d7e5f7;
    border-radius: 4px;
    background: #fff;
    color: #5a6c88;
    cursor: pointer;

    &.is-primary {
        background: #2d87ff;
        border-color: #2d87ff;
        color: #fff;
    }
}
</style>
