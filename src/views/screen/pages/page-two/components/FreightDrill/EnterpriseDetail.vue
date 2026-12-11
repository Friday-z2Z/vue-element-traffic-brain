<template>
    <!-- 企业档案详情：结构沿用旧版（KPI 四卡 + 基础信息字段 + 名下车辆/从业人员两张表）；
         数据全部来自真实接口：档案行 + 企业智治档案(/v1/enterprise/profiles) + 资质(/v1/enterprise/qualifications)
         + 名下车辆(/v1/shared/assets?enterpriseId) + 从业人员(/v1/shared/practitioners?enterpriseId) + 信用等级(/v1/freight/enterprise-rankings)。
         旧版的「本月运单」与「近 12 个月运单量趋势」无对应数据接口，不再编造展示。 -->
    <div class="enterprise-detail">
        <section>
            <h4>企业基础信息 <small>运政 + 易港通 · 企业库 日更新</small></h4>
            <div class="kpis"><div v-for="item in kpis" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}<small>{{ item.unit }}</small></strong></div></div>
            <div class="fields"><div v-for="item in fields" :key="item.label"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div>
        </section>
        <section v-for="table in tables" :key="table.title">
            <div class="heading"><h4>{{ table.title }} <small>共 {{ table.rows.length }} 条</small></h4><el-button size="mini" type="primary" plain @click="exportTable(table)">导出</el-button></div>
            <el-table :data="table.rows" size="mini">
                <el-table-column v-for="column in table.columns" :key="column.key" :label="column.label" :prop="column.key" show-overflow-tooltip>
                    <template slot-scope="scope"><span v-if="column.badge" class="badge" :class="{ warn: pillWarn(scope.row[column.key]) }">{{ dash(scope.row[column.key]) }}</span><template v-else>{{ dash(scope.row[column.key]) }}</template></template>
                </el-table-column>
            </el-table>
        </section>
    </div>
</template>
<script>
import request from '@/utils/request'
import { getBusinessYear } from '../../utils'

const dash = value => value == null || value === '' ? '-' : value
const formatNumber = value => value == null || value === '' ? '-' : Number(value).toLocaleString()
const INDUSTRY_LABELS = { road: '道路运输', water: '水路运输', dangerous: '危险运输', container: '涉港集卡', normal: '普通货运', cold: '冷链运输', network: '网络货运', ship: '船舶运输' }
const STATUS_LABELS = { ACTIVE: '正常', INACTIVE: '停用', normal: '正常营运', expired: '已过期' }
const ROLE_LABELS = { driver: '驾驶员', supercargo: '押运员', loader: '装卸管理人员', safetyManager: '安全管理员', crew: '船员', coach: '教练员', engineer: '工程师', inspector: '检验员' }
const QUALIFICATION_LABELS = { normal: '正常', expiring: '即将到期', expired: '已过期' }
const SAFETY_CODE_LABELS = { green: '绿码', yellow: '黄码', red: '红码' }

