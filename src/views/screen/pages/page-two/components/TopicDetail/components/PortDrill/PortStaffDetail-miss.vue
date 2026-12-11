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
import { exportCsv, lightLineOption, DETAIL_MONTH_LABELS } from './shared-miss'

// TODO-miss 演示数据：以下均为原型 mock（除姓名/所属企业取自点击行），待接口确认后替换
const basic = {
    idCard: '330226**********4672',
    certNo: 'JY-769552',
    category: '装卸管理员',
    phone: '136****3907',
    firstCert: '2008-02-10',
    certValid: '2026-12-08',
    continueEdu: '待完成（2026）',
    updatedAt: '2026-11-11 08:00'
}

// TODO-miss 统计卡固定 mock：资格类别按原型「押运员」（与栅格「装卸管理员」不一致），待接口确认
const recordStat = { years: 18, category: '押运员', workOrders: 875, status: '在岗' }

const workTrend = [106, 99, 104, 95, 100, 116, 120, 113, 118, 111, 125, 112]

const workRows = [
    { date: '2026-11-04', enterprise: '宁波顺通运输有限公司', orderNo: 'YD55201', duration: '5.0 h', status: '已完成' },
    { date: '2026-11-03', enterprise: '宁波众联供应链有限公司', orderNo: 'YD55202', duration: '8.4 h', status: '作业中' },
    { date: '2026-11-07', enterprise: '慈溪市通达货运有限公司', orderNo: 'YD55203', duration: '2.8 h', status: '已完成' },
    { date: '2026-11-05', enterprise: '宁波众联供应链有限公司', orderNo: 'YD55204', duration: '6.2 h', status: '待派' },
    { date: '2026-11-09', enterprise: '宁波宏远货运有限公司', orderNo: 'YD55205', duration: '9.2 h', status: '已完成' },
    { date: '2026-11-07', enterprise: '浙江甬运物流有限公司', orderNo: 'YD55206', duration: '3.7 h', status: '已完成' }
]

const trainingRows = [
    { time: '2026-09-17', item: '安全教育培训', hours: 11, result: '合格' },
    { time: '2026-09-07', item: '危险货物应急处置', hours: 4, result: '合格' },
    { time: '2026-09-23', item: '继续教育', hours: 17, result: '合格' },
    { time: '2026-09-14', item: '年度考核', hours: 20, result: '合格' },
    { time: '2026-09-04', item: '消防演练', hours: 7, result: '合格' },
    { time: '2026-09-21', item: '法规培训', hours: 15, result: '合格' }
]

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

// 集卡从业人员分析弹窗·人员详情视图（人员明细行点击显隐切换，非二级弹窗）；
// 数据为演示 mock，待接口确认后替换数据源
export default {
    name: 'PortStaffDetail',
    props: {
        record: { type: Object, required: true }
    },
    data() {
        return {
            basic,
            recordStat,
            workColumns,
            trainingColumns,
            workRows,
            trainingRows,
            chart: null
        }
    },
    computed: {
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
            exportCsv('近期作业值乘记录', workColumns.map(col => col.label), workRows.map(row => workColumns.map(col => row[col.key])))
        },
        onTrainingExport() {
            exportCsv('培训与考核', trainingColumns.map(col => col.label), trainingRows.map(row => trainingColumns.map(col => row[col.key])))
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
