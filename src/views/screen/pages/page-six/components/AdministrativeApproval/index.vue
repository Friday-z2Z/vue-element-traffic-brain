<template>
    <ScreenPanel fill class="administrative-approval" :title="title">
        <template #extra>
            <ScreenFilterBar class="administrative-approval__filters">
                <el-select v-model="region" size="mini" popper-class="screen-select-dropdown" class="administrative-approval__select">
                    <el-option label="全大市" value="all" />
                    <el-option label="海曙区" value="haishu" />
                    <el-option label="鄞州区" value="yinzhou" />
                </el-select>
                <el-select v-model="period" size="mini" popper-class="screen-select-dropdown" class="administrative-approval__select">
                    <el-option label="按年" value="year" />
                    <el-option label="按月" value="month" />
                </el-select>
                <!-- 固定 84px：预设宽度按月(112px)比按年(80px)宽 32px，会把标题「行政审批」挤成省略号 -->
                <ScreenDatePicker v-model="selectedDate" :type="period" :clearable="false" :editable="false" :width="84" class="administrative-approval__select" />
            </ScreenFilterBar>
        </template>

        <div v-if="showStat" class="administrative-approval__stat">
            <div class="administrative-approval__stat-info">
                <span class="administrative-approval__stat-label">{{ approvalStat.label }}</span>
                <div class="administrative-approval__stat-value">
                    {{ approvalStat.value }}<em>{{ approvalStat.unit }}</em>
                    <span class="administrative-approval__stat-yoy">同比 {{ approvalStat.yoy }}</span>
                </div>
            </div>
            <button type="button" class="administrative-approval__detail" @click="detailVisible = true">查看明细&gt;</button>
        </div>

        <div v-if="showPenalty" class="administrative-approval__penalty-stats">
            <div class="administrative-approval__penalty-card is-case">
                <div class="administrative-approval__penalty-label">
                    累计处罚案件数<span class="administrative-approval__penalty-more" @click.stop="penaltyDetailVisible = true">···</span>
                </div>
                <div class="administrative-approval__penalty-value">{{ penaltyStats.total }}<em>件</em></div>
            </div>
            <div class="administrative-approval__penalty-card is-fine">
                <div class="administrative-approval__penalty-label">罚没金额</div>
                <div class="administrative-approval__penalty-value">{{ penaltyStats.amount }}<em>万元</em></div>
            </div>
            <div class="administrative-approval__penalty-card is-danger">
                <div class="administrative-approval__penalty-label">重大事故隐患</div>
                <div class="administrative-approval__penalty-value">{{ penaltyStats.hazard }}<em>件</em></div>
            </div>
        </div>

        <ScreenModule v-if="showPenalty" title="处罚量结构" class="administrative-approval__module structure-module">
            <div class="administrative-approval__structure">
                <div class="administrative-approval__structure-chart">
                    <Pie3DChart
                        :data="penaltyStructure"
                        :distance="110"
                        :inner-radius="0.58"
                        unit=""
                    />
                    <div class="administrative-approval__structure-center">
                        <strong>{{ penaltyStructureCenter.value }}</strong>
                        <span>{{ penaltyStructureCenter.label }}</span>
                    </div>
                </div>

                <div class="administrative-approval__structure-side">
                    <ul class="administrative-approval__structure-legend">
                        <li v-for="item in penaltyStructure" :key="item.name">
                            <i :style="{ backgroundColor: item.color }" />
                            <span class="administrative-approval__structure-name">{{ item.name }}</span>
                            <em>{{ item.text }}</em>
                            <span class="administrative-approval__structure-percent">{{ item.percent }}</span>
                        </li>
                    </ul>
                    <div class="administrative-approval__structure-total">
                        <span>合计</span>
                        <strong>{{ penaltyStructureTotal }}</strong>
                    </div>
                </div>
            </div>
        </ScreenModule>

        <ScreenModule v-if="showPenalty" title="处罚事件分布情况·执法主体" fill class="administrative-approval__module">
            <ApprovalWorkloadChart class="administrative-approval__workload" :config="penaltyWorkload" />
        </ScreenModule>

        <ScreenModule v-if="showPenalty" title="行政处罚案件趋势图" fill class="administrative-approval__module">
            <template #extra>
                <span class="administrative-approval__range">近5年</span>
            </template>
            <ApprovalTrendChart class="administrative-approval__trend" :config="penaltyTrend" />
        </ScreenModule>

        <ScreenModule v-if="showStat" title="审批量结构" class="administrative-approval__module structure-module">
            <div class="administrative-approval__structure">
                <div class="administrative-approval__structure-chart">
                    <Pie3DChart
                        :data="structure"
                        :distance="110"
                        :inner-radius="0.58"
                        unit=""
                    />
                    <div class="administrative-approval__structure-center">
                        <strong>{{ structureCenter.value }}</strong>
                        <span>{{ structureCenter.label }}</span>
                    </div>
                </div>

                <div class="administrative-approval__structure-side">
                    <ul class="administrative-approval__structure-legend">
                        <li v-for="item in structure" :key="item.name">
                            <i :style="{ backgroundColor: item.color }" />
                            <span class="administrative-approval__structure-name">{{ item.name }}</span>
                            <em>{{ item.text }}</em>
                            <span class="administrative-approval__structure-percent">{{ item.percent }}</span>
                        </li>
                    </ul>
                    <div class="administrative-approval__structure-total">
                        <span>合计</span>
                        <strong>{{ structureTotal }}</strong>
                    </div>
                </div>
            </div>
        </ScreenModule>

        <ScreenModule v-if="showStat" title="审批量分布情况" fill class="administrative-approval__module">
            <ApprovalWorkloadChart class="administrative-approval__workload" :config="workload" />
        </ScreenModule>

        <ScreenModule v-if="showStat" title="审批量趋势图" fill class="administrative-approval__module">
            <template #extra>
                <span class="administrative-approval__range">近5年</span>
            </template>
            <ApprovalTrendChart class="administrative-approval__trend" :config="trend" />
        </ScreenModule>

        <ApprovalDetailDialog :visible.sync="detailVisible" :filters="approvalFilters" :approval-count="approvalStat.value" @detail="handleApprovalDetail" />
        <ApprovalItemDetailDialog :visible.sync="itemVisible" :row="activeRow" />
        <PenaltyDetailDialog :visible.sync="penaltyDetailVisible" :filters="approvalFilters" :penalty-count="penaltyStats.total" @detail="handlePenaltyDetail" />
        <PenaltyItemDetailDialog :visible.sync="penaltyItemVisible" :row="activePenaltyRow" />
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker } from '@/views/screen/components'
import { getCurrentMonth, getCurrentYear } from '@/views/screen/utils/date'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import { approvalOverview, approvalDetail, penaltyOverview, penaltyDetail } from '@/api/workStyle'
import { getRegions } from '@/api/projectOnline'
import ApprovalWorkloadChart from './ApprovalWorkloadChart'
import ApprovalTrendChart from './ApprovalTrendChart'
import ApprovalDetailDialog from './ApprovalDetailDialog'
import ApprovalItemDetailDialog from './ApprovalItemDetailDialog'
import PenaltyDetailDialog from './PenaltyDetailDialog'
import PenaltyItemDetailDialog from './PenaltyItemDetailDialog'

