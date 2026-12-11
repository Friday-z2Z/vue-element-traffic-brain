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
                    <div>{{ missText(recordStat.years) }}<em>年</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>资格类别</span>
                    <div>{{ missText(recordStat.category) }}</div>
                </div>
                <div class="port-drill__stat">
                    <span>近 12 月作业</span>
                    <div>{{ missText(recordStat.workOrders) }}<em>单</em></div>
                </div>
                <div class="port-drill__stat">
                    <span>从业状态</span>
                    <div>{{ missText(recordStat.status) }}</div>
                </div>
            </div>
            <div class="port-drill__meta">
                <div class="port-drill__meta-item">
                    <span>姓名</span>
                    <p :title="basic.name">{{ missText(basic.name) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>身份证号</span>
                    <p>{{ missText(basic.idCard) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>从业资格证号</span>
                    <p>{{ missText(basic.certNo) }}</p>
                </div>
                <!-- TODO-miss 原型统计卡为「押运员」、栅格为「装卸管理员」，口径不一致按原型分别保留，待接口确认 -->
                <div class="port-drill__meta-item">
                    <span>资格类别</span>
                    <p>{{ missText(basic.category) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>所属企业</span>
                    <p :title="basic.enterprise">{{ missText(basic.enterprise) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>联系电话</span>
                    <p>{{ missText(basic.phone) }}</p>
                </div>
                <!-- TODO-miss 原型笔误「208-02-10」，按从业年限 18 年修正为 2008-02-10 -->
                <div class="port-drill__meta-item">
                    <span>初次领证</span>
                    <p>{{ missText(basic.firstCert) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>证件有效期</span>
                    <p>{{ missText(basic.certValid) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>继续教育</span>
                    <p>{{ missText(basic.continueEdu) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>从业状态</span>
                    <p>{{ missText(recordStat.status) }}</p>
                </div>
                <div class="port-drill__meta-item">
                    <span>数据更新</span>
                    <p>{{ missText(basic.updatedAt) }}</p>
                </div>
            </div>
        </section>

        <!-- 近 12 个月作业量折线：无对应接口数据（TODO-miss），显示空态 -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近 12 个月作业量（单）</h4>
                <span class="port-drill__info"><i class="el-icon-info" /></span>
            </div>
            <Empty auto icon-hide class="port-drill__chart-empty" />
        </section>

        <!-- 近期作业 / 值乘记录（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>近期作业 / 值乘记录</h4>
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

        <!-- 培训与考核（档案子表，列名走子表定义接口） -->
        <section class="port-drill__card">
            <div class="port-drill__head">
                <h4>培训与考核</h4>
                <el-button size="mini" type="primary" plain @click="onTrainingExport">导出</el-button>
            </div>
            <div class="port-drill__table">
                <div v-if="trainingColumns.length" class="port-drill__tr is-head" :style="gridColumns(trainingColumns.length)">
                    <span v-for="(label, index) in trainingColumns" :key="index">{{ label }}</span>
                </div>
                <div class="port-drill__tbody">
                    <div v-for="row in trainingRows" :key="row.id" class="port-drill__tr" :style="gridColumns(trainingColumns.length)">
                        <span v-for="(cell, index) in row.cells" :key="index" :class="{ 'port-drill__num': typeof cell === 'number' }">
                            <i v-if="cellBadge(trainingColumns[index], cell)" :class="cellBadge(trainingColumns[index], cell)">{{ cell }}</i>
                            <template v-else>{{ missText(cell) }}</template>
                        </span>
                    </div>
                </div>
                <div v-if="!trainingRows.length" class="port-drill__empty">暂无数据</div>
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
// 隐私字段（身份证号、联系电话）脱敏由后端下发，前端原样展示
const BASIC_LABELS = {
    name: '姓名',
    enterprise: '所属企业',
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

// 集卡从业人员分析弹窗·人员详情视图（人员明细行点击显隐切换，非二级弹窗）；
// 档案数据走 5.3/5.4 通用接口（kv 统计卡/栅格 + a1/a2 子表），子表列名走子表定义接口；
// 趋势图表无对应接口数据，显示空态
export default {
    name: 'PortStaffDetail',
    components: { Empty },
    mixins: [archiveMixin],
    data() {
        return {
            basic: mapKv(null, BASIC_LABELS),
            recordStat: mapKv(null, STAT_LABELS),
            // 子表列名（子表定义接口返回后覆盖，columns 顺序即 cells 列序）
            workColumns: [],
            trainingColumns: [],
            workRows: [],
            trainingRows: []
        }
    },
    computed: {
        kvMaps() {
            return { basic: BASIC_LABELS, recordStat: STAT_LABELS }
        },
        childTables() {
            return [
                { target: 'workRows', columns: 'workColumns' },
                { target: 'trainingRows', columns: 'trainingColumns' }
            ]
        }
    },
    methods: {
        // 模板内使用的共享工具（Vue2 模板需 methods 显式注册）
        missText, cellBadge, gridColumns,
        onWorkExport() {
            exportCsv('近期作业值乘记录', this.workColumns, this.workRows.map(row => row.cells || []))
        },
        onTrainingExport() {
            exportCsv('培训与考核', this.trainingColumns, this.trainingRows.map(row => row.cells || []))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './portDrill-miss.scss';
</style>
