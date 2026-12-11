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
                    <div>{{ missText(recordStat.boxType) }}</div>
                </div>
                <div class="port-drill__stat">
                    <span>近 30 日进出港</span>
                    <div>{{ missText(recordStat.monthVisits) }}<em>次</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>港区准入</span>
                    <div>{{ missText(recordStat.portAccess) }}</div>
                </div>
                <div class="port-drill__stat">
                    <span>营运状态</span>
                    <div>{{ missText(recordStat.operationStatus) }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>车牌号</span>
                    <p :title="basic.plate">{{ missText(basic.plate) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>所属企业</span>
                    <p :title="basic.enterprise">{{ missText(basic.enterprise) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>集卡类型</span>
                    <p>{{ missText(basic.truckType) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>箱位</span>
                    <p>{{ missText(recordStat.boxType) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>港区准入</span>
                    <p>{{ missText(recordStat.portAccess) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>易港通账号</span>
                    <p>{{ missText(basic.ygtAccount) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>道路运输证号</span>
                    <p>{{ missText(basic.licenseNo) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>核定载质量</span>
                    <p>{{ missText(basic.load) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>注册日期</span>
                    <p>{{ missText(basic.registerDate) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>年审有效期</span>
                    <p>{{ missText(basic.annualValid) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>数据更新</span>
                    <p>{{ missText(basic.updatedAt) }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月本车进出港次数折线：无对应接口数据（TODO-miss），显示空态 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月本车进出港次数（次）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <Empty auto icon-hide class="port-drill__chart-empty" />
        </section>

        <!-- 近期进出港记录（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近期进出港记录</h4>
                <el-button size="mini" type="primary" plain @click="onGateExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div v-if="gateColumns.length" class="port-drill__tr is-head" :style="gridColumns(gateColumns.length)">
                    <span v-for="(label, index) in gateColumns" :key="index">{{ label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in gateRows" :key="row.id" class="port-drill__tr" :style="gridColumns(gateColumns.length)">
                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                            <i v-if="cellBadge(gateColumns[index], cell)" :class="cellBadge(gateColumns[index], cell)">{{ cell }}</i>
                            <template v-else>{{ missText(cell) }}</template>
                        </span>
                    </div>
                </div>
                <div v-if="!gateRows.length" class="port-drill__empty">暂无数据</div>
            </div>
        </section>

        <!-- 停车预约记录（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>停车预约记录</h4>
                <el-button size="mini" type="primary" plain @click="onBookingExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div v-if="bookingColumns.length" class="port-drill__tr is-head" :style="gridColumns(bookingColumns.length)">
                    <span v-for="(label, index) in bookingColumns" :key="index">{{ label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in bookingRows" :key="row.id" class="port-drill__tr" :style="gridColumns(bookingColumns.length)">
                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                            <i v-if="cellBadge(bookingColumns[index], cell)" :class="cellBadge(bookingColumns[index], cell)">{{ cell }}</i>
                            <template v-else>{{ missText(cell) }}</template>
                        </span>
                    </div>
                </div>
                <div v-if="!bookingRows.length" class="port-drill__empty">暂无数据</div>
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
    plate: '车牌号',
    enterprise: '所属企业',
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

// 集卡车辆分析弹窗·车辆详情视图（车辆明细行点击显隐切换，非二级弹窗）；
// 档案数据走 5.3/5.4 通用接口（kv 统计卡/栅格 + a1/a2 子表），子表列名走子表定义接口；
// 趋势图表无对应接口数据，显示空态
export default {
    name: 'PortVehicleDetail',
    components: { Empty },
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            recordStat: mapKv(null, STAT_LABELS),
            // 子表列名（子表定义接口返回后覆盖，columns 顺序即 cells 列序）
            gateColumns: [],
            bookingColumns: [],
            gateRows: [],
            bookingRows: []
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS, recordStat: STAT_LABELS }
        },
        childTables() {
            return [
                { target: 'gateRows', columns: 'gateColumns' },
                { target: 'bookingRows', columns: 'bookingColumns' }
            ]
        }
    },
    methods: {
        // 模板内使用的共享工具（Vue2 模板需 methods 显式注册）
        missText, cellBadge, gridColumns,
        onGateExport() {
            exportCsv('近期进出港记录', this.gateColumns, this.gateRows.map(row => row.cells || []))
        },
        onBookingExport() {
            exportCsv('停车预约记录', this.bookingColumns, this.bookingRows.map(row => row.cells || []))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