export default {
    name: 'EnterpriseDetail',
    props: { row: { type: Object, required: true }},
    data() { return { profile: null, qualification: null, vehicles: [], vehiclesTotal: null, practitioners: [], practitionersTotal: null, creditGrade: null } },
    computed: {
        industryLabel() { const code = this.row.freightFormat || this.row.industryCode; return dash(INDUSTRY_LABELS[code] || code) },
        statusLabel() { return dash(STATUS_LABELS[this.row.status] || this.row.status) },
        kpis() {
            return [
                { label: '货运车辆', value: dash(this.vehiclesTotal == null ? null : formatNumber(this.vehiclesTotal)), unit: '辆' },
                { label: '从业人员', value: dash(this.practitionersTotal == null ? null : formatNumber(this.practitionersTotal)), unit: '人' },
                { label: '质量信誉', value: dash(this.creditGrade), unit: '级' },
                { label: '经营状态', value: dash(this.profile && this.profile.operatingStatus) || this.statusLabel, unit: '' }
            ]
        },
        fields() {
            const profile = this.profile || {}
            const qualification = this.qualification || {}
            const licenseRange = qualification.validFrom || qualification.validTo
                ? dash(qualification.validFrom) + ' 至 ' + dash(qualification.validTo)
                : '-'
            return [
                { label: '企业名称', value: dash(this.row.name) },
                { label: '统一社会信用代码', value: dash(this.row.unifiedCreditCode || profile.unifiedCreditCode) },
                { label: '法定代表人', value: dash(profile.legalRepresentative || qualification.legalRepresentative) },
                { label: '注册地址', value: dash(profile.registeredAddress || profile.address) },
                { label: '所在区县', value: dash(this.row.regionName) },
                { label: '经营范围', value: dash(profile.businessScope) },
                { label: '经营许可证号', value: dash(profile.licenseNo || qualification.certificateNo) },
                { label: '许可有效期', value: licenseRange },
                { label: '货运车辆', value: this.vehiclesTotal == null ? '-' : this.vehiclesTotal + ' 辆' },
                { label: '从业人员', value: this.practitionersTotal == null ? '-' : this.practitionersTotal + ' 人' },
                { label: '联系电话', value: dash(profile.telephone) },
                { label: '数据更新', value: dash(this.row.recordDate) }
            ]
        },
        tables() {
            return [
                {
                    title: '名下货运车辆',
                    file: '名下货运车辆',
                    columns: [
                        { key: 'registrationNo', label: '车牌号' },
                        { key: 'vehicleType', label: '车辆类型' },
                        { key: 'capacityText', label: '核定载质量' },
                        { key: 'statusLabel', label: '状态', badge: true }
                    ],
                    rows: this.vehicles.map(row => ({
                        ...row,
                        capacityText: row.capacity == null ? '-' : formatNumber(row.capacity) + ' 吨',
                        statusLabel: dash(STATUS_LABELS[row.status] || row.status)
                    }))
                },
                {
                    title: '从业人员',
                    file: '从业人员',
                    columns: [
                        { key: 'name', label: '姓名' },
                        { key: 'roleLabel', label: '岗位' },
                        { key: 'qualificationLabel', label: '资格证状态', badge: true },
                        { key: 'safetyCodeLabel', label: '安全码' }
                    ],
                    rows: this.practitioners.map(row => ({
                        ...row,
                        roleLabel: dash(ROLE_LABELS[row.role] || row.role),
                        qualificationLabel: dash(QUALIFICATION_LABELS[row.qualificationStatus] || row.qualificationStatus),
                        safetyCodeLabel: dash(SAFETY_CODE_LABELS[row.safetyCode] || row.safetyCode)
                    }))
                }
            ]
        }
    },
    mounted() { this.fetchAll() },
    methods: {
        dash,
        pillWarn(value) { return value === '即将到期' || value === '黄码' || value === '已过期' || value === '红码' },
        // 企业名称作为各数据源的关联关键词
        fetchAll() {
            const name = this.row && this.row.name
            if (!name) return
            this.fetchProfile(name)
            this.fetchQualification(name)
            this.fetchFleet()
            this.fetchStaff()
            this.fetchCredit(name)
        },
        // 企业智治档案：负责人/经营范围/许可证号/注册地址/联系电话
        fetchProfile(name) {
            request({ url: '/v1/enterprise/profiles', method: 'get', params: { keyword: name, page: 1, pageSize: 5 }}).then(res => {
                const list = res && res.data && res.data.list || []
                this.profile = list.find(item => item.name === name) || list[0] || null
            }).catch(() => { this.profile = null })
        },
        // 资质档案：许可有效期/证照编号
        fetchQualification(name) {
            request({ url: '/v1/enterprise/qualifications', method: 'get', params: { keyword: name, page: 1, pageSize: 5 }}).then(res => {
                const list = res && res.data && res.data.list || []
                this.qualification = list.find(item => item.name === name) || list[0] || null
            }).catch(() => { this.qualification = null })
        },
        // 名下货运车辆与从业人员：按共享档案的企业标识过滤
        fetchFleet() {
            if (this.row.id == null) return
            request({ url: '/v1/shared/assets', method: 'get', params: { businessType: 'freight', assetType: 'vehicle', enterpriseId: this.row.id, page: 1, pageSize: 100 }}).then(res => {
                const data = res && res.data || {}
                this.vehicles = data.list || []
                this.vehiclesTotal = data.total != null ? data.total : this.vehicles.length
            }).catch(() => { this.vehicles = []; this.vehiclesTotal = null })
        },
        fetchStaff() {
            if (this.row.id == null) return
            request({ url: '/v1/shared/practitioners', method: 'get', params: { businessType: 'freight', enterpriseId: this.row.id, page: 1, pageSize: 100 }}).then(res => {
                const data = res && res.data || {}
                this.practitioners = data.list || []
                this.practitionersTotal = data.total != null ? data.total : this.practitioners.length
            }).catch(() => { this.practitioners = []; this.practitionersTotal = null })
        },
        // 质量信誉：货运企业信用排名按企业名称匹配信用等级
        fetchCredit(name) {
            request({ url: '/v1/freight/enterprise-rankings', method: 'get', params: { year: getBusinessYear() }}).then(res => {
                const data = res && res.data || {}
                const ranking = data.ranking || []
                const matched = ranking.find(item => item.name === name)
                this.creditGrade = matched && matched.grade || null
            }).catch(() => { this.creditGrade = null })
        },
        exportTable(table) {
            const csv = [table.columns.map(column => column.label), ...table.rows.map(row => table.columns.map(column => dash(row[column.key])))].map(row => row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(',')).join('\r\n')
            const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
            const link = document.createElement('a'); link.href = url; link.download = this.row.name + '-' + table.file + '.csv'; link.click(); URL.revokeObjectURL(url)
        }
    }
}
</script>
<style lang="scss" scoped>
.enterprise-detail { max-height: 770px; overflow-y: auto; overflow-x: hidden; padding-right: 6px; color: #263b5b; section { background: #fff; border: 1px solid #d6e5fa; border-radius: 6px; padding: 4px 14px 12px; margin-bottom: 12px; } h4 { margin: 10px 0; font-size: 14px; } h4::before { content: ''; display: inline-block; width: 3px; height: 14px; margin-right: 8px; background: #3287ff; vertical-align: -2px; } h4 small { color: #7c9cc4; font-weight: normal; font-size: 11px; margin-left: 8px; } }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; div { background: #eff6ff; border: 1px solid #bcd6ff; border-radius: 4px; padding: 10px; } span, strong { display: block; } span { color: #7890ae; font-size: 12px; } strong { margin-top: 7px; font-size: 19px; } small { margin-left: 4px; color: #8da7c7; font-size: 12px; } }
.fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 16px; margin-top: 10px; div { display: flex; align-items: baseline; gap: 8px; min-width: 0; padding: 10px 0; border-top: 1px dashed #e4edfa; font-size: 12px; } span { color: #8197b4; flex-shrink: 0; } strong { color: #20324c; overflow-wrap: anywhere; } }
.heading { display: flex; align-items: center; justify-content: space-between; } .heading h4 small { color: #7c9cc4; font-weight: normal; font-size: 11px; margin-left: 8px; }
.badge { color: #10a778; background: #e8f7f1; border-radius: 10px; padding: 2px 9px; &.warn { color: #d98221; background: #fff1df; } }
</style>
