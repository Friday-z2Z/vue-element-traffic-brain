<template>
    <ScreenDialog :visible="visible" :title="dialogTitle" :width="1080" @update:visible="$emit('update:visible', $event)">
        <template #header-extra>
            <button v-if="detail" class="port-drill__back" type="button" @click="backToAnalysis"><i class="el-icon-back" />返回上级</button>
        </template>
        <div v-if="visible" class="port-drill">
            <!-- 分析视图 ↔ 详情视图显隐切换（非二级弹窗），transition 前推/回拉动画 -->
            <transition :name="transitionName" mode="out-in" @enter="onViewEnter">
                <!-- 分析视图：图表 + 提箱超时明细列表（行点击进入详情） -->
                <div v-if="!detail" key="analysis" class="port-drill__stack">
                    <div class="port-drill__row2">
                        <section class="port-drill__card">
                            <div class="port-drill__head">
                                <h4>{{ durationChart.title }}</h4>
                                <span class="port-drill__info"><i class="el-icon-info" /></span>
                                <span class="port-drill__tag is-warn">易拥堵</span>
                                <span class="port-drill__tag is-info"><i class="el-icon-time" />实时</span>
                            </div>
                            <div ref="durationChart" class="port-drill__chart" />
                        </section>
                        <section class="port-drill__card">
                            <div class="port-drill__head">
                                <h4>{{ avgChart.title }}</h4>
                                <span class="port-drill__info"><i class="el-icon-info" /></span>
                                <span class="port-drill__tag is-warn">易拥堵</span>
                                <span class="port-drill__tag is-info"><i class="el-icon-time" />月更新</span>
                            </div>
                            <div ref="avgChart" class="port-drill__chart" />
                        </section>
                    </div>

                    <!-- TODO-miss 明细行数据无接口（文档仅提供表格列/筛选项定义），保留演示数据 -->
                    <section class="port-drill__card">
                        <div class="port-drill__head">
                            <h4>提箱超时明细 TOP8</h4>
                            <span class="port-drill__info"><i class="el-icon-info" /></span>
                            <span class="port-drill__total">共 {{ filteredRows.length }} 条</span>
                            <el-button size="mini" type="primary" plain @click="onExport">导出</el-button>
                        </div>
                        <div class="port-drill__filter">
                            <span>提箱单号</span>
                            <el-input v-model.trim="keyword" size="mini" clearable placeholder="请输入关键词" />
                            <span>状态</span>
                            <el-select v-model="statusFilter" size="mini">
                                <el-option label="全部状态" value="" />
                                <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </div>
                        <div class="port-drill__table">
                            <div class="port-drill__tr is-head" :style="gridStyle">
                                <span v-for="col in columns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                            </div>
                            <div class="port-drill__tbody">
                                <div v-for="row in filteredRows" :key="row.order" class="port-drill__tr is-clickable" :style="gridStyle" @click="openPickupDetail(row)">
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
                        <span class="port-drill__crumb">当前记录：<strong :title="detail.record.order">{{ detail.record.order }}</strong> · 来自 提箱效率分析</span>
                    </div>
                    <PortPickupDetail :record="detail.record" />
                </div>
            </transition>
        </div>
    </ScreenDialog>
</template>

<script>
import * as echarts from 'echarts'
import { ScreenDialog } from '@/views/screen/components'
import { exportCsv, lightBarOption, lightLineOption } from './shared-miss'
import { getContainerPickupDetail } from '@/api/screen/port-container-miss'
import { toNum } from '@/views/screen/pages/page-two/utils'
import PortPickupDetail from './PortPickupDetail-miss'

// TODO-miss 提箱超时明细行数据无接口（文档仅提供表格列/筛选项定义），以下列表为演示数据
const orderRows = [
    { order: 'TX20261101', enterprise: '宁波顺通运输有限公司', plate: '浙BD8904', book: '08:00', actual: '16:20', duration: '8.3h', status: '超时' },
    { order: 'TX20261102', enterprise: '宁波宏远货运有限公司', plate: '浙BF6H03', book: '08:30', actual: '13:10', duration: '4.7h', status: '超时' },
    { order: 'TX20261103', enterprise: '宁波众联供应链有限公司', plate: '浙BS3M8B', book: '09:00', actual: '12:40', duration: '3.7h', status: '正常' },
    { order: 'TX20261104', enterprise: '宁波捷通联运有限公司', plate: '浙BEK034', book: '09:20', actual: '13:05', duration: '3.8h', status: '正常' },
    { order: 'TX20261105', enterprise: '宁波宏远供应链有限公司', plate: '浙BJ7807', book: '10:00', actual: '15:30', duration: '5.5h', status: '超时' },
    { order: 'TX20261106', enterprise: '宁波众联供应链有限公司', plate: '浙BY36E7', book: '10:30', actual: '14:20', duration: '3.8h', status: '正常' },
    { order: 'TX20261107', enterprise: '宁波甬舟联运有限公司', plate: '浙BA0C1X', book: '11:00', actual: '14:50', duration: '3.8h', status: '正常' },
    { order: 'TX20261108', enterprise: '宁波安能运输有限公司', plate: '浙BL4K45', book: '11:30', actual: '15:10', duration: '4.1h', status: '正常' }
]

