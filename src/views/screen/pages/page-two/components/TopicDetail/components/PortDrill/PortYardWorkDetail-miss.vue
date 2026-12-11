<template>
    <div class="port-drill__stack">
        <!-- 堆场作业概况：4 统计卡 + 堆场档案栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>堆场作业概况</h4>
                <!-- TODO-miss 拥堵状态标签无对应接口字段，按「无数据显示空态」要求移除，待接口确认后恢复 -->
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>作业箱量</span>
                    <div>{{ missText(recordStat.boxes) }}<em>箱</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>进场箱量</span>
                    <div>{{ missText(recordStat.inBoxes) }}<em>箱</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>平均堆存</span>
                    <div>{{ missText(recordStat.avgDays) }}<em>天</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>周转率</span>
                    <div>{{ missText(recordStat.turnover) }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>堆场名称</span>
                    <p :title="basic.name">{{ missText(basic.name) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>所在区县</span>
                    <p>{{ missText(basic.region) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>作业箱量</span>
                    <p>{{ missText(recordStat.boxes) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>进场箱量</span>
                    <p>{{ missText(recordStat.inBoxes) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>出场箱量</span>
                    <p>{{ missText(basic.outBoxes) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>平均堆存天数</span>
                    <p>{{ missText(recordStat.avgDays) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>周转率</span>
                    <p>{{ missText(recordStat.turnover) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>作业时段</span>
                    <p>{{ missText(basic.workTime) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>运营单位</span>
                    <p :title="basic.operator">{{ missText(basic.operator) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>数据更新</span>
                    <p>{{ missText(basic.updatedAt) }}</p>
                </div>
            </div>
        </section>

        <!-- 近 6 日作业箱量柱图：无对应接口数据（TODO-miss），显示空态 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 6 日作业箱量（箱）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <Empty auto icon-hide class="port-drill__chart-empty" />
        </section>

        <!-- 作业明细（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>作业明细</h4>
                <el-button size="mini" type="primary" plain @click="onWorkExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div v-if="workColumns.length" class="port-drill__tr is-head" :style="gridColumns(workColumns.length)">
                    <span v-for="(label, index) in workColumns" :key="index">{{ label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in workRows" :key="row.id" class="port-drill__tr" :style="gridColumns(workColumns.length)">
                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                            <i v-if="cellBadge(workColumns[index], cell)" :class="cellBadge(workColumns[index], cell)">{{ cell }}</i>
                            <template v-else>{{ missText(cell) }}</template>
                        </span>
                    </div>
                </div>
                <div v-if="!workRows.length" class="port-drill__empty">暂无数据</div>
            </div>
        </section>

        <!-- 分箱型作业量（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>分箱型作业量</h4>
                <el-button size="mini" type="primary" plain @click="onBoxTypeExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div v-if="boxColumns.length" class="port-drill__tr is-head" :style="gridColumns(boxColumns.length)">
                    <span v-for="(label, index) in boxColumns" :key="index">{{ label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in boxRows" :key="row.id" class="port-drill__tr" :style="gridColumns(boxColumns.length)">
                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                            <i v-if="cellBadge(boxColumns[index], cell)" :class="cellBadge(boxColumns[index], cell)">{{ cell }}</i>
                            <template v-else>{{ missText(cell) }}</template>
                        </span>
                    </div>
                </div>
                <div v-if="!boxRows.length" class="port-drill__empty">暂无数据</div>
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
    name: '堆场名称',
    region: '所在区县',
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

// 集卡供需运行分析弹窗·堆场作业详情视图（堆场明细行点击显隐切换，非二级弹窗）；
// 档案数据走 5.3/5.4 通用接口（kv 统计卡/栅格 + a1/a2 子表），子表列名走子表定义接口；
// 近 6 日作业箱量柱图无对应接口数据，显示空态
export default {
    name: 'PortYardWorkDetail',
    components: { Empty },
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            recordStat: mapKv(null, STAT_LABELS),
            // 子表列名（子表定义接口返回后覆盖，columns 顺序即 cells 列序）
            workColumns: [],
            boxColumns: [],
            workRows: [],
            boxRows: []
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS, recordStat: STAT_LABELS }
        },
        childTables() {
            return [
                { target: 'workRows', columns: 'workColumns' },
                { target: 'boxRows', columns: 'boxColumns' }
            ]
        }
    },
    methods: {
        // 模板内使用的共享工具（Vue2 模板需 methods 显式注册）
        missText, cellBadge, gridColumns,
        onWorkExport() {
            exportCsv('作业明细', this.workColumns, this.workRows.map(row => row.cells || []))
        },
        onBoxTypeExport() {
            exportCsv('分箱型作业量', this.boxColumns, this.boxRows.map(row => row.cells || []))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
