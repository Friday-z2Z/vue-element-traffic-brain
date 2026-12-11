<template>
    <!-- 从业人员档案详情：字段全部来自 /v1/shared/practitioners 行数据，缺失显示 -，不编造 -->
    <div class="person-detail">
        <section>
            <h4>从业人员信息 <small>运政 · 从业资格库</small></h4>
            <div class="kpis"><div v-for="item in kpis" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
            <div class="fields"><div v-for="item in fields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div>
        </section>
    </div>
</template>
<script>
const dash = value => value == null || value === '' ? '-' : value
const ROLE_LABELS = { driver: '驾驶员', escort: '押运员', loader: '装卸管理人员', safety: '安全管理员', crew: '船员' }
const STATUS_LABELS = { ACTIVE: '在岗', INACTIVE: '离职', normal: '正常', abnormal: '异常' }
export default {
    name: 'PersonDetail',
    props: { row: { type: Object, required: true }},
    computed: {
        roleLabel() { return dash(ROLE_LABELS[this.row.role] || this.row.role) },
        qualificationLabel() { return dash(STATUS_LABELS[this.row.qualificationStatus] || this.row.qualificationStatus) },
        statusLabel() { return dash(STATUS_LABELS[this.row.status] || this.row.status) },
        kpis() {
            return [
                { label: '从业类型', value: this.roleLabel, unit: '' },
                { label: '资格证状态', value: this.qualificationLabel, unit: '' },
                { label: '安全码', value: dash(this.row.safetyCode), unit: '' },
                { label: '从业状态', value: this.statusLabel, unit: '' }
            ]
        },
        fields() {
            return [
                { label: '姓名', value: dash(this.row.name) },
                { label: '所属企业', value: dash(this.row.enterpriseName) },
                { label: '所在区县', value: dash(this.row.regionName) },
                { label: '档案编号', value: dash(this.row.recordCode) },
                { label: '登记日期', value: dash(this.row.recordDate) }
            ]
        }
    }
}
</script>
<style lang="scss" scoped>
.person-detail { max-height: 770px; overflow-y: auto; overflow-x: hidden; padding-right: 6px; color: #263b5b; section { background: #fff; border: 1px solid #d6e5fa; border-radius: 6px; padding: 4px 14px 12px; margin-bottom: 12px; } h4 { margin: 10px 0; font-size: 14px; } h4::before { content: ''; display: inline-block; width: 3px; height: 14px; margin-right: 8px; background: #3287ff; vertical-align: -2px; } h4 small { color: #7c9cc4; font-weight: normal; font-size: 11px; margin-left: 8px; } }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; div { background: #eff6ff; border: 1px solid #bcd6ff; border-radius: 4px; padding: 10px; } span, strong { display: block; } span { color: #7890ae; font-size: 12px; } strong { margin-top: 7px; font-size: 19px; } small { margin-left: 4px; color: #8da7c7; font-size: 12px; } }
.fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 16px; margin-top: 10px; div { display: flex; align-items: baseline; gap: 8px; min-width: 0; padding: 10px 0; border-top: 1px dashed #e4edfa; font-size: 12px; } span { color: #8197b4; flex-shrink: 0; } strong { color: #20324c; overflow-wrap: anywhere; } }
</style>
