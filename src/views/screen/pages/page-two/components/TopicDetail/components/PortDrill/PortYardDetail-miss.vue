<template>
    <div class="port-drill__stack">
        <!-- 堆场基础信息：4 统计卡 + 备案信息栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>堆场基础信息</h4>
                <!-- TODO-miss 拥堵状态标签无对应接口字段，按「无数据显示空态」要求移除，待接口确认后恢复 -->
                <span class="port-drill__tag is-info"><i class="el-icon-time" />堆场备案库</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>箱区容量</span>
                    <div>{{ missText(basic.capacity) }}<em>TEU</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>当前在场</span>
                    <div>{{ missText(basic.onSite) }}<em>TEU</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>今日预约</span>
                    <div>{{ missText(basic.bookings) }}<em>单</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>空箱率</span>
                    <div>{{ missText(basic.emptyRate) }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>堆场名称</span>
                    <p :title="basic.name">{{ missText(basic.name) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>堆场编码</span>
                    <p>{{ missText(basic.code) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>所在区县</span>
                    <p>{{ missText(basic.region) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>堆场类型</span>
                    <p>{{ missText(basic.yardType) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>箱区容量</span>
                    <p>{{ missText(basic.capacity) }} TEU</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>当前在场</span>
                    <p>{{ missText(basic.onSite) }} TEU</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>详细地址</span>
                    <p :title="basic.address">{{ missText(basic.address) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>运营单位</span>
                    <p :title="basic.operator">{{ missText(basic.operator) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>作业时间</span>
                    <p>{{ missText(basic.workTime) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>空箱率</span>
                    <p>{{ missText(basic.emptyRate) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>接入时间</span>
                    <p>{{ missText(basic.joinedAt) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>数据更新</span>
                    <p>{{ missText(basic.updatedAt) }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月在场箱量折线：无对应接口数据（TODO-miss），显示空态 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月在场箱量（TEU）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <Empty auto icon-hide class="port-drill__chart-empty" />
        </section>

        <!-- 箱型与堆存结构（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>箱型与堆存结构</h4>
                <el-button size="mini" type="primary" plain @click="onBoxExport">导出</el-button>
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

        <!-- 近 6 日进出场作业（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 6 日进出场作业</h4>
                <el-button size="mini" type="primary" plain @click="onDailyExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div v-if="dailyColumns.length" class="port-drill__tr is-head" :style="gridColumns(dailyColumns.length)">
                    <span v-for="(label, index) in dailyColumns" :key="index">{{ label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in dailyRows" :key="row.id" class="port-drill__tr" :style="gridColumns(dailyColumns.length)">
                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                            <i v-if="cellBadge(dailyColumns[index], cell)" :class="cellBadge(dailyColumns[index], cell)">{{ cell }}</i>
                            <template v-else>{{ missText(cell) }}</template>
                        </span>
                    </div>
                </div>
                <div v-if="!dailyRows.length" class="port-drill__empty">暂无数据</div>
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
// 统计卡/栅格字段全部走档案 kv 口径（列表行 cells 列序由表定义动态决定，不再取行字段）；
// TODO-miss 列表空箱率（堆场列表 cells）与详情空箱率（档案 kv）口径不一致，按原型保留，待接口统一
const BASIC_LABELS = {
    name: '堆场名称',
    region: '所在区县',
    capacity: '箱区容量',
    bookings: '今日预约',
    code: '堆场编码',
    onSite: '当前在场',
    yardType: '堆场类型',
    emptyRate: '空箱率',
    address: '详细地址',
    operator: '运营单位',
    workTime: '作业时间',
    joinedAt: '接入时间',
    updatedAt: '数据更新'
}

// 涉港企业分析弹窗·堆场详情视图（堆场列表行点击显隐切换，非二级弹窗）；
// 档案数据走 5.3/5.4 通用接口（kv 栅格 + a1/a2 子表），子表列名走子表定义接口；
// 趋势图表无对应接口数据，显示空态
export default {
    name: 'PortYardDetail',
    components: { Empty },
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            // 子表列名（子表定义接口返回后覆盖，columns 顺序即 cells 列序）
            boxColumns: [],
            dailyColumns: [],
            boxRows: [],
            dailyRows: []
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS }
        },
        childTables() {
            return [
                { target: 'boxRows', columns: 'boxColumns' },
                { target: 'dailyRows', columns: 'dailyColumns' }
            ]
        }
    },
    methods: {
        // 模板内使用的共享工具（Vue2 模板需 methods 显式注册）
        missText, cellBadge, gridColumns,
        onBoxExport() {
            exportCsv('箱型与堆存结构', this.boxColumns, this.boxRows.map(row => row.cells || []))
        },
        onDailyExport() {
            exportCsv('近6日进出场作业', this.dailyColumns, this.dailyRows.map(row => row.cells || []))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
