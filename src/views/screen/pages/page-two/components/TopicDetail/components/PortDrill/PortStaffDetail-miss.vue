<template>
    <div class="port-drill__stack">
        <!-- 从业人员信息：4 统计卡 + 从业档案栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>从业人员信息</h4>
                <span class="port-drill__tag is-info">运政·从业资格库</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>从业年限</span>
                    <div>{{ recordStat.years }}<em>年</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>资格类别</span>
                    <div>{{ recordStat.category }}</div>
                </div>
                <div class="port-drill__stat">
                    <span>近 12 月作业</span>
                    <div>{{ recordStat.workOrders }}<em>单</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>从业状态</span>
                    <div>{{ recordStat.status }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>姓名</span>
                    <p :title="record.name">{{ record.name }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>身份证号</span>
                    <p>{{ basic.idCard }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>从业资格证号</span>
                    <p>{{ basic.certNo }}</p>
                </div>
                <!-- TODO-miss 原型统计卡为「押运员」、栅格为「装卸管理员」，口径不一致按原型分别保留，待接口确认 -->
                <div class="port-drill__meta-item">
                    <span>资格类别</span>
                    <p>{{ basic.category }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>所属企业</span>
                    <p :title="record.enterprise">{{ record.enterprise }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>联系电话</span>
                    <p>{{ basic.phone }}</p>
                </div>
                <!-- TODO-miss 原型笔误「208-02-10」，按从业年限 18 年修正为 2008-02-10 -->
                <div class="port-drill__meta-item">
                    <span>初次领证</span>
                    <p>{{ basic.firstCert }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>证件有效期</span>
                    <p>{{ basic.certValid }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>继续教育</span>
                    <p>{{ basic.continueEdu }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>从业状态</span>
                    <p>{{ recordStat.status }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>数据更新</span>
                    <p>{{ basic.updatedAt }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月作业量折线 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月作业量（单）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <div ref="workChart" class="port-drill__chart" />
        </section>

        <!-- 近期作业 / 值乘记录 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近期作业 / 值乘记录</h4>
                <el-button size="mini" type="primary" plain @click="onWorkExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="workGridStyle">
                    <span v-for="col in workColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in workRows" :key="row.orderNo" class="port-drill__tr" :style="workGridStyle">
                        <span v-for="col in workColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                            <i v-if="col.key === 'status'" :class="['port-drill__badge', workStatusClass(row.status)]">{{ row.status }}</i>
                            <template v-else>{{ row[col.key] }}</template>
                        </span>
                    </div>
                </div>
            </div>
        </section>

        <!-- 培训与考核 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>培训与考核</h4>
                <el-button size="mini" type="primary" plain @click="onTrainingExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="trainingGridStyle">
                    <span v-for="col in trainingColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in trainingRows" :key="row.time + row.item" class="port-drill__tr" :style="trainingGridStyle">
                        <span v-for="col in trainingColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">
                            <i v-if="col.key === 'result'" class="port-drill__badge is-green">{{ row.result }}</i>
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

// 档案 kv 标签 → 字段映射（5.2 接口 kv 按标签匹配覆盖，未匹配标签的字段显示空态）；
// 隐私字段（身份证号、联系电话）脱敏由后端下发，前端原样展示
const BASIC_LABELS = {
    idCard: '身份证号',
    certNo: '从业资格证号',
    category: '资格类别',
    phone: '联系电话',
    firstCert: '初次领证',
    certValid: '证件有效期',
    continueEdu: '继续教育',
    updatedAt: '数据更新'
}

const STAT_LABELS = {
    years: '从业年限',
    category: '资格类别',
    workOrders: '近 12 月作业',
    status: '从业状态'
}

// 档案子表列序按原型口径映射（接口文档未给出子表列定义）：
// a1 近期作业值乘记录、a2 培训与考核，顺序与档案 detail.tables 引用一一对应
const WORK_CELLS = ['date', 'enterprise', 'orderNo', 'duration', 'status']
const TRAINING_CELLS = ['time', 'item', 'hours', 'result']

const workColumns = [
    { key: 'date', label: '日期' },
    { key: 'enterprise', label: '所属企业' },
    { key: 'orderNo', label: '任务单号' },
    { key: 'duration', label: '时长' },
    { key: 'status', label: '状态' }
]

const trainingColumns = [
    { key: 'time', label: '时间' },
    { key: 'item', label: '培训项目' },
    { key: 'hours', label: '学时', num: true },
    { key: 'result', label: '结果' }
]

// TODO-miss 近 12 个月作业量折线无对应接口数据，保留演示值
const workTrend = [106, 99, 104, 95, 100, 116, 120, 113, 118, 111, 125, 112]

// 集卡从业人员分析弹窗·人员详情视图（人员明细行点击显隐切换，非二级弹窗）；
// 档案数据走 5.2/5.3 通用接口（kv 统计卡/栅格 + a1/a2 子表），无档案字段显示空态
export default {
    name: 'PortStaffDetail',
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            recordStat: mapKv(null, STAT_LABELS),
            workColumns,
            trainingColumns,
            workRows: [],
            trainingRows: [],
            chart: null
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS, recordStat: STAT_LABELS }
        },
        childTables() {
            return [
                { target: 'workRows', keys: WORK_CELLS },
                { target: 'trainingRows', keys: TRAINING_CELLS }
            ]
        },
        workGridStyle() {
            return { gridTemplateColumns: '1.1fr 2.2fr 1.1fr 0.8fr 1fr' }
        },
        trainingGridStyle() {
            return { gridTemplateColumns: '1.1fr 2.6fr 0.7fr 0.9fr' }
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
        workStatusClass(status) {
            return { 已完成: 'is-green', 作业中: 'is-orange', 待派: 'is-orange' }[status] || 'is-gray'
        },
        onWorkExport() {
            exportCsv('近期作业值乘记录', workColumns.map(col => col.label), this.workRows.map(row => workColumns.map(col => row[col.key])))
        },
        onTrainingExport() {
            exportCsv('培训与考核', trainingColumns.map(col => col.label), this.trainingRows.map(row => trainingColumns.map(col => row[col.key])))
        },
        dispose() {
            if (this.chart) {
                this.chart.dispose()
                this.chart = null
            }
        },
        draw() {
            this.dispose()
            const el = this.$refs.workChart
            if (!el) return
            this.chart = echarts.init(Array.isArray(el) ? el[0] : el)
            this.chart.setOption(lightLineOption(DETAIL_MONTH_LABELS, workTrend, ' 单'))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
