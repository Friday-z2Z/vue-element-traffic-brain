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
import { exportCsv, lightLineOption, DETAIL_MONTH_LABELS } from './shared-miss'

// TODO-miss 演示数据：以下均为原型 mock（除企业名称/区县取自点击行），待接口确认后替换
const basic = {
    creditCode: '91330256MA2C3106',
    legal: '胡海波',
    address: '海曙区集士港镇299号',
    business: '道路货物运输（普通货运 / 集装箱运输）',
    licenseNo: '浙交运管-727029',
    licenseValid: '2021-06-23 至 2026-06-23',
    contact: '胡海波 0574-8642376',
    updatedAt: '2026-11-11 08:00'
}

const recordStat = { vehicles: 229, staff: 276, orders: 883, grade: 'B 级' }
const orderTrend = [236, 224, 252, 242, 271, 256, 239, 268, 253, 282, 251, 269]

const vehicleRows = [
    { plate: '浙B-10253', type: '重型半挂牵引车', load: '20.0吨', status: '正常营运' },
    { plate: '浙B-11381', type: '厢式货车', load: '32.4吨', status: '正常营运' },
    { plate: '浙B-12039', type: '集装箱半挂车', load: '24.8吨', status: '年审到期' },
    { plate: '浙B-13124', type: '危险品运输车', load: '37.1吨', status: '正常营运' },
    { plate: '浙B-14681', type: '重型自卸车', load: '30.5吨', status: '临近逾期' },
    { plate: '浙B-15809', type: '冷藏车', load: '22.9吨', status: '正常营运' }
]

const staffRows = [
    { name: '胡建平', cert: 'JY-727029', post: '驾驶员', status: '在岗' },
    { name: '沈海波', cert: 'JY-727029', post: '押运员', status: '在岗' },
    { name: '胡国强', cert: 'JY-727029', post: '安全员', status: '在岗' },
    { name: '胡海波', cert: 'JY-727029', post: '调度员', status: '在岗' },
    { name: '徐振宇', cert: 'JY-727029', post: '驾驶员', status: '在岗' },
    { name: '李国强', cert: 'JY-727029', post: '装卸管理员', status: '在岗' }
]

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

// 涉港企业分析弹窗·企业详情视图（企业列表行点击显隐切换，非二级弹窗）；
// 数据为演示 mock，待接口确认后替换数据源
export default {
    name: 'PortEnterpriseDetail',
    props: {
        record: { type: Object, required: true }
    },
    data() {
        return {
            basic,
            recordStat,
            vehicleColumns,
            staffColumns,
            vehicleRows,
            staffRows,
            chart: null
        }
    },
    computed: {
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
            exportCsv('名下货运车辆', vehicleColumns.map(col => col.label), vehicleRows.map(row => vehicleColumns.map(col => row[col.key])))
        },
        onStaffExport() {
            exportCsv('从业人员', staffColumns.map(col => col.label), staffRows.map(row => staffColumns.map(col => row[col.key])))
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