const columns = [
    { key: 'order', label: '提箱单号' },
    { key: 'enterprise', label: '所属企业' },
    { key: 'plate', label: '车牌' },
    { key: 'book', label: '预约时间', num: true },
    { key: 'actual', label: '实际提箱', num: true },
    { key: 'duration', label: '时长', num: true },
    { key: 'status', label: '状态' }
]

// 涉港集卡专题·提箱效率一级下钻弹窗（点击右侧「提箱效率」模块打开）；
// 弹窗内「分析视图 ↔ 详情视图」为显隐切换（transition 动画，非二级弹窗）；
// 详情接口对接：时长分布柱图 + 平均提箱时长折线（无数据/请求失败显示空态），明细行数据保留演示值
export default {
    name: 'PortPickupDrill',
    components: { ScreenDialog, PortPickupDetail },
    props: {
        visible: Boolean,
        // 总览返回的 meta.dataVersion，详情请求原样回传
        dataVersion: { type: String, default: '' }
    },
    data() {
        return {
            keyword: '',
            statusFilter: '',
            statusOptions: ['正常', '超时'],
            columns,
            // 2 图表（detail 接口返回后覆盖，无数据/请求失败显示空态）：时长分布柱图 / 平均提箱时长折线
            durationChart: { title: '入港预约→提箱时长分布（单）', labels: [], values: [] },
            avgChart: { title: '近12个月平均提箱时长（小时）', labels: [], values: [] },
            // 详情视图：null 为分析视图，否则 { record }
            detail: null,
            // 返回上级标记：控制 transition 方向（前推/回拉）
            backing: false,
            charts: []
        }
    },
    computed: {
        gridStyle() {
            return { gridTemplateColumns: '1.1fr 1.9fr 1fr 0.9fr 0.9fr 0.7fr 0.8fr' }
        },
        // 详情视图对应的弹窗标题
        dialogTitle() {
            return this.detail ? '提箱超时详情' : '提箱效率分析'
        },
        transitionName() {
            return this.backing ? 'port-drill-back' : 'port-drill-fwd'
        },
        filteredRows() {
            return orderRows.filter(row =>
                (!this.keyword || row.order.includes(this.keyword)) &&
                (!this.statusFilter || row.status === this.statusFilter))
        }
    },
    watch: {
        visible(value) {
            if (value) {
                // 请求详情并绘制图表（detail 接口返回后覆盖）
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
        // 提箱超时明细行 → 提箱超时详情
        openPickupDetail(row) {
            this.backing = false
            this.detail = { record: row }
        },
        // 返回上级：回到分析视图（transition 回拉动画）
        backToAnalysis() {
            this.backing = true
            this.detail = null
        },
        // 视图进入动画结束后重画分析视图图表（out-in 模式下 DOM 延迟挂载）
        onViewEnter() {
            if (!this.detail) this.draw()
        },
        statusClass(status) {
            return { 超时: 'is-red', 正常: 'is-green' }[status] || 'is-gray'
        },
        // 提箱效率分析（main）：时长分布柱图 + 平均提箱时长折线
        loadDetail() {
            getContainerPickupDetail({ dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    // 无数据：柱图/折线置空
                    this.durationChart = { ...this.durationChart, values: [] }
                    this.avgChart = { ...this.avgChart, values: [] }
                    this.$nextTick(this.draw)
                    return
                }
                const data = (res && res.data) || {}
                // 顺序：时长分布柱图 → 平均提箱时长折线
                const [durationC, avgC] = data.charts || []
                if (durationC && durationC.kind === 'bar' && Array.isArray(durationC.x)) {
                    const first = (durationC.series && durationC.series[0]) || {}
                    if (Array.isArray(first.data)) {
                        this.durationChart = { title: durationC.title || this.durationChart.title, labels: durationC.x, values: first.data.map(value => toNum(value, 0)) }
                    }
                }
                if (avgC && avgC.kind === 'line' && Array.isArray(avgC.x)) {
                    const first = (avgC.series && avgC.series[0]) || {}
                    if (Array.isArray(first.data)) {
                        this.avgChart = { title: avgC.title || this.avgChart.title, labels: avgC.x, values: first.data.map(value => toNum(value, 0)) }
                    }
                }
                this.$nextTick(this.draw)
            }).catch(() => {}) // 失败显示空态
        },
        onExport() {
            exportCsv('提箱超时明细', columns.map(col => col.label), this.filteredRows.map(row => columns.map(col => row[col.key])))
        },
        dispose() {
            this.charts.forEach(chart => chart.dispose())
            this.charts = []
        },
        draw() {
            this.dispose()
            this.$nextTick(() => {
                [
                    ['durationChart', lightBarOption(this.durationChart.labels, this.durationChart.values)],
                    ['avgChart', lightLineOption(this.avgChart.labels, this.avgChart.values, ' 小时')]
                ].forEach(([ref, option]) => {
                    const el = this.$refs[ref]
                    if (!el) return
                    const chart = echarts.init(Array.isArray(el) ? el[0] : el)
                    chart.setOption(option)
                    this.charts.push(chart)
                })
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
