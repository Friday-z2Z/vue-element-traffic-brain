<template>
    <div class="port-drill__stack">
        <!-- 企业基础信息：4 统计卡 + 备案信息栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>企业基础信息</h4>
                <!-- TODO-miss 拥堵状态标签无对应接口字段，按「无数据显示空态」要求移除，待接口确认后恢复 -->
                <span class="port-drill__tag is-info"><i class="el-icon-time" />企业库</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>货运车辆</span>
                    <div>{{ missText(recordStat.vehicles) }}<em>辆</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>从业人员</span>
                    <div>{{ missText(recordStat.staff) }}<em>人</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>本月运单</span>
                    <div>{{ missText(recordStat.orders) }}<em>单</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>质量信誉</span>
                    <div>{{ missText(recordStat.grade) }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>企业名称</span>
                    <p :title="basic.name">{{ missText(basic.name) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>统一社会信用代码</span>
                    <p>{{ missText(basic.creditCode) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>法定代表人</span>
                    <p>{{ missText(basic.legal) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>注册地址</span>
                    <p :title="basic.address">{{ missText(basic.address) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>所在区县</span>
                    <p>{{ missText(basic.region) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>经营范围</span>
                    <p :title="basic.business">{{ missText(basic.business) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>经营许可证号</span>
                    <p>{{ missText(basic.licenseNo) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>许可有效期</span>
                    <p>{{ missText(basic.licenseValid) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>货运车辆</span>
                    <p>{{ missText(recordStat.vehicles) }} 辆</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>从业人员</span>
                    <p>{{ missText(recordStat.staff) }} 人</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>联系人 / 电话</span>
                    <p>{{ missText(basic.contact) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>数据更新</span>
                    <p>{{ missText(basic.updatedAt) }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月运单量折线：无对应接口数据（TODO-miss），显示空态 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月运单量（单）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <Empty auto icon-hide class="port-drill__chart-empty" />
        </section>

        <!-- 名下货运车辆（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>名下货运车辆</h4>
                <el-button size="mini" type="primary" plain @click="onVehicleExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div v-if="vehicleColumns.length" class="port-drill__tr is-head" :style="gridColumns(vehicleColumns.length)">
                    <span v-for="(label, index) in vehicleColumns" :key="index">{{ label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in vehicleRows" :key="row.id" class="port-drill__tr" :style="gridColumns(vehicleColumns.length)">
                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                            <i v-if="cellBadge(vehicleColumns[index], cell)" :class="cellBadge(vehicleColumns[index], cell)">{{ cell }}</i>
                            <template v-else>{{ missText(cell) }}</template>
                        </span>
                    </div>
                </div>
                <div v-if="!vehicleRows.length" class="port-drill__empty">暂无数据</div>
            </div>
        </section>

        <!-- 从业人员（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>从业人员</h4>
                <el-button size="mini" type="primary" plain @click="onStaffExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div v-if="staffColumns.length" class="port-drill__tr is-head" :style="gridColumns(staffColumns.length)">
                    <span v-for="(label, index) in staffColumns" :key="index">{{ label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in staffRows" :key="row.id" class="port-drill__tr" :style="gridColumns(staffColumns.length)">
                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                            <i v-if="cellBadge(staffColumns[index], cell)" :class="cellBadge(staffColumns[index], cell)">{{ cell }}</i>
                            <template v-else>{{ missText(cell) }}</template>
                        </span>
                    </div>
                </div>
                <div v-if="!staffRows.length" class="port-drill__empty">暂无数据</div>
            </div>
        </section>
    </div>
</template>

<script>
import { exportCsv, mapKv, cellBadge, gridColumns } from './shared-miss'
import Empty from '@/components/Empty'
import { missText } from '@/views/screen/pages/page-two/utils'
import archiveMixin from './archiveMixin-miss'

// 档案 kv 标签 → 字段映射（5.3 接口 kv 按标签匹配覆盖，未匹配标签的字段显示空态 '-'）；
// 统计卡/栅格字段全部走档案 kv 口径（列表行 cells 列序由表定义动态决定，不再取行字段）
const BASIC_LABELS = {
    name: '企业名称',
    region: '所在区县',
    creditCode: '统一社会信用代码',
    legal: '法定代表人',
    address: '注册地址',
    business: '经营范围',
    licenseNo: '经营许可证号',
    licenseValid: '许可有效期',
    contact: '联系人 / 电话',
    updatedAt: '数据更新'
}

const STAT_LABELS = {
    vehicles: '货运车辆',
    staff: '从业人员',
    orders: '本月运单',
    grade: '质量信誉'
}

// 涉港企业分析弹窗·企业详情视图（企业列表行点击显隐切换，非二级弹窗）；
// 档案数据走 5.3/5.4 通用接口（kv 统计卡/栅格 + a1/a2 子表），子表列名走子表定义接口；
// 趋势图表无对应接口数据，显示空态
export default {
    name: 'PortEnterpriseDetail',
    components: { Empty },
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            recordStat: mapKv(null, STAT_LABELS),
            // 子表列名（子表定义接口返回后覆盖，columns 顺序即 cells 列序）
            vehicleColumns: [],
            staffColumns: [],
            vehicleRows: [],
            staffRows: []
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS, recordStat: STAT_LABELS }
        },
        childTables() {
            return [
                { target: 'vehicleRows', columns: 'vehicleColumns' },
                { target: 'staffRows', columns: 'staffColumns' }
            ]
        }
    },
    methods: {
        // 模板内使用的共享工具（Vue2 模板需 methods 显式注册）
        missText, cellBadge, gridColumns,
        onVehicleExport() {
            exportCsv('名下货运车辆', this.vehicleColumns, this.vehicleRows.map(row => row.cells || []))
        },
        onStaffExport() {
            exportCsv('从业人员', this.staffColumns, this.staffRows.map(row => row.cells || []))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
