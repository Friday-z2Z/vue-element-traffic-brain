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
                <ScreenDatePicker v-model="year" type="year" :clearable="false" :editable="false" class="administrative-approval__select" />
            </ScreenFilterBar>
        </template>

        <div v-if="showStat" class="administrative-approval__stat">
            <div class="administrative-approval__stat-info">
                <span class="administrative-approval__stat-label">{{ stat.label }}</span>
                <div class="administrative-approval__stat-value">
                    {{ stat.value }}<em>{{ stat.unit }}</em>
                    <span class="administrative-approval__stat-yoy">同比 {{ stat.yoy }}</span>
                </div>
            </div>
            <button type="button" class="administrative-approval__detail" @click="detailVisible = true">查看明细&gt;</button>
        </div>

        <div v-if="showPenalty" class="administrative-approval__penalty-stats">
            <div class="administrative-approval__penalty-card is-case">
                <div class="administrative-approval__penalty-label">
                    累计处罚案件数<span class="administrative-approval__penalty-more" @click.stop="penaltyDetailVisible = true">···</span>
                </div>
                <div class="administrative-approval__penalty-value">15,359<em>件</em></div>
            </div>
            <div class="administrative-approval__penalty-card is-fine">
                <div class="administrative-approval__penalty-label">罚没金额</div>
                <div class="administrative-approval__penalty-value">2923.67<em>万元</em></div>
            </div>
            <div class="administrative-approval__penalty-card is-danger">
                <div class="administrative-approval__penalty-label">重大事故隐患</div>
                <div class="administrative-approval__penalty-value">927<em>件</em></div>
            </div>
        </div>

        <ScreenModule v-if="showPenalty" title="处罚量结构" class="administrative-approval__module structure-module">
            <template #extra>
                <span class="administrative-approval__link">查看全图&gt;</span>
            </template>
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

        <ScreenModule v-if="showStat" title="处罚量分布情况" fill class="administrative-approval__module">
            <ApprovalWorkloadChart class="administrative-approval__workload" :config="workload" />
        </ScreenModule>

        <ScreenModule v-if="showStat" title="审批量趋势图" fill class="administrative-approval__module">
            <template #extra>
                <span class="administrative-approval__range">近5年</span>
            </template>
            <ApprovalTrendChart class="administrative-approval__trend" :config="trend" />
        </ScreenModule>

        <ApprovalDetailDialog :visible.sync="detailVisible" @detail="handleApprovalDetail" />
        <ApprovalItemDetailDialog :visible.sync="itemVisible" :row="activeRow" />
        <PenaltyDetailDialog :visible.sync="penaltyDetailVisible" @detail="handlePenaltyDetail" />
        <PenaltyItemDetailDialog :visible.sync="penaltyItemVisible" :row="activePenaltyRow" />
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule, ScreenFilterBar, ScreenDatePicker } from '@/views/screen/components'
import { getCurrentYear } from '@/views/screen/utils/date'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import ApprovalWorkloadChart from './ApprovalWorkloadChart'
import ApprovalTrendChart from './ApprovalTrendChart'
import ApprovalDetailDialog from './ApprovalDetailDialog'
import ApprovalItemDetailDialog from './ApprovalItemDetailDialog'
import PenaltyDetailDialog from './PenaltyDetailDialog'
import PenaltyItemDetailDialog from './PenaltyItemDetailDialog'
import {
    approvalStructure,
    approvalStructureCenter,
    approvalStructureTotal,
    approvalWorkload,
    approvalTrend,
    penaltyStructure,
    penaltyStructureCenter,
    penaltyStructureTotal,
    penaltyWorkload,
    penaltyTrend
} from './data'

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
        },
        stat: {
            type: Object,
            default: () => ({
                label: '审批总件数',
                value: '39,718',
                unit: '件',
                yoy: '+6.3%'
            })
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
            structure: approvalStructure,
            structureCenter: approvalStructureCenter,
            structureTotal: approvalStructureTotal,
            workload: approvalWorkload,
            trend: approvalTrend,
            penaltyStructure,
            penaltyStructureCenter,
            penaltyStructureTotal,
            penaltyWorkload,
            penaltyTrend
        }
    },
    methods: {
        handleApprovalDetail(row) {
            this.activeRow = row
            this.itemVisible = true
        },
        handlePenaltyDetail(row) {
            this.activePenaltyRow = row
            this.penaltyItemVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
