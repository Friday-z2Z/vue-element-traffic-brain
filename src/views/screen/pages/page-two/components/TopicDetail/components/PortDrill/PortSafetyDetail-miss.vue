<template>
    <div class="port-drill__stack">
        <!-- 预警类型统计：4 统计卡 + 类型档案栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>预警类型统计</h4>
                <span class="port-drill__tag is-info">安全监管·预警库</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>预警数量</span>
                    <div>{{ record.count }}<em>条</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>占预警总数</span>
                    <div>{{ record.share }}</div>
                </div>
                <div class="port-drill__stat">
                    <span>涉及企业</span>
                    <div>{{ record.enterprises }}<em>家</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>处置状态</span>
                    <div>{{ record.status }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>预警类型</span>
                    <p :title="record.type">{{ record.type }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>预警类别</span>
                    <p>{{ record.category }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>统计周期</span>
                    <p :title="basic.period">{{ basic.period }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>预警数量</span>
                    <p>{{ record.count }} 条</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>占预警总数</span>
                    <p>{{ record.share }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>涉及企业</span>
                    <p>{{ record.enterprises }} 家</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>涉及车辆</span>
                    <p>{{ basic.vehicles }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>主要发生区县</span>
                    <p>{{ basic.region }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>处置状态</span>
                    <p>{{ record.status }}</p>
                </div>
                <!-- TODO-miss 原型数据来源写作「联网树控」，按术语惯例修正为「联网联控」 -->
                <div class="port-drill__meta-item">
                    <span>数据来源</span>
                    <p :title="basic.source">{{ basic.source }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月该类预警折线 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月该类预警（起）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <div ref="trendChart" class="port-drill__chart" />
        </section>

        <!-- 涉及车辆清单 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>涉及车辆清单</h4>
                <el-button size="mini" type="primary" plain @click="onVehicleExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="vehicleGridStyle">
                    <span v-for="col in vehicleColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="(row, index) in vehicleRows" :key="index" class="port-drill__tr" :style="vehicleGridStyle">
                        <span v-for="col in vehicleColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                            <i v-if="col.key === 'status'" class="port-drill__badge is-red">{{ row.status }}</i>
                            <template v-else>{{ row[col.key] }}</template>
                        </span>
                    </div>
                </div>
            </div>
        </section>

        <!-- 涉及企业清单 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>涉及企业清单</h4>
                <el-button size="mini" type="primary" plain @click="onEnterpriseExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="enterpriseGridStyle">
                    <span v-for="col in enterpriseColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="(row, index) in enterpriseRows" :key="index" class="port-drill__tr" :style="enterpriseGridStyle">
                        <span v-for="col in enterpriseColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                            <i v-if="col.key === 'status'" :class="['port-drill__badge', enterpriseStatusClass(row.status)]">{{ row.status }}</i>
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

// TODO-miss 演示数据：以下均为原型 mock（统计卡/类型档案取自点击行，车辆/企业清单为固定 mock），待接口确认后替换
const basic = {
    period: '2026-10-24 ～ 2026-10-30（近 7 天）',
    vehicles: '54 辆',
    region: '北仑区',
    source: '安全监管·预警库（联网联控 + 卡口 + 浙运安）'
}

const trend = [4, 2, 2, 3, 2, 3, 4, 4, 2, 4, 3, 3]

const vehicleRows = [
    { plate: '浙B-H13C6', enterprise: '镇海石化物流有限公司', time: '2026-11-08 8:47', place: '江北区洪塘街道', remark: '经营许可证到期，车辆营运证仍有效', status: '处置中' },
    { plate: '浙B-H30G4', enterprise: '宁波安能物流有限公司', time: '2026-11-04 9:56', place: '鄞州区邱隘镇', remark: '经营许可证到期，车辆营运证仍有效', status: '处置中' },
    { plate: '浙B-H19J4', enterprise: '镇海石化物流有限公司', time: '2026-11-01 10:25', place: '镇海区蛟川街道', remark: '经营许可证到期，车辆营运证仍有效', status: '处置中' },
    { plate: '浙B-F76C5', enterprise: '浙江甬运物流有限公司', time: '2026-11-07 11:47', place: '宁海县西店镇', remark: '经营许可证到期，车辆营运证仍有效', status: '处置中' },
    { plate: '浙B-B79C8', enterprise: '宁波安运货运有限公司', time: '2026-11-03 12:25', place: '奉化区西坞街道', remark: '经营许可证到期，车辆营运证仍有效', status: '处置中' },
    { plate: '浙B-H41J6', enterprise: '宁波众联供应链有限公司', time: '2026-11-10 13:47', place: '慈溪市观海卫镇', remark: '经营许可证到期，车辆营运证仍有效', status: '处置中' },
    { plate: '浙B-P21E8', enterprise: '宁波众联供应链有限公司', time: '2026-11-02 14:16', place: '余姚市泗门镇', remark: '经营许可证到期，车辆营运证仍有效', status: '处置中' }
]

const enterpriseRows = [
    { name: '慈溪市通达货运有限公司', vehicles: '1 辆', count: '2 条', rate: '91.8%', status: '已办结' },
    { name: '镇海石化物流有限公司', vehicles: '1 辆', count: '11 条', rate: '77.3%', status: '整改中' },
    { name: '宁波安能物流有限公司', vehicles: '3 辆', count: '4 条', rate: '62.8%', status: '已办结' },
    { name: '镇海石化物流有限公司', vehicles: '3 辆', count: '3 条', rate: '88.1%', status: '已办结' },
    { name: '浙江甬运物流有限公司', vehicles: '2 辆', count: '7 条', rate: '73.7%', status: '已办结' },
    { name: '宁波安运货运有限公司', vehicles: '2 辆', count: '5 条', rate: '97.2%', status: '整改中' },
    { name: '宁波众联供应链有限公司', vehicles: '2 辆', count: '9 条', rate: '82.7%', status: '已办结' }
]

const vehicleColumns = [
    { key: 'plate', label: '车牌' },
    { key: 'enterprise', label: '所属企业' },
    { key: 'time', label: '发生时间' },
    { key: 'place', label: '发生地点' },
    { key: 'remark', label: '预警说明' },
    { key: 'status', label: '处置状态' }
]

const enterpriseColumns = [
    { key: 'name', label: '企业名称' },
    { key: 'vehicles', label: '涉及车辆' },
    { key: 'count', label: '预警数' },
    { key: 'rate', label: '办结率' },
    { key: 'status', label: '状态' }
]

// 安全预警监测分析弹窗·预警类型详情视图（预警明细行点击显隐切换，非二级弹窗）；
// 数据为演示 mock，待接口确认后替换数据源
export default {
    name: 'PortSafetyDetail',
    props: {
        record: { type: Object, required: true }
    },
    data() {
        return {
            basic,
            vehicleColumns,
            enterpriseColumns,
            vehicleRows,
            enterpriseRows,
            chart: null
        }
    },
    computed: {
        vehicleGridStyle() {
            return { gridTemplateColumns: '1fr 1.6fr 1.2fr 1.2fr 2fr 0.9fr' }
        },
        enterpriseGridStyle() {
            return { gridTemplateColumns: '2.2fr 1fr 0.9fr 0.9fr 0.9fr' }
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
        enterpriseStatusClass(status) {
            return { 已办结: 'is-green', 整改中: 'is-orange' }[status] || 'is-gray'
        },
        onVehicleExport() {
            exportCsv('涉及车辆清单', vehicleColumns.map(col => col.label), vehicleRows.map(row => vehicleColumns.map(col => row[col.key])))
        },
        onEnterpriseExport() {
            exportCsv('涉及企业清单', enterpriseColumns.map(col => col.label), enterpriseRows.map(row => enterpriseColumns.map(col => row[col.key])))
        },
        dispose() {
            if (this.chart) {
                this.chart.dispose()
                this.chart = null
            }
        },
        draw() {
            this.dispose()
            const el = this.$refs.trendChart
            if (!el) return
            this.chart = echarts.init(Array.isArray(el) ? el[0] : el)
            this.chart.setOption(lightLineOption(DETAIL_MONTH_LABELS, trend, ' 起'))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
