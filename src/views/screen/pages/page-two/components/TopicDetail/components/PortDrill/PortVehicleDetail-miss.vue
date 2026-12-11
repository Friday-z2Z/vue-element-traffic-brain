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
import { exportCsv, lightLineOption, mapKv, DETAIL_MONTH_LABELS } from './shared-miss'
import archiveMixin from './archiveMixin-miss'

// 档案 kv 标签 → 字段映射（5.2 接口 kv 按标签匹配覆盖，未匹配标签的字段显示空态）
const BASIC_LABELS = {
    truckType: '集卡类型',
    ygtAccount: '易港通账号',
    licenseNo: '道路运输证号',
    load: '核定载质量',
    registerDate: '注册日期',
    annualValid: '年审有效期',
    updatedAt: '数据更新'
}

// TODO-miss 统计卡「营运状态」取自档案 kv，与列表「运行状态」（在途/领驶中/停驶）口径可能不同，待接口确认
const STAT_LABELS = {
    boxType: '箱位',
    monthVisits: '近 30 日进出港',
    portAccess: '港区准入',
    operationStatus: '营运状态'
}

// 档案子表列序按原型口径映射（接口文档未给出子表列定义）：
// a1 近期进出港记录、a2 停车预约记录，顺序与档案 detail.tables 引用一一对应
const GATE_CELLS = ['time', 'gate', 'direction', 'containerNo', 'status']
const BOOKING_CELLS = ['orderNo', 'parking', 'period', 'status']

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

// TODO-miss 近 12 个月进出港次数折线无对应接口数据，保留演示值
const portTrend = [84, 95, 93, 102, 101, 87, 86, 95, 95, 105, 108, 99]

// 集卡车辆分析弹窗·车辆详情视图（车辆明细行点击显隐切换，非二级弹窗）；
// 档案数据走 5.2/5.3 通用接口（kv 统计卡/栅格 + a1/a2 子表），无档案字段显示空态
export default {
    name: 'PortVehicleDetail',
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            recordStat: mapKv(null, STAT_LABELS),
            gateColumns,
            bookingColumns,
            gateRows: [],
            bookingRows: [],
            chart: null
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS, recordStat: STAT_LABELS }
        },
        childTables() {
            return [
                { target: 'gateRows', keys: GATE_CELLS },
                { target: 'bookingRows', keys: BOOKING_CELLS }
            ]
        },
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
            exportCsv('近期进出港记录', gateColumns.map(col => col.label), this.gateRows.map(row => gateColumns.map(col => row[col.key])))
        },
        onBookingExport() {
            exportCsv('停车预约记录', bookingColumns.map(col => col.label), this.bookingRows.map(row => bookingColumns.map(col => row[col.key])))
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
