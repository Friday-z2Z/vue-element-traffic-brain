<template>
    <div class="port-drill__stack">
        <!-- 提箱预约信息：4 统计卡 + 预约档案栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>提箱预约信息</h4>
                <!-- TODO-miss 拥堵状态标签无对应接口字段，按「无数据显示空态」要求移除，待接口确认后恢复 -->
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>总耗时</span>
                    <div>{{ missText(recordStat.totalHours) }}<em>小时</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>超时时长</span>
                    <div>{{ missText(recordStat.overHours) }}<em>小时</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>超时原因</span>
                    <div>{{ missText(recordStat.reason) }}</div>
                </div>
                <div class="port-drill__stat">
                    <span>处理状态</span>
                    <div>{{ missText(recordStat.handle) }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>预约单号</span>
                    <p>{{ missText(basic.bookingNo) }}</p>
                </div>
                <!-- TODO-miss 原型此处标签「车牌号」值为提箱单号 TX20261104（疑似错位），按档案 kv「车牌号」标签取值，待原型确认 -->
                <div class="port-drill__meta-item">
                    <span>车牌号</span>
                    <p :title="basic.plate">{{ missText(basic.plate) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>堆场</span>
                    <p :title="basic.yard">{{ missText(basic.yard) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>预约时段</span>
                    <p>{{ missText(basic.period) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>到场时间</span>
                    <p>{{ missText(basic.arriveTime) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>开始作业</span>
                    <p>{{ missText(basic.startTime) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>提箱完成</span>
                    <p>{{ missText(basic.finishTime) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>总耗时</span>
                    <p>{{ missText(recordStat.totalHours) }} 小时</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>超时时长</span>
                    <p>{{ missText(recordStat.overHours) }} 小时</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>超时原因</span>
                    <p>{{ missText(recordStat.reason) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>处理状态</span>
                    <p>{{ missText(recordStat.handle) }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月平均提箱时长折线：无对应接口数据（TODO-miss），显示空态 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月平均提箱时长（小时）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <Empty auto icon-hide class="port-drill__chart-empty" />
        </section>

        <!-- 超时明细（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>超时明细</h4>
                <el-button size="mini" type="primary" plain @click="onOverExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div v-if="overColumns.length" class="port-drill__tr is-head" :style="gridColumns(overColumns.length)">
                    <span v-for="(label, index) in overColumns" :key="index">{{ label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in overRows" :key="row.id" class="port-drill__tr" :style="gridColumns(overColumns.length)">
                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                            <i v-if="cellBadge(overColumns[index], cell)" :class="cellBadge(overColumns[index], cell)">{{ cell }}</i>
                            <template v-else>{{ missText(cell) }}</template>
                        </span>
                    </div>
                </div>
                <div v-if="!overRows.length" class="port-drill__empty">暂无数据</div>
            </div>
        </section>

        <!-- 分堆场超时率（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>分堆场超时率</h4>
                <el-button size="mini" type="primary" plain @click="onRateExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div v-if="rateColumns.length" class="port-drill__tr is-head" :style="gridColumns(rateColumns.length)">
                    <span v-for="(label, index) in rateColumns" :key="index">{{ label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in rateRows" :key="row.id" class="port-drill__tr" :style="gridColumns(rateColumns.length)">
                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                            <i v-if="cellBadge(rateColumns[index], cell)" :class="cellBadge(rateColumns[index], cell)">{{ cell }}</i>
                            <template v-else>{{ missText(cell) }}</template>
                        </span>
                    </div>
                </div>
                <div v-if="!rateRows.length" class="port-drill__empty">暂无数据</div>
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
    bookingNo: '预约单号',
    plate: '车牌号',
    yard: '堆场',
    period: '预约时段',
    arriveTime: '到场时间',
    startTime: '开始作业',
    finishTime: '提箱完成'
}

const STAT_LABELS = {
    totalHours: '总耗时',
    overHours: '超时时长',
    reason: '超时原因',
    handle: '处理状态'
}

// 提箱效率分析弹窗·提箱超时详情视图（提箱超时明细行点击显隐切换，非二级弹窗）；
// 档案数据走 5.3/5.4 通用接口（kv 统计卡/栅格 + a1/a2 子表），子表列名走子表定义接口；
// 趋势图表无对应接口数据，显示空态
export default {
    name: 'PortPickupDetail',
    components: { Empty },
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            recordStat: mapKv(null, STAT_LABELS),
            // 子表列名（子表定义接口返回后覆盖，columns 顺序即 cells 列序）
            overColumns: [],
            rateColumns: [],
            overRows: [],
            rateRows: []
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS, recordStat: STAT_LABELS }
        },
        childTables() {
            return [
                { target: 'overRows', columns: 'overColumns' },
                { target: 'rateRows', columns: 'rateColumns' }
            ]
        }
    },
    methods: {
        // 模板内使用的共享工具（Vue2 模板需 methods 显式注册）
        missText, cellBadge, gridColumns,
        onOverExport() {
            exportCsv('超时明细', this.overColumns, this.overRows.map(row => row.cells || []))
        },
        onRateExport() {
            exportCsv('分堆场超时率', this.rateColumns, this.rateRows.map(row => row.cells || []))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
