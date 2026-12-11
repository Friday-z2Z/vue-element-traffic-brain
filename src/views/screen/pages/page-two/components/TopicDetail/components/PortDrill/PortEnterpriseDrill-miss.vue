<template>
    <ScreenDialog :visible="visible" :title="dialogTitle" :width="1080" @update:visible="$emit('update:visible', $event)">
        <template #header-extra>
            <button v-if="detail" class="port-drill__back" type="button" @click="backToAnalysis"><i class="el-icon-back" />返回上级</button>
        </template>
        <div v-if="visible" class="port-drill">
            <!-- 分析视图 ↔ 详情视图显隐切换（非二级弹窗），transition 前推/回拉动画 -->
            <transition :name="transitionName" mode="out-in" @enter="onViewEnter">
                <!-- 分析视图：页签 + 图表 + 列表 -->
                <div v-if="!detail" key="analysis" class="port-drill__stack">
                    <div class="port-drill__tabs">
                        <button
                            v-for="item in tabs"
                            :key="item.section"
                            :class="['port-drill__tab', { 'is-active': activeSection === item.section }]"
                            type="button"
                            @click="switchSection(item.section)"
                        >{{ item.label }}</button>
                    </div>

                    <template v-if="activeSection === 's1'">
                        <div class="port-drill__row2">
                            <section class="port-drill__card">
                                <div class="port-drill__head">
                                    <h4>{{ volumeChart.title }}</h4>
                                    <el-select v-model="grain" size="mini" class="port-drill__grain" @change="onGrainChange">
                                        <el-option v-for="name in grainOptions" :key="name" :label="name" :value="name" />
                                    </el-select>
                                    <span class="port-drill__info"><i class="el-icon-info" /></span>
                                    <span class="port-drill__tag is-warn">易拥堵</span>
                                    <span class="port-drill__tag is-info"><i class="el-icon-time" />月更新</span>
                                </div>
                                <div ref="volumeChart" class="port-drill__chart" />
                            </section>
                            <section class="port-drill__card">
                                <div class="port-drill__head">
                                    <h4>上月运力排名 TOP8（按运量）</h4>
                                    <span class="port-drill__info"><i class="el-icon-info" /></span>
                                    <span class="port-drill__tag is-warn">易拥堵</span>
                                </div>
                                <div class="port-drill__bars">
                                    <div v-for="item in rankBars" :key="item.name + item.value" class="port-drill__bar">
                                        <span class="port-drill__bar-name" :title="item.name">{{ item.name }}</span>
                                        <span class="port-drill__bar-track"><i class="is-blue" :style="{ width: item.width + '%' }" /></span>
                                        <strong class="port-drill__bar-value">{{ item.value }}</strong>
                                    </div>
                                </div>
                            </section>
                        </div>

                        <section class="port-drill__card">
                            <div class="port-drill__head">
                                <h4>涉港集卡企业列表 TOP8</h4>
                                <span class="port-drill__info"><i class="el-icon-info" /></span>
                                <span class="port-drill__total">共 {{ filteredRows.length }} 条</span>
                                <el-button size="mini" type="primary" plain @click="onExport">导出</el-button>
                            </div>
                            <div class="port-drill__filter">
                                <span>企业名称</span>
                                <el-input v-model.trim="keyword" size="mini" clearable placeholder="请输入关键词" />
                                <!-- TODO-miss 原型此处重复出现两个「企业名称」输入框，按法定代表人口径实现，待原型确认后修正 -->
                                <span>法定代表人</span>
                                <el-input v-model.trim="legalKeyword" size="mini" clearable placeholder="输入法定代表人" />
                                <span>所在区县</span>
                                <el-select v-model="regionFilter" size="mini">
                                    <el-option label="全部区县" value="" />
                                    <el-option v-for="name in regionOptions" :key="name" :label="name" :value="name" />
                                </el-select>
                                <span>信用等级</span>
                                <el-select v-model="gradeFilter" size="mini">
                                    <el-option label="全部等级" value="" />
                                    <el-option v-for="grade in gradeOptions" :key="grade" :label="grade" :value="grade" />
                                </el-select>
                            </div>
                            <div class="port-drill__table">
                                <div class="port-drill__tr is-head" :style="gridStyle">
                                    <span v-for="col in columns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                                </div>
                                <div class="port-drill__tbody">
                                    <div v-for="row in filteredRows" :key="row.name + row.region" class="port-drill__tr is-clickable" :style="gridStyle" @click="openEnterpriseDetail(row)">
                                        <span v-for="col in columns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                                            <i v-if="col.key === 'grade'" :class="['port-drill__badge', gradeClass(row.grade)]">{{ row.grade }}</i>
                                            <template v-else>{{ row[col.key] }}</template>
                                        </span>
                                    </div>
                                </div>
                                <div v-if="!filteredRows.length" class="port-drill__empty">暂无匹配数据</div>
                            </div>
                        </section>
                    </template>

                    <!-- 配套设施分析页签：停车场/堆场子页签，列表行点击同样显隐切换详情 -->
                    <PortFacilityPanel v-else :data-version="dataVersion" @detail="openFacilityDetail" />
                </div>

                <!-- 详情视图：当前记录面包屑 + 返回上级，内容按类型显隐 -->
                <div v-else key="detail" class="port-drill__stack">
                    <div class="port-drill__detail-head">
                        <span class="port-drill__crumb">当前记录：<strong :title="detail.record.name">{{ detail.record.name }}</strong> · 来自 涉港企业分析</span>
                    </div>
                    <PortEnterpriseDetail v-if="detail.type === 'enterprise'" :record="detail.record" />
                    <PortParkingDetail v-else-if="detail.type === 'parking'" :record="detail.record" />
                    <PortYardDetail v-else-if="detail.type === 'yard'" :record="detail.record" />
                </div>
            </transition>
        </div>
    </ScreenDialog>
