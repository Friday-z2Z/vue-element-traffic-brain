<template>
    <div class="port-drill__stack">
        <!-- 线路信息：4 统计卡 + 线路档案栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>线路信息</h4>
                <!-- TODO-miss 拥堵状态标签无对应接口字段，按「无数据显示空态」要求移除，待接口确认后恢复 -->
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>当前运价</span>
                    <div>{{ missText(recordStat.price) }}<em>元/车</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>运价指数</span>
                    <div>{{ missText(recordStat.index) }}</div>
                </div>
                <div class="port-drill__stat">
                    <span>里程</span>
                    <div>{{ missText(recordStat.mileage) }}<em>公里</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>日均趟次</span>
                    <div>{{ missText(recordStat.trips) }}<em>趟</em></div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>线路名称</span>
                    <p :title="basic.route">{{ missText(basic.route) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>起运地</span>
                    <p>{{ missText(basic.origin) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>目的地</span>
                    <p>{{ missText(basic.destination) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>里程</span>
                    <p>{{ missText(basic.mileage) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>当前运价</span>
                    <p>{{ missText(basic.price) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>运价指数</span>
                    <p>{{ missText(basic.index) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>环比</span>
                    <p>{{ missText(basic.mom) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>同比</span>
                    <p>{{ missText(basic.yoy) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>日均趟次</span>
                    <p>{{ missText(basic.trips) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>承运企业数</span>
                    <p>{{ missText(basic.carriers) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>数据更新</span>
                    <p>{{ missText(basic.updatedAt) }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月线路运价折线：无对应接口数据（TODO-miss），显示空态 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月线路运价（元/车）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <Empty auto icon-hide class="port-drill__chart-empty" />
        </section>

        <!-- 运价月度走势（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>运价月度走势</h4>
                <el-button size="mini" type="primary" plain @click="onMonthExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div v-if="monthColumns.length" class="port-drill__tr is-head" :style="gridColumns(monthColumns.length)">
                    <span v-for="(label, index) in monthColumns" :key="index">{{ label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in monthRows" :key="row.id" class="port-drill__tr" :style="gridColumns(monthColumns.length)">
                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                            <i v-if="cellBadge(monthColumns[index], cell)" :class="cellBadge(monthColumns[index], cell)">{{ cell }}</i>
                            <template v-else>{{ missText(cell) }}</template>
                        </span>
                    </div>
                </div>
                <div v-if="!monthRows.length" class="port-drill__empty">暂无数据</div>
            </div>
        </section>

        <!-- 本线路承运企业（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>本线路承运企业</h4>
                <el-button size="mini" type="primary" plain @click="onCarrierExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div v-if="carrierColumns.length" class="port-drill__tr is-head" :style="gridColumns(carrierColumns.length)">
                    <span v-for="(label, index) in carrierColumns" :key="index">{{ label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in carrierRows" :key="row.id" class="port-drill__tr" :style="gridColumns(carrierColumns.length)">
                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                            <i v-if="cellBadge(carrierColumns[index], cell)" :class="cellBadge(carrierColumns[index], cell)">{{ cell }}</i>
                            <template v-else>{{ missText(cell) }}</template>
                        </span>
                    </div>
                </div>
                <div v-if="!carrierRows.length" class="port-drill__empty">暂无数据</div>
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
    route: '线路名称',
    origin: '起运地',
    destination: '目的地',
    mileage: '里程',
    price: '当前运价',
    index: '运价指数',
    mom: '环比',
    yoy: '同比',
    trips: '日均趟次',
    carriers: '承运企业数',
    updatedAt: '数据更新'
}

const STAT_LABELS = {
    price: '当前运价',
    index: '运价指数',
    mileage: '里程',
    trips: '日均趟次'
}

// 集卡供需运行分析弹窗·线路运价详情视图（线路明细行点击显隐切换，非二级弹窗）；
// 档案数据走 5.3/5.4 通用接口（kv 统计卡/栅格 + a1/a2 子表），子表列名走子表定义接口；
// 近 12 个月运价趋势图无对应接口数据，显示空态
export default {
    name: 'PortRouteDetail',
    components: { Empty },
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            recordStat: mapKv(null, STAT_LABELS),
            // 子表列名（子表定义接口返回后覆盖，columns 顺序即 cells 列序）
            monthColumns: [],
            carrierColumns: [],
            monthRows: [],
            carrierRows: []
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS, recordStat: STAT_LABELS }
        },
        childTables() {
            return [
                { target: 'monthRows', columns: 'monthColumns' },
                { target: 'carrierRows', columns: 'carrierColumns' }
            ]
        }
    },
    methods: {
        // 模板内使用的共享工具（Vue2 模板需 methods 显式注册）
        missText, cellBadge, gridColumns,
        onMonthExport() {
            exportCsv('运价月度走势', this.monthColumns, this.monthRows.map(row => row.cells || []))
        },
        onCarrierExport() {
            exportCsv('本线路承运企业', this.carrierColumns, this.carrierRows.map(row => row.cells || []))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
