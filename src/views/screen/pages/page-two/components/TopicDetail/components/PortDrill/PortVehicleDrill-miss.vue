<template>
    <ScreenDialog :visible="visible" :title="dialogTitle" :width="1080" @update:visible="$emit('update:visible', $event)">
        <template #header-extra>
            <button v-if="detail" class="port-drill__back" type="button" @click="backToAnalysis"><i class="el-icon-back" />返回上级</button>
        </template>
        <div v-if="visible" class="port-drill">
            <!-- 分析视图 ↔ 详情视图显隐切换（非二级弹窗），transition 前推/回拉动画 -->
            <transition :name="transitionName" mode="out-in" @enter="onViewEnter">
                <!-- 分析视图：图表 + 车辆明细列表（行点击进入详情） -->
                <div v-if="!detail" key="analysis" class="port-drill__stack">
                    <div class="port-drill__row2">
                        <section class="port-drill__card">
                            <div class="port-drill__head">
                                <h4>{{ ageChart.title }}</h4>
                                <span class="port-drill__info"><i class="el-icon-info" /></span>
                            </div>
                            <div ref="ageChart" class="port-drill__chart" />
                        </section>
                        <section class="port-drill__card">
                            <div class="port-drill__head">
                                <h4>{{ regionChartTitle }}</h4>
                                <span class="port-drill__info"><i class="el-icon-info" /></span>
                            </div>
                            <div class="port-drill__pie">
                                <div class="port-drill__pie-wrap">
                                    <Pie3DChart :data="regionPie" :distance="150" unit="辆" />
                                    <div class="port-drill__pie-center">
                                        <strong>{{ formatNumber(vehicleTotal) }}</strong>
                                        <span>合计</span>
                                    </div>
                                </div>
                                <ul class="port-drill__legend">
                                    <li v-for="item in regionPie" :key="item.name">
                                        <i class="port-drill__dot" :style="{ backgroundColor: item.color }" />
                                        <span class="port-drill__legend-name">{{ item.name }}</span>
                                        <span class="port-drill__legend-value">{{ formatNumber(item.value) }}</span>
                                        <span class="port-drill__legend-percent">{{ item.percent }}%</span>
                                    </li>
                                </ul>
                            </div>
                        </section>
                    </div>

                    <!-- 明细行对接 cards/vehicles/tables/{table}/rows 通用接口 -->
                    <section class="port-drill__card">
                        <div class="port-drill__head">
                            <h4>集卡车辆明细 TOP8</h4>
                            <span class="port-drill__info"><i class="el-icon-info" /></span>
                            <span class="port-drill__total">共 {{ filteredRows.length }} 条</span>
                            <el-button size="mini" type="primary" plain @click="onExport">导出</el-button>
                        </div>
                        <div class="port-drill__filter">
                            <span>车牌</span>
                            <el-input v-model.trim="keyword" size="mini" clearable placeholder="请输入关键词" />
                            <span>运行状态</span>
                            <el-select v-model="statusFilter" size="mini">
                                <el-option label="全部状态" value="" />
                                <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                            <span>能源类型</span>
                            <el-select v-model="energyFilter" size="mini">
                                <el-option label="全部能源" value="" />
                                <el-option v-for="item in energyOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </div>
                        <div class="port-drill__table">
                            <div class="port-drill__tr is-head" :style="gridStyle">
                                <span v-for="col in columns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                            </div>
                            <div class="port-drill__tbody">
                                <div v-for="row in filteredRows" :key="row.id" class="port-drill__tr is-clickable" :style="gridStyle" @click="openVehicleDetail(row)">
                                    <span v-for="col in columns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                                        <i v-if="col.key === 'status'" :class="['port-drill__badge', statusClass(row.status)]">{{ row.status }}</i>
                                        <template v-else>{{ row[col.key] }}</template>
                                    </span>
                                </div>
                            </div>
                            <div v-if="!filteredRows.length" class="port-drill__empty">暂无匹配数据</div>
                        </div>
                    </section>
                </div>

                <!-- 详情视图：当前记录面包屑 + 返回上级 -->
                <div v-else key="detail" class="port-drill__stack">
                    <div class="port-drill__detail-head">
                        <span class="port-drill__crumb">当前记录：<strong :title="detail.record.plate">{{ detail.record.plate }}</strong> · 来自 港城集卡车辆分析</span>
                    </div>
                    <PortVehicleDetail :record="detail.record" card="vehicles" :table="listTable" :data-version="dataVersion" />
                </div>
            </transition>
        </div>
    </ScreenDialog>