</template>

<script>
import * as echarts from 'echarts'
import { ScreenDialog } from '@/views/screen/components'
import { exportCsv, lightLineOption } from './shared-miss'
import { getContainerEnterpriseDetail } from '@/api/screen/port-container-miss'
import { toNum } from '@/views/screen/pages/page-two/utils'
import PortFacilityPanel from './PortFacilityPanel-miss'
import PortEnterpriseDetail from './PortEnterpriseDetail-miss'
import PortParkingDetail from './PortParkingDetail-miss'
import PortYardDetail from './PortYardDetail-miss'

// TODO-miss 明细行数据无接口（文档仅提供表格列/筛选项定义），以下列表为演示数据
const enterpriseRank = [
    { name: '宁波众联供应链有限公司', value: 42 },
    { name: '宁波众联运输有限公司', value: 36 },
    { name: '宁波众联供应链有限公司', value: 31 },
    { name: '宁波捷通联运有限公司', value: 27 },
    { name: '宁波宏远供应链有限公司', value: 24 },
    { name: '宁波众联供应链有限公司', value: 21 },
    { name: '宁波甬舟联运有限公司', value: 18 },
    { name: '宁波安能运输有限公司', value: 15 }
]

const enterpriseRows = [
    { name: '宁波众联供应链有限公司', region: '海曙区', grade: 'AAA', legal: '张建国', trucks: 320, volume: 42 },
    { name: '宁波众联运输有限公司', region: '江北区', grade: 'AA', legal: '李伟东', trucks: 286, volume: 36 },
    { name: '宁波众联供应链有限公司', region: '北仑区', grade: 'A', legal: '王海涛', trucks: 248, volume: 31 },
    { name: '宁波捷通联运有限公司', region: '镇海区', grade: 'AA', legal: '陈志明', trucks: 212, volume: 27 },
    { name: '宁波宏远供应链有限公司', region: '鄞州区', grade: 'A', legal: '刘振宇', trucks: 186, volume: 24 },
    { name: '宁波众联供应链有限公司', region: '奉化区', grade: 'B', legal: '赵国庆', trucks: 158, volume: 21 },
    { name: '宁波甬舟联运有限公司', region: '象山县', grade: 'AA', legal: '孙立群', trucks: 132, volume: 18 },
    { name: '宁波安能运输有限公司', region: '宁海县', grade: 'A', legal: '周永康', trucks: 118, volume: 15 }
]

