<template>
    <div class="port-drill__stack">
        <!-- 堆场作业概况：4 统计卡 + 堆场档案栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>堆场作业概况</h4>
                <span class="port-drill__tag is-warn">易拥堵·堆场作业</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>作业箱量</span>
                    <div>{{ recordStat.boxes }}<em>箱</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>进场箱量</span>
                    <div>{{ recordStat.inBoxes }}<em>箱</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>平均堆存</span>
                    <div>{{ recordStat.avgDays }}<em>天</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>周转率</span>
                    <div>{{ recordStat.turnover }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>堆场名称</span>
                    <p :title="record.name">{{ record.name }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>所在区县</span>
                    <p>{{ record.region }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>作业箱量</span>
                    <p>{{ recordStat.boxes }} 箱</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>进场箱量</span>
                    <p>{{ recordStat.inBoxes }} 箱</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>出场箱量</span>
                    <p>{{ basic.outBoxes }} 箱</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>平均堆存天数</span>
                    <p>{{ recordStat.avgDays }} 天</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>周转率</span>
                    <p>{{ recordStat.turnover }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>作业时段</span>
                    <p>{{ basic.workTime }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>运营单位</span>
                    <p :title="basic.operator">{{ basic.operator }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>数据更新</span>
                    <p>{{ basic.updatedAt }}</p>
                </div>
            </div>
        </section>

        <!-- 近 6 日作业箱量柱图 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 6 日作业箱量（箱）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <div ref="boxChart" class="port-drill__chart" />
        </section>

        <!-- 作业明细 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>作业明细</h4>
                <el-button size="mini" type="primary" plain @click="onWorkExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="workGridStyle">
                    <span v-for="col in workColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in workRows" :key="row.no" class="port-drill__tr" :style="workGridStyle">
                        <span v-for="col in workColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ row[col.key] }}</span>
                    </div>
                </div>
            </div>
        </section>

        <!-- 分箱型作业量 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>分箱型作业量</h4>
                <el-button size="mini" type="primary" plain @click="onBoxTypeExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div class="port-drill__tr is-head" :style="boxGridStyle">
                    <span v-for="col in boxColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ col.label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in boxRows" :key="row.type" class="port-drill__tr" :style="boxGridStyle">
                        <span v-for="col in boxColumns" :key="col.key" :class="{ 'port-drill__num': col.num }">{{ row[col.key] }}</span>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>

<script>
import * as echarts from 'echarts'
import { exportCsv, lightBarOption, mapKv } from './shared-miss'
import archiveMixin from './archiveMixin-miss'

// 档案 kv 标签 → 字段映射（5.2 接口 kv 按标签匹配覆盖，未匹配标签的字段显示空态）
const BASIC_LABELS = {
    outBoxes: '出场箱量',
    workTime: '作业时段',
    operator: '运营单位',
    updatedAt: '数据更新'
}

const STAT_LABELS = {
    boxes: '作业箱量',
    inBoxes: '进场箱量',
    avgDays: '平均堆存',
    turnover: '周转率'
}

// 档案子表列序按原型口径映射（接口文档未给出子表列定义）：
// a1 作业明细、a2 分箱型作业量，顺序与档案 detail.tables 引用一一对应
const WORK_CELLS = ['no', 'type', 'inTime', 'outTime', 'days']
const BOX_TYPE_CELLS = ['type', 'boxes', 'percent', 'days']

const workColumns = [
    { key: 'no', label: '箱号' },
    { key: 'type', label: '箱型' },
    { key: 'inTime', label: '进场时间' },
    { key: 'outTime', label: '出场时间' },
    { key: 'days', label: '堆存天数', num: true }
]

const boxColumns = [
    { key: 'type', label: '箱型' },
    { key: 'boxes', label: '作业箱量', num: true },
    { key: 'percent', label: '占比', num: true },
    { key: 'days', label: '平均堆存', num: true }
]

// TODO-miss 近 6 日作业箱量柱图无对应接口数据，保留演示值
const boxLabels = ['11-05', '11-06', '11-07', '11-08', '11-09', '11-10']
const boxTrend = [540, 495, 555, 520, 590, 555]

// 集卡供需运行分析弹窗·堆场作业详情视图（堆场明细行点击显隐切换，非二级弹窗）；
// 档案数据走 5.2/5.3 通用接口（kv 统计卡/栅格 + a1/a2 子表），无档案字段显示空态
export default {
    name: 'PortYardWorkDetail',
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            recordStat: mapKv(null, STAT_LABELS),
            workColumns,
            boxColumns,
            workRows: [],
            boxRows: [],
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
                { target: 'boxRows', keys: BOX_TYPE_CELLS }
            ]
        },
        workGridStyle() {
            return { gridTemplateColumns: '1.4fr 0.8fr 1.4fr 1.4fr 0.9fr' }
        },
        boxGridStyle() {
            return { gridTemplateColumns: '1fr 1fr 0.8fr 1fr' }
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
        onWorkExport() {
            exportCsv('作业明细', workColumns.map(col => col.label), this.workRows.map(row => workColumns.map(col => row[col.key])))
        },
        onBoxTypeExport() {
            exportCsv('分箱型作业量', boxColumns.map(col => col.label), this.boxRows.map(row => boxColumns.map(col => row[col.key])))
        },
        dispose() {
            if (this.chart) {
                this.chart.dispose()
                this.chart = null
            }
        },
        draw() {
            this.dispose()
            const el = this.$refs.boxChart
            if (!el) return
            this.chart = echarts.init(Array.isArray(el) ? el[0] : el)
            // 纵轴 3 等分（与原型一致）
            this.chart.setOption(lightBarOption(boxLabels, boxTrend, { max: 750, interval: 250 }))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
