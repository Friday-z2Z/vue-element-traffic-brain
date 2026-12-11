<template>
    <div class="port-drill__stack">
        <!-- 企业基础信息：4 统计卡 + 备案信息栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>企业基础信息</h4>
                <span class="port-drill__tag is-warn">易拥堵</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />企业库</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>货运车辆</span>
                    <div>{{ recordStat.vehicles }}<em>辆</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>从业人员</span>
                    <div>{{ recordStat.staff }}<em>人</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>本月运单</span>
                    <div>{{ recordStat.orders }}<em>单</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>质量信誉</span>
                    <div>{{ recordStat.grade }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>企业名称</span>
                    <p :title="record.name">{{ record.name }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>统一社会信用代码</span>
                    <p>{{ basic.creditCode }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>法定代表人</span>
                    <p>{{ basic.legal }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>注册地址</span>
                    <p :title="basic.address">{{ basic.address }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>所在区县</span>
                    <p>{{ record.region }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>经营范围</span>
                    <p :title="basic.business">{{ basic.business }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>经营许可证号</span>
                    <p>{{ basic.licenseNo }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>许可有效期</span>
                    <p>{{ basic.licenseValid }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>货运车辆</span>
                    <p>{{ recordStat.vehicles }} 辆</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>从业人员</span>
                    <p>{{ recordStat.staff }} 人</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>联系人 / 电话</span>
                    <p>{{ basic.contact }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>数据更新</span>
                    <p>{{ basic.updatedAt }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月运单量折线 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月运单量（单）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <div ref="orderChart" class="port-drill__chart" />
        </section>

        <!-- 名下货运车辆 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>名下货运车辆</h4>
                <el-button size="mini" type="primary" plain @click="onVehicleExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="vehicleGridStyle">
                    <span v-for="col in vehicleColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in vehicleRows" :key="row.plate" class="port-drill__tr" :style="vehicleGridStyle">
                        <span v-for="col in vehicleColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                            <i v-if="col.key === 'status'" :class="['port-drill__badge', vehicleStatusClass(row.status)]">{{ row.status }}</i>
                            <template v-else>{{ row[col.key] }}</template>
                        </span>
                    </div>
                </div>
            </div>
        </section>

        <!-- 从业人员 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>从业人员</h4>
                <el-button size="mini" type="primary" plain @click="onStaffExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="staffGridStyle">
                    <span v-for="col in staffColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in staffRows" :key="row.name" class="port-drill__tr" :style="staffGridStyle">
                        <span v-for="col in staffColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                            <i v-if="col.key === 'status'" class="port-drill__badge is-green">{{ row.status }}</i>
                            <template v-else>{{ row[col.key] }}</template>
                        </span>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import * as echarts from 'echarts'
import { exportCsv, lightLineOption, mapKv, DETAIL_MONTH_LABELS } from './shared-miss'
import archiveMixin from './archiveMixin-miss'

// 档案 kv 标签 → 字段映射（5.2 接口 kv 按标签匹配覆盖，未匹配标签的字段显示空态）
const BASIC_LABELS = {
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

// 档案子表列序按原型口径映射（接口文档未给出子表列定义）：
// a1 名下货运车辆、a2 从业人员，顺序与档案 detail.tables 引用一一对应
const VEHICLE_CELLS = ['plate', 'type', 'load', 'status']
const STAFF_CELLS = ['name', 'cert', 'post', 'status']

const vehicleColumns = [
    { key: 'plate', label: '车牌号' },
    { key: 'type', label: '车辆类型' },
    { key: 'load', label: '核定载质量', num: true },
    { key: 'status', label: '状态' }
]

const staffColumns = [
    { key: 'name', label: '姓名' },
    { key: 'cert', label: '资格证号' },
    { key: 'post', label: '岗位' },
    { key: 'status', label: '状态' }
]

// TODO-miss 近 12 个月运单量折线无对应接口数据，保留演示值
const orderTrend = [236, 224, 252, 242, 271, 256, 239, 268, 253, 282, 251, 269]

// 涉港企业分析弹窗·企业详情视图（企业列表行点击显隐切换，非二级弹窗）；
// 档案数据走 5.2/5.3 通用接口（kv 统计卡/栅格 + a1/a2 子表），无档案字段显示空态
export default {
    name: 'PortEnterpriseDetail',
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            recordStat: mapKv(null, STAT_LABELS),
            vehicleColumns,
            staffColumns,
            vehicleRows: [],
            staffRows: [],
            chart: null
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS, recordStat: STAT_LABELS }
        },
        childTables() {
            return [
                { target: 'vehicleRows', keys: VEHICLE_CELLS },
                { target: 'staffRows', keys: STAFF_CELLS }
            ]
        },
        vehicleGridStyle() {
            return { gridTemplateColumns: '1.2fr 1.6fr 1fr 1fr' }
        },
        staffGridStyle() {
            return { gridTemplateColumns: '1fr 1.4fr 1.2fr 1fr' }
        }
    },
    mounted() {
        // 视图随 transition 重新挂载，挂载后立即绘制
        this.$nextTick(this.draw)
    },
    beforeDestroy() {
        this.dispose()
    },
    methods: {
        vehicleStatusClass(status) {
            return { 正常营运: 'is-green', 年审到期: 'is-orange', 临近逾期: 'is-red' }[status] || 'is-gray'
        },
        onVehicleExport() {
            exportCsv('名下货运车辆', vehicleColumns.map(col => col.label), this.vehicleRows.map(row => vehicleColumns.map(col => row[col.key])))
        },
        onStaffExport() {
            exportCsv('从业人员', staffColumns.map(col => col.label), this.staffRows.map(row => staffColumns.map(col => row[col.key])))
        },
        dispose() {
            if (this.chart) {
                this.chart.dispose()
                this.chart = null
            }
        },
        draw() {
            this.dispose()
            const el = this.$refs.orderChart
            if (!el) return
            this.chart = echarts.init(Array.isArray(el) ? el[0] : el)
            this.chart.setOption(lightLineOption(DETAIL_MONTH_LABELS, orderTrend, ' 单'))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
