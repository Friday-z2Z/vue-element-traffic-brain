<template>
    <!-- 车辆档案详情：字段全部来自 /v1/shared/assets 行数据，缺失显示 -，不编造 -->
    <div class="vehicle-detail">
        <section><h4>车辆基础信息 <small>运政 · 营运车辆库</small></h4>
            <div class="kpis"><div v-for="item in kpis" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
            <div class="fields"><div v-for="item in fields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div>
        </section>
    </div>
</template>
<script>
const dash = value => value == null || value === '' ? '-' : value
const formatNumber = value => value == null || value === '' ? '-' : Number(value).toLocaleString()
const STATUS_LABELS = { ACTIVE: '正常', INACTIVE: '停用', normal: '正常', abnormal: '异常' }
export default {
    name: 'VehicleDetail',
    props: { row: { type: Object, required: true }},
    computed: {
        statusLabel() { return dash(STATUS_LABELS[this.row.status] || this.row.status) },
        licenseRange() {
            const range = [this.row.licenseStart, this.row.licenseEnd].filter(Boolean)
            return range.length ? range.join(' 至 ') : '-'
        },
        kpis() {
            return [
                { label: '核定载质量', value: dash(this.row.capacity == null ? null : formatNumber(this.row.capacity)), unit: ' 吨' },
                { label: '车辆类型', value: dash(this.row.vehicleType), unit: '' },
                { label: '运营状态', value: dash(this.row.operatingState), unit: '' },
                { label: '状态', value: this.statusLabel, unit: '' }
            ]
        },
        fields() {
            return [
                { label: '车牌号', value: dash(this.row.registrationNo) },
                { label: '车辆类型', value: dash(this.row.vehicleType) },
                { label: '所属企业', value: dash(this.row.enterpriseName) },
                { label: '所在区县', value: dash(this.row.regionName) },
                { label: '核定载质量（吨）', value: dash(this.row.capacity == null ? null : formatNumber(this.row.capacity)) },
                { label: '道路运输证号', value: dash(this.row.operatingLicenseNo) },
                { label: '证照有效期', value: this.licenseRange },
                { label: '经营范围', value: dash(this.row.operatingScope) },
                { label: '车牌颜色', value: dash(this.row.plateColor) },
                { label: '载货种类', value: dash(this.row.cargoType) },
                { label: '能源类型', value: dash(this.row.energyType) },
                { label: '档案编号', value: dash(this.row.recordCode) },
                { label: '登记日期', value: dash(this.row.recordDate) },
                { label: '状态', value: this.statusLabel }
            ]
        }
    }
}
</script>
<style lang="scss" scoped>
.vehicle-detail { max-height: 770px; overflow-y: auto; overflow-x: hidden; padding-right: 6px; color: #263b5b; section { background: #fff; border: 1px solid #d6e5fa; border-radius: 6px; padding: 4px 14px 12px; margin-bottom: 12px; } h4 { margin: 10px 0; font-size: 14px; } h4::before { content: ''; display: inline-block; width: 3px; height: 14px; margin-right: 8px; background: #3287ff; vertical-align: -2px; } h4 small { color: #7c9cc4; font-weight: normal; font-size: 11px; margin-left: 8px; } }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; div { background: #eff6ff; border: 1px solid #bcd6ff; border-radius: 4px; padding: 10px; } span, strong { display: block; } span { color: #7890ae; font-size: 12px; } strong { margin-top: 7px; font-size: 19px; } small { margin-left: 4px; color: #8da7c7; font-size: 12px; } }
.fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 16px; margin-top: 10px; div { display: flex; align-items: baseline; gap: 8px; min-width: 0; padding: 10px 0; border-top: 1px dashed #e4edfa; font-size: 12px; } span { color: #8197b4; flex-shrink: 0; } strong { color: #20324c; overflow-wrap: anywhere; } }
</style>