const columns = [
    { key: 'name', label: '企业名称' },
    { key: 'region', label: '所在区县' },
    { key: 'grade', label: '信用等级' },
    { key: 'trucks', label: '车辆数（辆）', num: true },
    { key: 'volume', label: '上月运量（万吨）', num: true }
]

// 涉港集卡专题·涉港企业一级下钻弹窗（点击左侧「涉港企业」模块打开）；
// 弹窗内「分析视图 ↔ 详情视图」为显隐切换（transition 动画，非二级弹窗）；
// 详情接口对接：main 取页签定义，s1 企业分析（运量折线支持粒度切换）；
// TODO-miss 配套设施分析 tab 由 PortFacilityPanel 直接请求 s3（停车场）/ s4（堆场），main 的 s2 分区暂无独立 UI
export default {
    name: 'PortEnterpriseDrill',
    components: { ScreenDialog, PortFacilityPanel, PortEnterpriseDetail, PortParkingDetail, PortYardDetail },
    props: {
        visible: Boolean,
        // 总览返回的 meta.dataVersion，详情请求原样回传
        dataVersion: { type: String, default: '' }
    },
    data() {
        return {
            // 页签：main 接口返回后覆盖（section 切换时传给 section 参数）
            tabs: [{ section: 's1', label: '企业分析' }, { section: 's2', label: '配套设施分析' }],
            activeSection: 's1',
            // 运量统计折线（s1）：grains 粒度切换缓存
            grain: '',
            grainOptions: [],
            grainData: {},
            volumeChart: { title: '上月运量统计（可选时间）', labels: [], values: [], unit: '' },
            // 分析视图标题（main 接口返回后覆盖）
            mainTitle: '涉港企业分析',
            keyword: '',
            legalKeyword: '',
            regionFilter: '',
            gradeFilter: '',
            regionOptions: ['海曙区', '江北区', '北仑区', '镇海区', '鄞州区', '奉化区', '象山县', '宁海县'],
            gradeOptions: ['AAA', 'AA', 'A', 'B'],
            columns,
            // 详情视图：null 为分析视图，否则 { type, record }
            detail: null,
            // 返回上级标记：控制 transition 方向（前推/回拉）
            backing: false,
            chart: null
        }
    },
    computed: {
        gridStyle() {
            return { gridTemplateColumns: '2fr 1fr 1fr 1.1fr 1.3fr' }
        },
        // 详情类型对应的弹窗标题
        dialogTitle() {
            if (!this.detail) return this.mainTitle
            return { enterprise: '涉港集卡企业详情', parking: '涉港停车场详情', yard: '涉港堆场详情' }[this.detail.type]
        },
        transitionName() {
            return this.backing ? 'port-drill-back' : 'port-drill-fwd'
        },
        // 排名横条宽度按数值占比
        rankBars() {
            const max = Math.max(...enterpriseRank.map(item => item.value))
            return enterpriseRank.map(item => ({ ...item, width: Math.round(item.value / max * 100) }))
        },
        filteredRows() {
            return enterpriseRows.filter(row =>
                (!this.keyword || row.name.includes(this.keyword)) &&
                (!this.legalKeyword || row.legal.includes(this.legalKeyword)) &&
                (!this.regionFilter || row.region === this.regionFilter) &&
                (!this.gradeFilter || row.grade === this.gradeFilter))
        }
    },
    watch: {
        visible(value) {
            if (value) {
                // 先按演示值绘制，main/s1 接口返回后重画
                this.loadMain()
                this.loadSection()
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
        // 企业列表行 → 企业详情
        openEnterpriseDetail(row) {
            this.backing = false
            this.detail = { type: 'enterprise', record: row }
        },
        // 配套设施列表行 → 停车场/堆场详情
        openFacilityDetail({ type, row }) {
            this.backing = false
            this.detail = { type, record: row }
        },
        // 返回上级：回到分析视图（transition 回拉动画）
        backToAnalysis() {
            this.backing = true
            this.detail = null
        },
        // 视图进入动画结束后，若回到企业分析页签则重画折线（out-in 模式下 DOM 延迟挂载）
        onViewEnter() {
            if (!this.detail && this.activeSection === 's1') this.draw()
        },
        gradeClass(grade) {
            return grade === 'B' ? 'is-gray' : 'is-blue'
        },
        // 页签切换：s1 企业分析 / 其余为配套设施分析（子组件自行请求 s3/s4）
        switchSection(section) {
            if (this.activeSection === section) return
            this.activeSection = section
            if (section === 's1') {
                this.loadSection()
                this.$nextTick(this.draw)
            }
        },
        // 涉港企业分析（main）：取页签定义与分析视图标题
        loadMain() {
            getContainerEnterpriseDetail({ dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') return
                const data = (res && res.data) || {}
                if (Array.isArray(data.tabs) && data.tabs.length) this.tabs = data.tabs
                if (data.title) this.mainTitle = data.title
            }).catch(() => {}) // 失败保留默认页签
        },
        // 企业分析（s1）：运量统计折线，grains 支持 近3个月/近6个月/全年12个月 粒度
        loadSection() {
            getContainerEnterpriseDetail({ section: this.activeSection, dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') {
                    // 无数据：折线置空
                    this.grainData = {}
                    this.grainOptions = []
                    this.volumeChart = { title: this.volumeChart.title, labels: [], values: [], unit: '' }
                    this.$nextTick(this.draw)
                    return
                }
                const data = (res && res.data) || {}
                const chart = (data.charts || [])[0] || {}
                const grains = chart.grains || {}
                // 各粒度缓存：labels + values
                const grainData = {}
                Object.keys(grains).forEach(name => {
                    const grain = grains[name] || {}
                    const first = (grain.series && grain.series[0]) || {}
                    if (Array.isArray(grain.x) && Array.isArray(first.data)) {
                        grainData[name] = {
                            labels: grain.x,
                            values: first.data.map(value => toNum(value, 0))
                        }
                    }
                })
                const options = Object.keys(grainData)
                this.grainData = grainData
                this.grainOptions = options
                // 默认展示全年12个月粒度（与原型12个月走势一致），缺失时退回首个可选粒度
                this.grain = options.includes('全年12个月') ? '全年12个月' : (options[0] || '')
                const current = grainData[this.grain]
                if (current) {
                    this.volumeChart = {
                        title: chart.title || '上月运量统计',
                        labels: current.labels,
                        values: current.values,
                        unit: ''
                    }
                }
                this.$nextTick(this.draw)
            }).catch(() => {}) // 失败显示空态
        },
        // 时间粒度切换：从缓存取对应粒度数据重画
        onGrainChange() {
            const current = this.grainData[this.grain]
            if (!current) return
            this.volumeChart = { ...this.volumeChart, labels: current.labels, values: current.values }
            this.$nextTick(this.draw)
        },
        onExport() {
            exportCsv('涉港集卡企业列表', columns.map(col => col.label), this.filteredRows.map(row => columns.map(col => row[col.key])))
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
                const el = this.$refs.volumeChart
                if (!el) return
                this.chart = echarts.init(Array.isArray(el) ? el[0] : el)
                this.chart.setOption(lightLineOption(this.volumeChart.labels, this.volumeChart.values, this.volumeChart.unit))
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
