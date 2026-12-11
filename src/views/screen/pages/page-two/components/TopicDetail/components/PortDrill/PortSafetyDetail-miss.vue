<template>
    <div class="port-drill__stack">
        <!-- 预警类型统计：4 统计卡 + 类型档案栅格 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>预警类型统计</h4>
                <span class="port-drill__tag is-info">安全监管·预警库</span>
                <span class="port-drill__tag is-info"><i class="el-icon-time" />日更新</span>
            </div>
            <div class="port-drill__stats">
                <div class="port-drill__stat">
                    <span>预警数量</span>
                    <div>{{ missText(stat.count) }}<em>条</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>占预警总数</span>
                    <div>{{ missText(stat.share) }}</div>
                </div>
                <div class="port-drill__stat">
                    <span>涉及企业</span>
                    <div>{{ missText(stat.enterprises) }}<em>家</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>处置状态</span>
                    <div>{{ missText(stat.status) }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>预警类型</span>
                    <p :title="basic.type">{{ missText(basic.type) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>预警类别</span>
                    <p>{{ missText(basic.category) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>统计周期</span>
                    <p :title="basic.period">{{ missText(basic.period) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>预警数量</span>
                    <p>{{ missText(stat.count) }} 条</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>占预警总数</span>
                    <p>{{ missText(stat.share) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>涉及企业</span>
                    <p>{{ missText(stat.enterprises) }} 家</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>涉及车辆</span>
                    <p>{{ missText(basic.vehicles) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>主要发生区县</span>
                    <p>{{ missText(basic.region) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>处置状态</span>
                    <p>{{ missText(stat.status) }}</p>
                </div>
                <!-- TODO-miss 原型数据来源写作「联网树控」，按术语惯例修正为「联网联控」 -->
                <div class="port-drill__meta-item">
                    <span>数据来源</span>
                    <p :title="basic.source">{{ missText(basic.source) }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月该类预警折线：无对应接口数据（TODO-miss），显示空态 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月该类预警（起）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <Empty auto icon-hide class="port-drill__chart-empty" />
        </section>

        <!-- 涉及车辆清单（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>涉及车辆清单</h4>
                <el-button size="mini" type="primary" plain @click="onVehicleExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div v-if="vehicleColumns.length" class="port-drill__tr is-head" :style="gridColumns(vehicleColumns.length)">
                    <span v-for="(label, index) in vehicleColumns" :key="index">{{ label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in vehicleRows" :key="row.id" class="port-drill__tr" :style="gridColumns(vehicleColumns.length)">
                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                            <i v-if="cellBadge(vehicleColumns[index], cell)" :class="cellBadge(vehicleColumns[index], cell)">{{ cell }}</i>
                            <template v-else>{{ missText(cell) }}</template>
                        </span>
                    </div>
                </div>
                <div v-if="!vehicleRows.length" class="port-drill__empty">暂无数据</div>
            </div>
        </section>

        <!-- 涉及企业清单（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>涉及企业清单</h4>
                <el-button size="mini" type="primary" plain @click="onEnterpriseExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div v-if="enterpriseColumns.length" class="port-drill__tr is-head" :style="gridColumns(enterpriseColumns.length)">
                    <span v-for="(label, index) in enterpriseColumns" :key="index">{{ label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in enterpriseRows" :key="row.id" class="port-drill__tr" :style="gridColumns(enterpriseColumns.length)">
                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                            <i v-if="cellBadge(enterpriseColumns[index], cell)" :class="cellBadge(enterpriseColumns[index], cell)">{{ cell }}</i>
                            <template v-else>{{ missText(cell) }}</template>
                        </span>
                    </div>
                </div>
                <div v-if="!enterpriseRows.length" class="port-drill__empty">暂无数据</div>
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
    type: '预警类型',
    category: '预警类别',
    period: '统计周期',
    vehicles: '涉及车辆',
    region: '主要发生区县',
    source: '数据来源'
}

const STAT_LABELS = {
    count: '预警数量',
    share: '占预警总数',
    enterprises: '涉及企业',
    status: '处置状态'
}

// 安全预警监测分析弹窗·预警类型详情视图（预警明细行点击显隐切换，非二级弹窗）；
// 档案数据走 5.3/5.4 通用接口（kv 统计卡/栅格 + a1/a2 子表），子表列名走子表定义接口；
// 趋势图表无对应接口数据，显示空态
export default {
    name: 'PortSafetyDetail',
    components: { Empty },
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            stat: mapKv(null, STAT_LABELS),
            // 子表列名（子表定义接口返回后覆盖，columns 顺序即 cells 列序）
            vehicleColumns: [],
            enterpriseColumns: [],
            vehicleRows: [],
            enterpriseRows: []
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS, stat: STAT_LABELS }
        },
        childTables() {
            return [
                { target: 'vehicleRows', columns: 'vehicleColumns' },
                { target: 'enterpriseRows', columns: 'enterpriseColumns' }
            ]
        }
    },
    methods: {
        // 模板内使用的共享工具（Vue2 模板需 methods 显式注册）
        missText, cellBadge, gridColumns,
        onVehicleExport() {
            exportCsv('涉及车辆清单', this.vehicleColumns, this.vehicleRows.map(row => row.cells || []))
        },
        onEnterpriseExport() {
            exportCsv('涉及企业清单', this.enterpriseColumns, this.enterpriseRows.map(row => row.cells || []))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
