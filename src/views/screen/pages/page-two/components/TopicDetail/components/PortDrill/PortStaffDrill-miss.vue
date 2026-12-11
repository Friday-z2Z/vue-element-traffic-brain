<template>
    <ScreenDialog :visible="visible" :title="dialogTitle" :width="1080" @update:visible="$emit('update:visible', $event)">
        <template #header-extra>
            <button v-if="detail" class="port-drill__back" type="button" @click="backToAnalysis"><i class="el-icon-back" />返回上级</button>
        </template>
        <div v-if="visible" class="port-drill">
            <!-- 分析视图 ↔ 详情视图显隐切换（非二级弹窗），transition 前推/回拉动画 -->
            <transition :name="transitionName" mode="out-in">
                <!-- 分析视图：年龄结构 + 人员明细列表（行点击进入详情） -->
                <div v-if="!detail" key="analysis" class="port-drill__stack">
                    <section class="port-drill__card">
                        <div class="port-drill__head">
                            <h4>{{ ageChartTitle }}</h4>
                            <span class="port-drill__info"><i class="el-icon-info" /></span>
                        </div>
                        <div class="port-drill__pie">
                            <div class="port-drill__pie-wrap">
                                <Pie3DChart :data="agePie" :distance="100" unit="人" />
                                <div class="port-drill__pie-center">
                                    <strong>{{ formatNumber(staffTotal) }}</strong>
                                    <span>合计</span>
                                </div>
                            </div>
                            <ul class="port-drill__legend">
                                <li v-for="item in agePie" :key="item.name">
                                    <i class="port-drill__dot" :style="{ backgroundColor: item.color }" />
                                    <span class="port-drill__legend-name">{{ item.name }}</span>
                                    <span class="port-drill__legend-value">{{ formatNumber(item.value) }}</span>
                                    <span class="port-drill__legend-percent">{{ item.percent }}%</span>
                                </li>
                            </ul>
                        </div>
                    </section>

                    <!-- TODO-miss 明细行数据无接口（文档仅提供表格列/筛选项定义），保留演示数据 -->
                    <section class="port-drill__card">
                        <div class="port-drill__head">
                            <h4>人员明细</h4>
                            <span class="port-drill__info"><i class="el-icon-info" /></span>
                            <span class="port-drill__total">共 {{ filteredRows.length }} 条</span>
                            <el-button size="mini" type="primary" plain @click="onExport">导出</el-button>
                        </div>
                        <div class="port-drill__filter">
                            <span>姓名</span>
                            <el-input v-model.trim="keyword" size="mini" clearable placeholder="请输入关键词" />
                            <span>是否从事危险货物运输</span>
                            <el-select v-model="dangerFilter" size="mini">
                                <el-option label="全部" value="" />
                                <el-option label="是" value="是" />
                                <el-option label="否" value="否" />
                            </el-select>
                            <span>岗位</span>
                            <el-select v-model="postFilter" size="mini">
                                <el-option label="全部岗位" value="" />
                                <el-option v-for="item in postOptions" :key="item" :label="item" :value="item" />
                            </el-select>
                        </div>
                        <div class="port-drill__table">
                            <div class="port-drill__tr is-head" :style="gridStyle">
                                <span v-for="col in columns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                            </div>
                            <div class="port-drill__tbody">
                                <div v-for="row in filteredRows" :key="row.name" class="port-drill__tr is-clickable" :style="gridStyle" @click="openStaffDetail(row)">
                                    <span v-for="col in columns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ row[col.key] }}</span>
                                </div>
                            </div>
                            <div v-if="!filteredRows.length" class="port-drill__empty">暂无匹配数据</div>
                        </div>
                    </section>
                </div>

                <!-- 详情视图：当前记录面包屑 + 返回上级 -->
                <div v-else key="detail" class="port-drill__stack">
                    <div class="port-drill__detail-head">
                        <span class="port-drill__crumb">当前记录：<strong :title="detail.record.name">{{ detail.record.name }}</strong> · 来自 港城集卡从业人员分析</span>
                    </div>
                    <PortStaffDetail :record="detail.record" />
                </div>
            </transition>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { exportCsv } from './shared-miss'
import { getContainerPractitionerDetail } from '@/api/screen/port-container-miss'
import { toNum } from '@/views/screen/pages/page-two/utils'
import PortStaffDetail from './PortStaffDetail-miss'

