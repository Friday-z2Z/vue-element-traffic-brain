<template>
    <!-- 企业档案详情：字段全部来自 /v1/shared/enterprises 行数据，缺失显示 -，不编造 -->
    <div class="enterprise-detail">
        <section>
            <h4>企业基础信息 <small>运政 + 易港通 · 企业库</small></h4>
            <div class="kpis"><div v-for="item in kpis" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
            <div class="fields"><div v-for="item in fields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div>
        </section>
    </div>
</template>
<script>
const dash = value => value == null || value === '' ? '-' : value
const INDUSTRY_LABELS = { road: '道路运输', water: '水路运输', dangerous: '危险运输', container: '涉港集卡', normal: '普通货运', cold: '冷链运输', network: '网络货运', ship: '船舶运输' }
const STATUS_LABELS = { ACTIVE: '正常', INACTIVE: '停用' }
export default {
    name: 'EnterpriseDetail',
    props: { row: { type: Object, required: true }},
    computed: {
        industryLabel() { const code = this.row.freightFormat || this.row.industryCode; return dash(INDUSTRY_LABELS[code] || code) },
        statusLabel() { return dash(STATUS_LABELS[this.row.status] || this.row.status) },
        kpis() {
            return [
                { label: '企业业态', value: this.industryLabel, unit: '' },
                { label: '状态', value: this.statusLabel, unit: '' },
                { label: '注册日期', value: dash(this.row.registeredOn), unit: '' },
                { label: '所在区县', value: dash(this.row.regionName), unit: '' }
            ]
        },
        fields() {
            return [
                { label: '企业名称', value: dash(this.row.name) },
                { label: '统一社会信用代码', value: dash(this.row.unifiedCreditCode) },
                { label: '注册区域', value: dash(this.row.registrationRegion) },
                { label: '所在区县', value: dash(this.row.regionName) },
                { label: '企业业态', value: this.industryLabel },
                { label: '注册日期', value: dash(this.row.registeredOn) },
                { label: '档案编号', value: dash(this.row.recordCode) },
                { label: '登记日期', value: dash(this.row.recordDate) },
                { label: '状态', value: this.statusLabel }
            ]
        }
    }
}
</script>
<style lang="scss" scoped>
.enterprise-detail { max-height: 770px; overflow-y: auto; overflow-x: hidden; padding-right: 6px; color: #263b5b; section { background: #fff; border: 1px solid #d6e5fa; border-radius: 6px; padding: 4px 14px 12px; margin-bottom: 12px; } h4 { margin: 10px 0; font-size: 14px; } h4::before { content: ''; display: inline-block; width: 3px; height: 14px; margin-right: 8px; background: #3287ff; vertical-align: -2px; } h4 small { color: #7c9cc4; font-weight: normal; font-size: 11px; margin-left: 8px; } }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; div { background: #eff6ff; border: 1px solid #bcd6ff; border-radius: 4px; padding: 10px; } span, strong { display: block; } span { color: #7890ae; font-size: 12px; } strong { margin-top: 7px; font-size: 19px; } small { margin-left: 4px; color: #8da7c7; font-size: 12px; } }
.fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 16px; margin-top: 10px; div { display: flex; align-items: baseline; gap: 8px; min-width: 0; padding: 10px 0; border-top: 1px dashed #e4edfa; font-size: 12px; } span { color: #8197b4; flex-shrink: 0; } strong { color: #20324c; overflow-wrap: anywhere; } }
</style>