</template>

<script>
import * as echarts from 'echarts'
import { ScreenDialog } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { exportCsv, lightBarOption, mapCellsRow, uniqueValues } from './shared-miss'
import { getContainerVehicleDetail, getContainerCardRows } from '@/api/screen/port-container-miss'
import { toNum } from '@/views/screen/pages/page-two/utils'
import PortVehicleDetail from './PortVehicleDetail-miss'

// 车辆明细列序 = 车牌、所属企业、能源类型、车龄、运行状态（接口文档 4.3 口径，
// 与原型列相比无「注册地 / 是否从事危险货物运输」，待后端确认表定义后调整）
const VEHICLE_CELLS = ['plate', 'enterprise', 'energy', 'age', 'status']

const columns = [
    { key: 'plate', label: '车牌' },
    { key: 'enterprise', label: '所属企业' },
    { key: 'energy', label: '能源类型' },
    { key: 'age', label: '车龄' },
    { key: 'status', label: '运行状态' }
]

// 3D 环图配色：接口饼图数据按顺序取色（与演示 mock 同色系）
const PIE_COLORS = ['#2D7CFF', '#1B4FA8', '#17C0BC', '#8B72E8', '#5AA0FF', '#2D87FF']

// 涉港集卡专题·集卡车辆一级下钻弹窗（点击左侧「集卡车辆」模块打开）；
// 弹窗内「分析视图 ↔ 详情视图」为显隐切换（transition 动画，非二级弹窗）；
// 详情接口对接：车龄分布柱图 + 注册地分布饼图，明细表名从 main 分区 tables[].table 获取后走 rows 通用接口
export default {
    name: 'PortVehicleDrill',
    components: { ScreenDialog, Pie3DChart, PortVehicleDetail },
    props: {
        visible: Boolean,
        // 总览返回的 meta.dataVersion，详情请求原样回传
        dataVersion: { type: String, default: '' }
    },
    data() {
        return {
            keyword: '',
            statusFilter: '',
            energyFilter: '',
            columns,
            // 车辆列表（rows 接口返回后覆盖）：listTable 从 main 分区 tables[].table 获取
            rows: [],
            listTable: '',
            // 车龄分布柱图 / 注册地分布饼图（detail 接口返回后覆盖）
            ageChart: { title: '车龄分布', labels: [], values: [] },
            regionChartTitle: '注册地分布',
            regionGroups: [],
            // 详情视图：null 为分析视图，否则 { record }
            detail: null,
            // 返回上级标记：控制 transition 方向（前推/回拉）
            backing: false,
            chart: null
        }
    },
    computed: {
        gridStyle() {
            return { gridTemplateColumns: '1.1fr 2.2fr 1fr 0.9fr 1.1fr' }
        },
        // 筛选下拉选项按列表真实数据生成（表定义 filters 无查询接口，选项接口口径未知）
        statusOptions() {
            return uniqueValues(this.rows, 'status')
        },
        energyOptions() {
            return uniqueValues(this.rows, 'energy')
        },
        // 详情视图对应的弹窗标题
        dialogTitle() {
            return this.detail ? '集卡车辆详情' : '涉港集卡车辆分析'
        },
        transitionName() {
            return this.backing ? 'port-drill-back' : 'port-drill-fwd'
        },
        vehicleTotal() {
            return this.regionGroups.reduce((sum, item) => sum + item.value, 0)
        },
        // 3D 环图数据 + 图例百分比
        regionPie() {
            const total = this.vehicleTotal
            return this.regionGroups.map(item => ({
                ...item,
                percent: total ? (item.value / total * 100).toFixed(1) : '0.0'
            }))
        },
        filteredRows() {
            return this.rows.filter(row =>
                (!this.keyword || row.plate.includes(this.keyword)) &&
                (!this.statusFilter || row.status === this.statusFilter) &&
                (!this.energyFilter || row.energy === this.energyFilter))
        }
    },
    watch: {
        visible(value) {
            if (value) {
                // 先按演示值绘制，detail 接口返回后重画
                this.loadDetail()
                this.draw()
            } else {
                // 关闭弹窗复位到分析视图
                this.detail = null
                this.backing = false
                this.dispose()
            }
        }
    },
    beforeDestroy() {
        this.dispose()
    },
    methods: {
        // 车辆明细行 → 车辆详情
        openVehicleDetail(row) {
            this.backing = false
            this.detail = { record: row }
        },
        // 返回上级：回到分析视图（transition 回拉动画）
        backToAnalysis() {
            this.backing = true
            this.detail = null
        },
        // 视图进入动画结束后重画车龄分布（out-in 模式下 DOM 延迟挂载）
        onViewEnter() {
            if (!this.detail) this.draw()
        },
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        },
        statusClass(status) {
            return { 领驶中: 'is-blue', 在途: 'is-green', 停驶: 'is-gray' }[status] || 'is-gray'
        },
        // 涉港集卡车辆分析（main）：车龄分布柱图 + 注册地分布饼图，并取明细表名拉取车辆列表
        loadDetail() {
            getContainerVehicleDetail({ dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    // 无数据：柱图/饼图置空、列表置空
                    this.ageChart = { ...this.ageChart, values: [] }
                    this.regionGroups = []
                    this.rows = []
                    this.$nextTick(this.draw)
                    return
                }
                const data = (res && res.data) || {}
                const charts = data.charts || []
                const barChart = charts.find(item => item.kind === 'bar')
                if (barChart && Array.isArray(barChart.x)) {
                    const first = (barChart.series && barChart.series[0]) || {}
                    this.ageChart = {
                        title: barChart.title || this.ageChart.title,
                        labels: barChart.x,
                        values: Array.isArray(first.data) ? first.data.map(value => toNum(value, 0)) : []
                    }
                }
                const pieChart = charts.find(item => item.kind === 'pie')
                if (pieChart && Array.isArray(pieChart.data) && pieChart.data.length) {
                    this.regionChartTitle = pieChart.title || this.regionChartTitle
                    this.regionGroups = pieChart.data.map((item, index) => ({
                        name: item.name,
                        value: toNum(item.value, 0),
                        color: PIE_COLORS[index % PIE_COLORS.length]
                    }))
                }
                // 明细表名（t1…）从 main 分区 tables[].table 获取
                this.listTable = (Array.isArray(data.tables) && data.tables[0] && data.tables[0].table) || ''
                this.loadRows()
                this.$nextTick(this.draw)
            }).catch(() => {}) // 失败显示空态
        },
        // 车辆列表（rows 通用接口）：单页上限 100，固定拉第一页 100 条后本地过滤
        // TODO-miss 接口 total 可能超过单页上限，总数展示/翻页待后端确认分页方案后调整
        loadRows() {
            if (!this.listTable) return
            getContainerCardRows('vehicles', this.listTable, { page: 1, pageSize: 100, dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    this.rows = []
                    return
                }
                const data = (res && res.data) || {}
                const list = Array.isArray(data.list) ? data.list : []
                this.rows = list.map(item => mapCellsRow(item, VEHICLE_CELLS))
            }).catch(() => {}) // 失败显示空态
        },
        onExport() {
            exportCsv('集卡车辆明细', columns.map(col => col.label), this.filteredRows.map(row => columns.map(col => row[col.key])))
        },
        dispose() {
            if (this.chart) {
                this.chart.dispose()
                this.chart = null
            }
        },
        draw() {
            this.dispose()
            this.$nextTick(() => {
                const el = this.$refs.ageChart
                if (!el) return
                this.chart = echarts.init(Array.isArray(el) ? el[0] : el)
                // 纵轴按数据自适应：4 等分向上取整，万位刻度以「万」展示（与原型一致）
                const counts = this.ageChart.values
                const max = counts.length ? Math.max(...counts) : 0
                const step = Math.max(Math.ceil(max / 4), 1)
                this.chart.setOption(lightBarOption(this.ageChart.labels, counts, {
                    max: step * 4,
                    interval: step,
                    axisLabel: { color: '#8298b8', fontSize: 10, formatter: value => (value >= 10000 ? value / 10000 + '万' : value) }
                }))
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