// TODO-miss 人员明细行数据无接口，以下列表为演示数据
const staffRows = [
    { name: '王强', enterprise: '宁波众联供应链有限公司', post: '堆场作业人员', age: 24, danger: '是' },
    { name: '李伟', enterprise: '宁波众联运输有限公司', post: '集卡驾驶员', age: 28, danger: '否' },
    { name: '张军', enterprise: '宁波众联供应链有限公司', post: '集卡驾驶员', age: 32, danger: '否' },
    { name: '陈磊', enterprise: '宁波捷通联运有限公司', post: '集卡驾驶员', age: 36, danger: '否' },
    { name: '刘勇', enterprise: '宁波宏远供应链有限公司', post: '堆场作业人员', age: 40, danger: '是' },
    { name: '杨涛', enterprise: '宁波众联供应链有限公司', post: '集卡驾驶员', age: 44, danger: '否' },
    { name: '赵明', enterprise: '宁波甬舟联运有限公司', post: '集卡驾驶员', age: 48, danger: '否' },
    { name: '周刚', enterprise: '宁波安能运输有限公司', post: '集卡驾驶员', age: 52, danger: '否' }
]

const columns = [
    { key: 'name', label: '姓名' },
    { key: 'enterprise', label: '所属企业' },
    { key: 'post', label: '岗位' },
    { key: 'age', label: '年龄', num: true },
    { key: 'danger', label: '是否从事危险货物运输' }
]

// 3D 环图配色：接口饼图数据按顺序取色（与演示 mock 同色系）
const PIE_COLORS = ['#5AA0FF', '#2D7CFF', '#1B63D9', '#17C0BC', '#8B72E8', '#2D87FF']

// 涉港集卡专题·从业人员一级下钻弹窗（点击左侧「从业人员」模块打开）；
// 弹窗内「分析视图 ↔ 详情视图」为显隐切换（transition 动画，非二级弹窗）；
// 详情接口对接：年龄结构饼图，明细行数据保留演示值
export default {
    name: 'PortStaffDrill',
    components: { ScreenDialog, Pie3DChart, PortStaffDetail },
    props: {
        visible: Boolean,
        // 总览返回的 meta.dataVersion，详情请求原样回传
        dataVersion: { type: String, default: '' }
    },
    data() {
        return {
            keyword: '',
            dangerFilter: '',
            postFilter: '',
            postOptions: ['集卡驾驶员', '堆场作业人员'],
            columns,
            // 年龄结构饼图（detail 接口返回后覆盖）
            ageChartTitle: '年龄结构',
            ageGroups: [],
            // 详情视图：null 为分析视图，否则 { record }
            detail: null,
            // 返回上级标记：控制 transition 方向（前推/回拉）
            backing: false
        }
    },
    computed: {
        gridStyle() {
            return { gridTemplateColumns: '1fr 2.2fr 1.4fr 0.8fr 1.9fr' }
        },
        // 详情视图对应的弹窗标题
        dialogTitle() {
            return this.detail ? '集卡从业人员详情' : '涉港集卡从业人员分析'
        },
        transitionName() {
            return this.backing ? 'port-drill-back' : 'port-drill-fwd'
        },
        staffTotal() {
            return this.ageGroups.reduce((sum, item) => sum + item.value, 0)
        },
        // 3D 环图数据 + 图例百分比
        agePie() {
            const total = this.staffTotal
            return this.ageGroups.map(item => ({
                ...item,
                percent: total ? (item.value / total * 100).toFixed(1) : '0.0'
            }))
        },
        filteredRows() {
            return staffRows.filter(row =>
                (!this.keyword || row.name.includes(this.keyword)) &&
                (!this.dangerFilter || row.danger === this.dangerFilter) &&
                (!this.postFilter || row.post === this.postFilter))
        }
    },
    watch: {
        visible(value) {
            if (value) {
                // 打开弹窗请求年龄结构（Pie3DChart 随数据自动更新）
                this.loadDetail()
            } else {
                // 关闭弹窗复位到分析视图
                this.detail = null
                this.backing = false
            }
        }
    },
    methods: {
        // 涉港集卡从业人员分析（main）：年龄结构饼图
        loadDetail() {
            getContainerPractitionerDetail({ dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    // 无数据：饼图置空
                    this.ageGroups = []
                    return
                }
                const data = (res && res.data) || {}
                const charts = data.charts || []
                const pieChart = charts.find(item => item.kind === 'pie')
                if (pieChart && Array.isArray(pieChart.data) && pieChart.data.length) {
                    this.ageChartTitle = pieChart.title || this.ageChartTitle
                    this.ageGroups = pieChart.data.map((item, index) => ({
                        name: item.name,
                        value: toNum(item.value, 0),
                        color: PIE_COLORS[index % PIE_COLORS.length]
                    }))
                }
            }).catch(() => {}) // 失败显示空态
        },
        // 人员明细行 → 人员详情
        openStaffDetail(row) {
            this.backing = false
            this.detail = { record: row }
        },
        // 返回上级：回到分析视图（transition 回拉动画）
        backToAnalysis() {
            this.backing = true
            this.detail = null
        },
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        },
        onExport() {
            exportCsv('人员明细', columns.map(col => col.label), this.filteredRows.map(row => columns.map(col => row[col.key])))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