export default {
    name: 'AdministrativeApproval',
    components: {
        ScreenPanel,
        ScreenModule,
        ScreenFilterBar,
        ScreenDatePicker,
        Pie3DChart,
        ApprovalWorkloadChart,
        ApprovalTrendChart,
        ApprovalDetailDialog,
        ApprovalItemDetailDialog,
        PenaltyDetailDialog,
        PenaltyItemDetailDialog
    },
    props: {
        title: {
            type: String,
            default: '行政审批'
        },
        showStat: {
            type: Boolean,
            default: true
        },
        showPenalty: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            detailVisible: false,
            itemVisible: false,
            penaltyDetailVisible: false,
            penaltyItemVisible: false,
            activeRow: null,
            activePenaltyRow: null,
            region: 'all',
            period: 'year',
            year: getCurrentYear(),
            month: getCurrentMonth(),
            approvalStat: { label: '审批总件数', value: '-', unit: '件', yoy: '-' },
            requestId: 0,
            detailRequestId: 0,
            structure: [],
            structureCenter: { value: '-', label: '累计件数' },
            structureTotal: '-',
            workload: { names: [], values: [] },
            trend: { years: [], series: [] },
            penaltyStats: { total: '-', amount: '-', hazard: '-' },
            penaltyStructure: [],
            penaltyStructureCenter: { value: '-', label: '累计案件数' },
            penaltyStructureTotal: '-',
            penaltyWorkload: { names: [], values: [], color: '#4D8BFF' },
            penaltyTrend: { years: [], series: [] },
            penaltyRequestId: 0,
            penaltyDetailRequestId: 0
        }
    },
    computed: {
        selectedDate: {
            get() { return this.period === 'year' ? this.year : this.month },
            set(value) { if (this.period === 'year') this.year = value; else this.month = value }
        },
        approvalFilters() {
            const regionCode = { haishu: '330203', yinzhou: '330212' }[this.region]
            return { year: Number((this.period === 'year' ? this.year : this.month).slice(0, 4)), ...(this.period === 'month' ? { month: this.month } : {}), ...(regionCode ? { regionCode } : {}) }
        }
    },
    watch: { approvalFilters: { immediate: true, handler() { if (this.showStat) this.loadApproval(); if (this.showPenalty) this.loadPenalty() } }},
    methods: {
        async loadApproval() {
            const id = ++this.requestId
            this.approvalStat = { label: '审批总件数', value: '-', unit: '件', yoy: '-' }
            this.structure = []
            this.structureCenter = { value: '-', label: '累计件数' }
            this.structureTotal = '-'
            this.workload = { names: [], values: [] }
            this.trend = { years: [], series: [] }
            try {
                const [result, regionResult] = await Promise.all([
                    approvalOverview(this.approvalFilters),
                    getRegions().catch(() => null)
                ])
                const year = Number(this.approvalFilters.year)
                const years = Array.from({ length: 5 }, (_, i) => year - 4 + i)
                const history = await Promise.all(years.map(y => approvalOverview({ year: y, ...(this.approvalFilters.regionCode ? { regionCode: this.approvalFilters.regionCode } : {}), ...(result.meta && result.meta.dataVersion ? { dataVersion: result.meta.dataVersion } : {}) })))
                if (id !== this.requestId) return
                const data = result.data || {}; const total = (data.overview || {}).total; const yoy = (data.yearOnYear || {}).total
                this.approvalStat = { label: '审批总件数', value: total == null ? '-' : Number(total).toLocaleString(), unit: '件', yoy: yoy == null ? '-' : `${Number(yoy) > 0 ? '+' : ''}${Number(yoy).toFixed(1)}%` }
                const names = { road: '公路', transport: '运输', port: '港口', engineering: '工程', '330203': '海曙区', '330212': '鄞州区', '330206': '北仑区' }
                const regionNames = {}
                const visitRegion = node => {
                    if (!node) return
                    if (node.code && node.name) regionNames[String(node.code)] = node.name
                    if (Array.isArray(node.children)) node.children.forEach(visitRegion)
                }
                const regionTree = regionResult && regionResult.data
                if (Array.isArray(regionTree)) regionTree.forEach(visitRegion)
                else visitRegion(regionTree)
                const colors = ['#2B7CF3', '#5AA6FF', '#8EC5FF', '#8FA8C8']
                const dist = data.distribution || {}
                this.structure = (dist.domain || []).map((x, i) => ({ name: names[x.dimension] || x.dimension, value: x.total, text: x.total == null ? '-' : String(x.total), percent: x.share == null ? '-' : `${Number(x.share).toFixed(1)}%`, color: colors[i % colors.length] }))
                this.structureCenter = { value: this.approvalStat.value, label: '累计件数' }; this.structureTotal = `${this.approvalStat.value} 件`
                const region = dist.regionCode || []; this.workload = { names: region.map(x => regionNames[String(x.dimension)] || names[x.dimension] || x.dimension), values: region.map(x => x.total) }
                const domains = ['road', 'transport', 'port', 'engineering']
                this.trend = { years: years.map(String), areaGradient: false, series: domains.map((key, i) => ({ name: names[key], color: colors[i], data: history.map(res => { const match = (((res.data || {}).distribution || {}).domain || []).find(x => x.dimension === key); return match && match.total != null ? match.total : null }) })) }
            } catch (e) { if (id === this.requestId) { this.approvalStat = { label: '审批总件数', value: '-', unit: '件', yoy: '-' }; this.structure = []; this.structureCenter = { value: '-', label: '累计件数' }; this.structureTotal = '-'; this.workload = { names: [], values: [] }; this.trend = { years: [], series: [] } } }
        },
        async handleApprovalDetail(row) {
            const id = ++this.detailRequestId
            this.activeRow = null
            this.itemVisible = true
            try { const res = await approvalDetail(row.id, row.dataVersion ? { dataVersion: row.dataVersion } : {}); if (id === this.detailRequestId) this.activeRow = res.data } catch (e) { if (id === this.detailRequestId) this.$message.error('审批详情加载失败') }
        },
        async loadPenalty() {
            const id = ++this.penaltyRequestId
            const filters = { ...this.approvalFilters }
            this.penaltyStats = { total: '-', amount: '-', hazard: '-' }
            this.penaltyStructure = []
            this.penaltyStructureCenter = { value: '-', label: '累计案件数' }
            this.penaltyStructureTotal = '-'
            this.penaltyWorkload = { names: [], values: [], color: '#4D8BFF' }
            this.penaltyTrend = { years: [], series: [] }
            try {
                const result = await penaltyOverview(filters)
                if (id !== this.penaltyRequestId) return
                const data = result.data || {}
                const overview = data.overview || {}
                const format = value => value == null || value === '' || !Number.isFinite(Number(value)) ? '-' : Number(value).toLocaleString('zh-CN', { maximumFractionDigits: 2 })
                this.penaltyStats = { total: format(overview.total), amount: overview.confiscatedAmount == null ? '-' : format(Number(overview.confiscatedAmount) / 10000), hazard: format(overview.majorHazardCount) }
                this.penaltyStructureCenter = { value: this.penaltyStats.total, label: '累计案件数' }
                this.penaltyStructureTotal = `${this.penaltyStats.total} 件`
                const names = { road: '公路领域', transport: '道路运输领域', port: '港口水运领域', engineering: '交通工程领域' }
                const colors = ['#4087E9', '#38A1FF', '#81AEEF', '#F28D34']
                const distribution = data.distribution || {}
                this.penaltyStructure = (distribution.domain || []).map((item, i) => ({ name: names[item.dimension] || item.dimension, value: item.total, text: format(item.total), percent: item.share == null ? '-' : `${format(item.share)}%`, color: colors[i % colors.length] }))
                const organizations = distribution.enforcementOrganization || []
                this.penaltyWorkload = { names: organizations.map(item => item.dimension == null ? '-' : String(item.dimension)), values: organizations.map(item => item.total), color: '#4D8BFF', unit: '件' }
                const years = Array.from({ length: 5 }, (_, i) => filters.year - 4 + i)
                const version = result.meta && result.meta.dataVersion
                const history = await Promise.all(years.map(year => penaltyOverview({ year, ...(filters.regionCode ? { regionCode: filters.regionCode } : {}), ...(version ? { dataVersion: version } : {}) })))
                if (id !== this.penaltyRequestId) return
                this.penaltyTrend = { years: years.map(String), series: Object.keys(names).map((key, i) => ({ name: names[key], color: colors[i], data: history.map(res => { const item = (((res.data || {}).distribution || {}).domain || []).find(x => x.dimension === key); return item && item.total != null ? item.total : null }) })) }
            } catch (e) {
                // 请求错误由全局拦截器处理；保留空状态。
            }
        },
        async handlePenaltyDetail(row) {
            const id = ++this.penaltyDetailRequestId
            this.activePenaltyRow = null
            this.penaltyItemVisible = true
            try {
                const res = await penaltyDetail(row.id, row.dataVersion ? { dataVersion: row.dataVersion } : {})
                if (id === this.penaltyDetailRequestId) this.activePenaltyRow = res.data
            } catch (e) {
                // 请求错误由全局拦截器处理。
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
