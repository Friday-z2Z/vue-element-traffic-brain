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
import { exportCsv, lightLineOption, mapKv, DETAIL_MONTH_LABELS } from './shared-miss'
import archiveMixin from './archiveMixin-miss'

// 档案 kv 标签 → 字段映射（5.2 接口 kv 按标签匹配覆盖，未匹配标签的字段显示空态）
const BASIC_LABELS = {
    period: '统计周期',
    vehicles: '涉及车辆',
    region: '主要发生区县',
    source: '数据来源'
}

// 档案子表列序按原型口径映射（接口文档未给出子表列定义）：
// a1 涉及车辆清单、a2 涉及企业清单，顺序与档案 detail.tables 引用一一对应
const VEHICLE_CELLS = ['plate', 'enterprise', 'time', 'place', 'remark', 'status']
const ENTERPRISE_CELLS = ['name', 'vehicles', 'count', 'rate', 'status']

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

// TODO-miss 近 12 个月预警趋势折线无对应接口数据，保留演示值
const trend = [4, 2, 2, 3, 2, 3, 4, 4, 2, 4, 3, 3]

// 安全预警监测分析弹窗·预警类型详情视图（预警明细行点击显隐切换，非二级弹窗）；
// 档案数据走 5.2/5.3 通用接口（kv 栅格 + a1/a2 子表），无档案字段显示空态
export default {
    name: 'PortSafetyDetail',
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            vehicleColumns,
            enterpriseColumns,
            vehicleRows: [],
            enterpriseRows: [],
            chart: null
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS }
        },
        childTables() {
            return [
                { target: 'vehicleRows', keys: VEHICLE_CELLS },
                { target: 'enterpriseRows', keys: ENTERPRISE_CELLS }
            ]
        },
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
            exportCsv('涉及车辆清单', vehicleColumns.map(col => col.label), this.vehicleRows.map(row => vehicleColumns.map(col => row[col.key])))
        },
        onEnterpriseExport() {
            exportCsv('涉及企业清单', enterpriseColumns.map(col => col.label), this.enterpriseRows.map(row => enterpriseColumns.map(col => row[col.key])))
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
