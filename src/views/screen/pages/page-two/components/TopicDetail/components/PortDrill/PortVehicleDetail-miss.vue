<template>
    <div class="port-drill__stack">
        <!-- 集卡车辆信息：4 统计卡 + 车辆档案栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>集卡车辆信息</h4>
                <span class="port-drill__tag is-info">高清晰·集卡车辆库</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>箱位</span>
                    <div>{{ recordStat.boxType }}</div>
                </div>
                <div class="port-drill__stat">
                    <span>近 30 日进出港</span>
                    <div>{{ recordStat.monthVisits }}<em>次</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>港区准入</span>
                    <div>{{ recordStat.portAccess }}</div>
                </div>
                <div class="port-drill__stat">
                    <span>营运状态</span>
                    <div>{{ recordStat.operationStatus }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>车牌号</span>
                    <p :title="record.plate">{{ record.plate }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>所属企业</span>
                    <p :title="record.enterprise">{{ record.enterprise }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>集卡类型</span>
                    <p>{{ basic.truckType }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>箱位</span>
                    <p>{{ recordStat.boxType }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>港区准入</span>
                    <p>{{ recordStat.portAccess }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>易港通账号</span>
                    <p>{{ basic.ygtAccount }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>道路运输证号</span>
                    <p>{{ basic.licenseNo }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>核定载质量</span>
                    <p>{{ basic.load }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>注册日期</span>
                    <p>{{ basic.registerDate }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>年审有效期</span>
                    <p>{{ basic.annualValid }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>数据更新</span>
                    <p>{{ basic.updatedAt }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月本车进出港次数折线 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月本车进出港次数（次）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <div ref="portChart" class="port-drill__chart" />
        </section>

        <!-- 近期进出港记录 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近期进出港记录</h4>
                <el-button size="mini" type="primary" plain @click="onGateExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="gateGridStyle">
                    <span v-for="col in gateColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in gateRows" :key="row.time" class="port-drill__tr" :style="gateGridStyle">
                        <span v-for="col in gateColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                            <i v-if="col.key === 'status'" class="port-drill__badge is-green">{{ row.status }}</i>
                            <template v-else>{{ row[col.key] }}</template>
                        </span>
                    </div>
                </div>
            </div>
        </section>

        <!-- 停车预约记录 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>停车预约记录</h4>
                <el-button size="mini" type="primary" plain @click="onBookingExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="bookingGridStyle">
                    <span v-for="col in bookingColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in bookingRows" :key="row.orderNo" class="port-drill__tr" :style="bookingGridStyle">
                        <span v-for="col in bookingColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                            <i v-if="col.key === 'status'" :class="['port-drill__badge', bookingStatusClass(row.status)]">{{ row.status }}</i>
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

// TODO-miss 演示数据：以下均为原型 mock（除车牌号/所属企业取自点击行），待接口确认后替换
const basic = {
    truckType: '集装箱单车',
    ygtAccount: 'ygt_148600',
    licenseNo: '浙交运管-373601',
    load: '33.2 吨',
    registerDate: '2019-08-20',
    annualValid: '2026-12-03',
    updatedAt: '2026-11-11 08:00'
}

// TODO-miss 统计卡固定 mock：营运状态按原型展示「正常营运」，与列表「运行状态」（在途/领驶中/停驶）口径不同，待接口确认
const recordStat = { boxType: '双箱', monthVisits: 157, portAccess: '已开通', operationStatus: '正常营运' }

const portTrend = [84, 95, 93, 102, 101, 87, 86, 95, 95, 105, 108, 99]

const gateRows = [
    { time: '2026-11-02 08:26', gate: '北仑二期闸口', direction: '出港', containerNo: 'TCLU748899', status: '已放行' },
    { time: '2026-11-03 10:56', gate: '梅山闸口', direction: '进港', containerNo: 'TCLU362800', status: '已放行' },
    { time: '2026-11-04 12:38', gate: '大榭闸口', direction: '出港', containerNo: 'TCLU919899', status: '已放行' },
    { time: '2026-11-05 14:12', gate: '穿山闸口', direction: '进港', containerNo: 'TCLU732699', status: '已放行' },
    { time: '2026-11-06 16:47', gate: '北仑三期闸口', direction: '出港', containerNo: 'TCLU175600', status: '已放行' },
    { time: '2026-11-07 18:38', gate: '镇海闸口', direction: '进港', containerNo: 'TCLU946899', status: '已放行' }
]

const bookingRows = [
    { orderNo: 'YY10101', parking: '北仑集运中心停车场', period: '06:00-09:00', status: '已完成' },
    { orderNo: 'YY10102', parking: '霞浦物流园停车场', period: '09:00-12:00', status: '已完成' },
    { orderNo: 'YY10103', parking: '梅山保税港停车场', period: '13:00-16:00', status: '已入场' },
    { orderNo: 'YY10104', parking: '潮汇集卡驿站', period: '16:00-19:00', status: '待入场' },
    { orderNo: 'YY10105', parking: '霞浦物流园停车场', period: '19:00-22:00', status: '已完成' },
    { orderNo: 'YY10106', parking: '梅山保税港停车场', period: '08:00-11:00', status: '已取消' }
]

const gateColumns = [
    { key: 'time', label: '时间' },
    { key: 'gate', label: '闸口' },
    { key: 'direction', label: '方向' },
    { key: 'containerNo', label: '箱号' },
    { key: 'status', label: '状态' }
]

const bookingColumns = [
    { key: 'orderNo', label: '预约单号' },
    { key: 'parking', label: '停车场' },
    { key: 'period', label: '预约时段' },
    { key: 'status', label: '状态' }
]

// 集卡车辆分析弹窗·车辆详情视图（车辆明细行点击显隐切换，非二级弹窗）；
// 数据为演示 mock，待接口确认后替换数据源
export default {
    name: 'PortVehicleDetail',
    props: {
        record: { type: Object, required: true }
    },
    data() {
        return {
            basic,
            recordStat,
            gateColumns,
            bookingColumns,
            gateRows,
            bookingRows,
            chart: null
        }
    },
    computed: {
        gateGridStyle() {
            return { gridTemplateColumns: '1.5fr 1.3fr 0.7fr 1.3fr 0.8fr' }
        },
        bookingGridStyle() {
            return { gridTemplateColumns: '1fr 1.9fr 1.2fr 0.9fr' }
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
        bookingStatusClass(status) {
            return { 已完成: 'is-green', 已入场: 'is-green', 待入场: 'is-orange', 已取消: 'is-red' }[status] || 'is-gray'
        },
        onGateExport() {
            exportCsv('近期进出港记录', gateColumns.map(col => col.label), gateRows.map(row => gateColumns.map(col => row[col.key])))
        },
        onBookingExport() {
            exportCsv('停车预约记录', bookingColumns.map(col => col.label), bookingRows.map(row => bookingColumns.map(col => row[col.key])))
        },
        dispose() {
            if (this.chart) {
                this.chart.dispose()
                this.chart = null
            }
        },
        draw() {
            this.dispose()
            const el = this.$refs.portChart
            if (!el) return
            this.chart = echarts.init(Array.isArray(el) ? el[0] : el)
            this.chart.setOption(lightLineOption(DETAIL_MONTH_LABELS, portTrend, ' 次'))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
