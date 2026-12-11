<template>
    <ScreenDialog :visible="visible" title="融合分析" :width="1180" @update:visible="$emit('update:visible', $event)">
        <!-- 卡片/页签/表格样式与运行状态弹窗共用同一份 scss（类名 danger-operation-dialog） -->
        <div class="danger-operation-dialog">
            <div class="danger-operation-dialog__tabs">
                <button
                    v-for="tab in tabs"
                    :key="tab.key"
                    :class="['danger-operation-dialog__tab', { 'is-active': activeTab === tab.key }]"
                    type="button"
                    @click="activeTab = tab.key"
                >{{ tab.label }}</button>
            </div>

            <!-- ── 页签一：企业 ──────────────────────────────── -->
            <template v-if="activeTab === 'enterprise'">
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ enterpriseChartTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <div class="danger-operation-dialog__chart danger-operation-dialog__chart--tall">
                        <EnterpriseCylinderBar
                            :names="enterpriseCompareNames"
                            :series="enterpriseCompareSeries"
                            :max="300"
                            :interval="100"
                            show-legend
                        />
                    </div>
                </section>
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ enterpriseTableTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                        <span class="danger-operation-dialog__count">共 {{ filteredEnterpriseReport.length }} 条</span>
                        <button class="danger-operation-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-operation-dialog__filters">
                        <span>企业名称</span>
                        <el-input v-model.trim="enterpriseKeyword" size="mini" clearable placeholder="请输入关键词" />
                        <span>比对结果</span>
                        <el-select v-model="enterpriseResult" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in compareResultOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                    </div>
                    <div class="danger-operation-dialog__table">
                        <div class="danger-operation-dialog__row danger-operation-dialog__row--head" :style="compareGrid">
                            <span v-for="column in compareColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredEnterpriseReport"
                            :key="`${row.name}-${row.item}`"
                            class="danger-operation-dialog__row danger-operation-dialog__row--link"
                            :style="compareGrid"
                            @click="openCompareProfile(row, '企业', enterpriseTableTitle)"
                        >
                            <span :title="row.name">{{ row.name }}</span>
                            <span>{{ row.item }}</span>
                            <span :title="row.gov">{{ row.gov }}</span>
                            <span :title="row.bill">{{ row.bill }}</span>
                            <span>{{ row.diff }}</span>
                            <span><i class="danger-operation-dialog__status" :class="resultTone(row.result)">{{ row.result }}</i></span>
                        </div>
                        <div v-if="!filteredEnterpriseReport.length" class="danger-operation-dialog__empty">暂无匹配的记录</div>
                    </div>
                </section>
            </template>

            <!-- ── 页签二：从业人员 ──────────────────────────── -->
            <template v-else-if="activeTab === 'staff'">
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ staffStatsTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <div class="danger-operation-dialog__stats">
                        <div v-for="item in staffStats" :key="item.label" class="danger-operation-dialog__stat">
                            <span class="danger-operation-dialog__stat-label">{{ item.label }}</span>
                            <div class="danger-operation-dialog__stat-value">{{ item.value }}<em>{{ item.unit }}</em></div>
                        </div>
                    </div>
                </section>
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ staffTableTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                        <span class="danger-operation-dialog__count">共 {{ filteredStaffReport.length }} 条</span>
                        <button class="danger-operation-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-operation-dialog__filters">
                        <span>姓名</span>
                        <el-input v-model.trim="staffKeyword" size="mini" clearable placeholder="请输入关键词" />
                        <span>比对结果</span>
                        <el-select v-model="staffResult" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in compareResultOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                    </div>
                    <div class="danger-operation-dialog__table">
                        <div class="danger-operation-dialog__row danger-operation-dialog__row--head" :style="staffGrid">
                            <span v-for="column in staffColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredStaffReport"
                            :key="row.name"
                            class="danger-operation-dialog__row danger-operation-dialog__row--link"
                            :style="staffGrid"
                            @click="openCompareProfile(row, '从业人员', staffTableTitle)"
                        >
                            <span>{{ row.name }}</span>
                            <span :title="row.company">{{ row.company }}</span>
                            <span>{{ row.item }}</span>
                            <span :title="row.gov">{{ row.gov }}</span>
                            <span :title="row.bill">{{ row.bill }}</span>
                            <span><i class="danger-operation-dialog__status" :class="resultTone(row.result)">{{ row.result }}</i></span>
                        </div>
                        <div v-if="!filteredStaffReport.length" class="danger-operation-dialog__empty">暂无匹配的记录</div>
                    </div>
                </section>
            </template>

            <!-- ── 页签三：营运 ──────────────────────────────── -->
            <template v-else-if="activeTab === 'operation'">
                <section class="danger-operation-dialog__card">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ fusionChartTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <div class="danger-operation-dialog__chart">
                        <EnterpriseCylinderBar
                            :names="fusionNames"
                            :series="fusionSeries"
                            :max="150"
                            :interval="50"
                            :show-legend="false"
                        />
                    </div>
                </section>
                <section class="danger-operation-dialog__card">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ operationCompareTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <div class="danger-operation-dialog__chart">
                        <EnterpriseCylinderBar
                            :names="operationCompareNames"
                            :series="operationCompareSeries"
                            :max="15000"
                            :interval="5000"
                            show-legend
                        />
                    </div>
                </section>
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ abnormalTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <div class="danger-operation-dialog__pie">
                        <div class="danger-operation-dialog__pie-wrap">
                            <Pie3DChart :data="abnormalPie" :distance="120" unit="" />
                            <div class="danger-operation-dialog__pie-center">
                                <strong>{{ abnormalTotal }}</strong>
                                <span>合计</span>
                            </div>
                        </div>
                        <ul class="danger-operation-dialog__pie-legend">
                            <li v-for="item in abnormalPie" :key="item.name">
                                <i class="danger-operation-dialog__dot" :style="{ backgroundColor: item.color }" />
                                <span class="danger-operation-dialog__legend-name">{{ item.name }}</span>
                                <em>{{ item.value }}</em>
                                <span class="danger-operation-dialog__legend-percent">{{ item.percent }}%</span>
                            </li>
                        </ul>
                    </div>
                </section>
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ abnormalTableTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                        <span class="danger-operation-dialog__count">共 {{ filteredAbnormalList.length }} 条</span>
                        <button class="danger-operation-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-operation-dialog__filters">
                        <span>主体名称</span>
                        <el-input v-model.trim="abnormalKeyword" size="mini" clearable placeholder="请输入关键词" />
                    </div>
                    <div class="danger-operation-dialog__table">
                        <div class="danger-operation-dialog__row danger-operation-dialog__row--head" :style="abnormalGrid">
                            <span v-for="column in abnormalColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredAbnormalList"
                            :key="row.name"
                            class="danger-operation-dialog__row danger-operation-dialog__row--link"
                            :style="abnormalGrid"
                            @click="openAbnormalProfile(row, abnormalTitle)"
                        >
                            <span :title="row.name">{{ row.name }}</span>
                            <span>{{ row.type }}</span>
                            <span :title="row.diff">{{ row.diff }}</span>
                            <span><i class="danger-operation-dialog__status" :class="statusTone(row.status)">{{ row.status }}</i></span>
                        </div>
                        <div v-if="!filteredAbnormalList.length" class="danger-operation-dialog__empty">暂无匹配的记录</div>
                    </div>
                </section>
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ vehicleTableTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                        <span class="danger-operation-dialog__count">共 {{ filteredVehicleReport.length }} 条</span>
                        <button class="danger-operation-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-operation-dialog__filters">
                        <span>车牌号码</span>
                        <el-input v-model.trim="vehicleKeyword" size="mini" clearable placeholder="请输入关键词" />
                        <span>比对结果</span>
                        <el-select v-model="vehicleResult" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in compareResultOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                    </div>
                    <div class="danger-operation-dialog__table">
                        <div class="danger-operation-dialog__row danger-operation-dialog__row--head" :style="vehicleGrid">
                            <span v-for="column in vehicleColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredVehicleReport"
                            :key="row.plate"
                            class="danger-operation-dialog__row danger-operation-dialog__row--link"
                            :style="vehicleGrid"
                            @click="openCompareProfile(row, '车辆', vehicleTableTitle)"
                        >
                            <span>{{ row.plate }}</span>
                            <span :title="row.company">{{ row.company }}</span>
                            <span>{{ row.item }}</span>
                            <span :title="row.gov">{{ row.gov }}</span>
                            <span :title="row.bill">{{ row.bill }}</span>
                            <span><i class="danger-operation-dialog__status" :class="resultTone(row.result)">{{ row.result }}</i></span>
                        </div>
                        <div v-if="!filteredVehicleReport.length" class="danger-operation-dialog__empty">暂无匹配的记录</div>
                    </div>
                </section>
            </template>

            <!-- ── 页签四：运输状态 ──────────────────────────── -->
            <template v-else>
                <section class="danger-operation-dialog__card">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ violationBarTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <div class="danger-operation-dialog__chart">
                        <EnterpriseCylinderBar
                            :names="violationNames"
                            :series="violationSeries"
                            :max="100"
                            :interval="25"
                            :show-legend="false"
                        />
                    </div>
                </section>
                <section class="danger-operation-dialog__card">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ violationTrendTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <div class="danger-operation-dialog__chart">
                        <DangerMultiAreaChart
                            :labels="monthLabels"
                            :series="violationTrend"
                            :min="25"
                            :max="125"
                            :interval="25"
                        />
                    </div>
                </section>
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ violationTableTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                        <span class="danger-operation-dialog__count">共 {{ filteredViolationList.length }} 条</span>
                        <button class="danger-operation-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-operation-dialog__filters">
                        <span>车牌号码</span>
                        <el-input v-model.trim="violationKeyword" size="mini" clearable placeholder="请输入车牌号码" />
                    </div>
                    <div class="danger-operation-dialog__table">
                        <div class="danger-operation-dialog__row danger-operation-dialog__row--head danger-operation-dialog__row--right" :style="violationGrid">
                            <span v-for="column in violationColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredViolationList"
                            :key="row.plate"
                            class="danger-operation-dialog__row danger-operation-dialog__row--right danger-operation-dialog__row--link"
                            :style="violationGrid"
                            @click="openViolationProfile(row, violationTableTitle)"
                        >
                            <span>{{ row.plate }}</span>
                            <span :title="row.type">{{ row.type }}</span>
                            <span>{{ row.time }}</span>
                            <span><i class="danger-operation-dialog__status" :class="statusTone(row.status)">{{ row.status }}</i></span>
                        </div>
                        <div v-if="!filteredViolationList.length" class="danger-operation-dialog__empty">暂无匹配的车辆</div>
                    </div>
                </section>
            </template>
        </div>
        <!-- 比对概况子弹窗（企业 / 从业人员 / 车辆比对报表点击行打开） -->
        <DangerCompareProfileDialog
            :visible.sync="compareProfileVisible"
            :row="compareProfileRow"
            :kind="compareProfileKind"
            :source-title="compareProfileSourceTitle"
        />
        <!-- 融合异常概况子弹窗（营运数据融合异常清单点击行打开） -->
        <DangerAbnormalProfileDialog
            :visible.sync="abnormalProfileVisible"
            :row="abnormalProfileRow"
            :source-title="abnormalProfileSourceTitle"
        />
        <!-- 违规车辆概况子弹窗（违规车辆清单点击行打开） -->
        <DangerViolationProfileDialog
            :visible.sync="violationProfileVisible"
            :row="violationProfileRow"
            :source-title="violationProfileSourceTitle"
        />
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import DangerMultiAreaChart from './DangerMultiAreaChart'
import DangerCompareProfileDialog from './DangerCompareProfileDialog'
import DangerAbnormalProfileDialog from './DangerAbnormalProfileDialog'
import DangerViolationProfileDialog from './DangerViolationProfileDialog'
import { pickData } from '../../../utils'
import { getDangerFusionDetail } from '@/api/screen/freight-danger'

const monthLabels = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

// 页签 → 详情 section 编码：企业 s1、从业人员 s2、营运 s3、运输状态 s4
const FUSION_TAB_SECTIONS = { enterprise: 's1', staff: 's2', operation: 's3', transport: 's4' }

// 占比文本：1 位小数、整数去尾（39.4 → '39.4'、26.8 → '26.8'）
const toPercent = (value, total) => {
    const num = Number(value)
    if (!total || Number.isNaN(num)) return '0'
    return String(Number(((num / total) * 100).toFixed(1)))
}

// ── 企业页签 mock（接口成功时柱图覆盖，报表行数据接口暂无保留）──
const enterpriseCompareNames = ['工商登记信息', '经营范围', '运力规模', '经营状态']
// 企业柱图双系列配色兜底（比对一致 / 存在差异）
const ENTERPRISE_COMPARE_COLORS = ['#3FCB6E', '#E34D59']
const COMPARE_RESULT_OPTIONS = ['全部结果', '一致', '不一致', '缺项']
const compareColumns = ['企业名称', '比对项', '监管系统数据', '运单系统数据', '差异说明', '比对结果']
const ENTERPRISE_REPORT = [
    { name: '宁波瓯港联运有限公司', item: '运力规模', gov: '普通货运+危货(专项)', bill: '实际承运易燃液体(超范围)', diff: '监管系统未备案', result: '缺项' },
    { name: '宁波安能运输有限公司', item: '经营状态', gov: '许可范围内', bill: '许可范围内', diff: '—', result: '一致' },
    { name: '宁波甬舟供应链有限公司', item: '运力规模', gov: '许可证有效期至2025-06', bill: '实际承运易燃液体(超范围)', diff: '运力申报不一致', result: '缺项' },
    { name: '宁波众联物流有限公司', item: '工商登记信息', gov: '许可范围内', bill: '许可范围内', diff: '—', result: '一致' },
    { name: '宁波宏运物流有限公司', item: '经营范围', gov: '普通货运', bill: '危险货物第3类', diff: '经营范围不一致', result: '缺项' },
    { name: '宁波海港联运有限公司', item: '经营状态', gov: '开业', bill: '开业', diff: '—', result: '一致' },
    { name: '宁波辰邦货运有限公司', item: '运力规模', gov: '18辆', bill: '18辆', diff: '—', result: '一致' },
    { name: '宁波金曜供应链有限公司', item: '工商登记信息', gov: '存续', bill: '存续', diff: '—', result: '一致' }
]

// ── 从业人员页签：统计卡初值 '—'，label/value/unit 全取接口（stats[].items）──
const staffStats = [
    { label: '比对总人数', value: '—', unit: '' },
    { label: '证照信息一致', value: '—', unit: '' },
    { label: '证照差异', value: '—', unit: '' },
    { label: '信息缺项', value: '—', unit: '' }
]
const staffColumns = ['姓名', '所属企业', '比对项', '监管系统数据', '运单系统数据', '比对结果']
const STAFF_REPORT = [
    { name: '李刚师傅', company: '宁波顺丰货运有限公司', item: '押运员证', gov: '已注销', bill: '运单填报无证号', result: '缺项' },
    { name: '赵刚师傅', company: '宁波安能供应链有限公司', item: '从业资格证', gov: '证件有效', bill: '证件有效', result: '一致' },
    { name: '黄涛师傅', company: '宁波宏运供应链有限公司', item: '从业资格证', gov: '证件有效期至2025-05', bill: '实际驾驶B2', result: '缺项' },
    { name: '李辉师傅', company: '宁波瓯通物流有限公司', item: '押运员证', gov: '准驾车型A2', bill: '实际驾驶B2', result: '缺项' },
    { name: '王磊师傅', company: '宁波中远货运有限公司', item: '从业资格证', gov: '证件有效', bill: '证件有效', result: '一致' },
    { name: '刘洋师傅', company: '宁波海港联运有限公司', item: '押运员证', gov: '证件有效期至2026-01', bill: '证件有效期至2026-01', result: '一致' },
    { name: '张伟师傅', company: '宁波辰邦货运有限公司', item: '从业资格证', gov: '已过期', bill: '运单填报无证号', result: '缺项' },
    { name: '陈静师傅', company: '宁波金曜供应链有限公司', item: '押运员证', gov: '证件有效', bill: '证件有效', result: '一致' }
]

// ── 营运页签 mock（接口成功时柱图/环图覆盖，清单报表行保留）─
const fusionNames = ['企业基础数据', '从业人员基础数据', '营运数据', '运输状态']
const operationCompareNames = ['企业', '从业人员', '营运车辆']
// 营运柱图配色兜底
const OPERATION_COMPARE_COLORS = ['#2D87FF', '#1666B8']
const FUSION_RATE_COLORS = ['#2D87FF']
const VIOLATION_BAR_COLORS = ['#E34D59']
// 违规月度趋势多折线配色兜底
const VIOLATION_TREND_COLORS = ['#3D8BFF', '#1666B8']
const ABNORMAL_PIE = [
    { name: '不具备营运资质运输', value: 28, percent: '39.4', color: '#2D7CFF' },
    { name: '停运时营运仍运输', value: 19, percent: '26.8', color: '#22C4A3' },
    { name: '货资过期仍营运', value: 24, percent: '33.8', color: '#1666B8' }
]
// 营运异常环图配色兜底
const ABNORMAL_COLORS = ABNORMAL_PIE.map(item => item.color)
const abnormalColumns = ['主体名称', '主体类型', '异常说明', '状态']
const vehicleColumns = ['车牌号码', '所属企业', '比对项', '监管系统数据', '运单系统数据', '比对结果']
const VEHICLE_REPORT = [
    { plate: '浙BU820E', company: '宁波瓯港供应链有限公司', item: '罐体检验', gov: '证件有效', bill: '证件有效', result: '一致' },
    { plate: '浙BY7570', company: '宁波众联物流有限公司', item: '罐体检验', gov: '核定30吨', bill: '仍在有在途运单', result: '缺项' },
    { plate: '浙BN882X', company: '宁波顺馨运输有限公司', item: '道路运输证', gov: '证件有效', bill: '证件有效', result: '一致' },
    { plate: '浙BF21R9', company: '宁波海港联运有限公司', item: '道路运输证', gov: '证件有效', bill: '证件有效', result: '一致' },
    { plate: '浙BK43D6', company: '宁波安能物流有限公司', item: '罐体检验', gov: '检验有效期至2026-03', bill: '证件有效', result: '一致' },
    { plate: '浙BM27H4', company: '宁波宏运物流有限公司', item: '道路运输证', gov: '已注销', bill: '仍在有在途运单', result: '缺项' },
    { plate: '浙BT92N5', company: '宁波辰邦货运有限公司', item: '罐体检验', gov: '证件有效', bill: '证件有效', result: '一致' },
    { plate: '浙BW64G8', company: '宁波金曜供应链有限公司', item: '道路运输证', gov: '证件有效', bill: '证件有效', result: '一致' }
]
const ABNORMAL_LIST = [
    { name: '宁波海港供应链有限公司', type: '从业人员', diff: '经营许可证过期仍营运', status: '已处理' },
    { name: '宁波瓯港货运有限公司', type: '营运车辆', diff: '经营许可证过期仍营运', status: '已处理' },
    { name: '浙BKK99M', type: '营运车辆', diff: '经营许可证过期仍营运', status: '已处理' },
    { name: '宁波宏运物流有限公司', type: '企业', diff: '不具备营运资质运输', status: '已处理' },
    { name: '浙BE32T7', type: '营运车辆', diff: '停运时营运仍运输', status: '已处理' },
    { name: '宁波众联货运有限公司', type: '从业人员', diff: '不具备营运资质运输', status: '已处理' },
    { name: '浙BM68Y3', type: '营运车辆', diff: '货资过期仍营运', status: '已处理' },
    { name: '宁波安能物流有限公司', type: '企业', diff: '货资过期仍营运', status: '已处理' }
]

// ── 运输状态页签 mock（接口成功时柱图覆盖，趋势/清单行保留）──
const violationNames = ['有定位无运单', '有运单无定位']
const violationColumns = ['车牌号码', '违规类型', '发生时间', '状态']
const VIOLATION_LIST = [
    { plate: '浙BL8211', type: '有定位无运单(车辆非正常不在线)', time: '07-26 18:49', status: '未处理' },
    { plate: '浙BV1R7D', type: '有运单无定位(未按规定使用运单)', time: '07-18 12:37', status: '未处理' },
    { plate: '浙BRU52F', type: '有运单无定位(车辆非正常不在线)', time: '07-30 02:18', status: '未处理' },
    { plate: '浙BN666H', type: '有定位无运单(未按规定使用运单)', time: '07-18 05:32', status: '已处理' },
    { plate: '浙BC29K5', type: '有定位无运单(车辆非正常不在线)', time: '07-22 09:15', status: '未处理' },
    { plate: '浙BD53M8', type: '有运单无定位(未按规定使用运单)', time: '07-25 14:02', status: '已处理' },
    { plate: '浙BG71P2', type: '有定位无运单(车辆非正常不在线)', time: '07-28 20:44', status: '未处理' },
    { plate: '浙BJ36W6', type: '有运单无定位(车辆非正常不在线)', time: '07-19 16:28', status: '已处理' }
]

// 融合分析点击弹窗：企业 / 从业人员 / 营运 / 运输状态 四个页签；
// 卡片与表格样式复用运行状态弹窗的 dangerOperationDialog.scss，
// 柱图复用 EnterpriseCylinderBar、多折线复用 DangerMultiAreaChart；
// mock 数据作为兜底，按页签懒加载详情（s1-s4），柱图/环图成功后覆盖
export default {
    name: 'FreightDangerFusionDialog',
    components: {
        ScreenDialog,
        Pie3DChart,
        EnterpriseCylinderBar,
        DangerMultiAreaChart,
        DangerCompareProfileDialog,
        DangerAbnormalProfileDialog,
        DangerViolationProfileDialog
    },
    props: {
        visible: { type: Boolean, default: false }
    },
    data() {
        return {
            loadedSections: {},
            // 比对概况 / 融合异常概况 / 违规车辆概况子弹窗（点击报表或清单行打开）
            compareProfileVisible: false,
            compareProfileRow: null,
            compareProfileKind: '企业',
            compareProfileSourceTitle: '',
            abnormalProfileVisible: false,
            abnormalProfileRow: null,
            abnormalProfileSourceTitle: '',
            violationProfileVisible: false,
            violationProfileRow: null,
            violationProfileSourceTitle: '',
            tabs: [
                { key: 'enterprise', label: '企业' },
                { key: 'staff', label: '从业人员' },
                { key: 'operation', label: '营运' },
                { key: 'transport', label: '运输状态' }
            ],
            activeTab: 'enterprise',
            // 卡片标题全部取接口（失败留空）
            enterpriseChartTitle: '',
            enterpriseTableTitle: '',
            staffStatsTitle: '',
            staffTableTitle: '',
            fusionChartTitle: '',
            operationCompareTitle: '',
            abnormalTitle: '',
            abnormalTableTitle: '',
            vehicleTableTitle: '',
            violationBarTitle: '',
            violationTrendTitle: '',
            violationTableTitle: '',
            monthLabels,
            enterpriseCompareNames,
            enterpriseCompareSeries: [
                { name: '比对一致(家)', data: [185, 168, 170, 180], color: '#3FCB6E' },
                { name: '存在差异(家)', data: [5, 15, 12, 8], color: '#E34D59' }
            ],
            compareColumns,
            enterpriseKeyword: '',
            enterpriseResult: '全部结果',
            compareResultOptions: COMPARE_RESULT_OPTIONS,
            staffStats,
            staffColumns,
            staffKeyword: '',
            staffResult: '全部结果',
            fusionNames,
            fusionSeries: [{ name: '一致率', data: [95, 98, 96, 95], color: '#2D87FF' }],
            operationCompareNames,
            operationCompareSeries: [
                { name: '比对总数', data: [130, 9800, 3800], color: '#2D87FF' },
                { name: '异常数', data: [18, 120, 50], color: '#1666B8' }
            ],
            abnormalColumns,
            abnormalKeyword: '',
            // 营运异常类型环图数据（接口成功时覆盖）
            abnormalGroups: ABNORMAL_PIE,
            vehicleColumns,
            vehicleKeyword: '',
            vehicleResult: '全部结果',
            violationNames,
            violationSeries: [{ name: '违规数', data: [88, 58], color: '#E34D59' }],
            violationColumns,
            violationTrend: [
                { name: '有定位无运单', color: '#3D8BFF', values: [95, 105, 112, 102, 100, 99, 98, 82, 62, 72, 68, 66] },
                { name: '有运单无定位', color: '#1666B8', values: [68, 72, 75, 70, 66, 63, 58, 55, 50, 52, 50, 52] }
            ],
            violationKeyword: ''
        }
    },
    computed: {
        compareGrid() {
            return { gridTemplateColumns: '1.8fr 1fr 1.7fr 1.7fr 1.3fr 0.9fr' }
        },
        staffGrid() {
            return { gridTemplateColumns: '1fr 1.9fr 1.2fr 1.6fr 1.6fr 0.9fr' }
        },
        abnormalGrid() {
            return { gridTemplateColumns: '2fr 1fr 2.4fr 0.9fr' }
        },
        vehicleGrid() {
            return { gridTemplateColumns: '1.1fr 1.9fr 1.1fr 1.6fr 1.6fr 0.9fr' }
        },
        violationGrid() {
            return { gridTemplateColumns: '1.2fr 2.6fr 1.2fr 0.9fr' }
        },
        // 营运异常类型环图（Pie3DChart + 右侧图例，其他弹窗同款）
        abnormalPie() {
            return this.abnormalGroups.map(item => ({
                name: item.name,
                value: item.value,
                rawValue: item.value,
                percent: item.percent,
                color: item.color
            }))
        },
        // 环图中心合计：由环图数值求和
        abnormalTotal() {
            return this.abnormalGroups.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
        },
        filteredEnterpriseReport() {
            return this.filterCompareRows(ENTERPRISE_REPORT, this.enterpriseKeyword, this.enterpriseResult)
        },
        filteredStaffReport() {
            return this.filterCompareRows(STAFF_REPORT, this.staffKeyword, this.staffResult)
        },
        filteredAbnormalList() {
            return ABNORMAL_LIST.filter(row => !this.abnormalKeyword || row.name.includes(this.abnormalKeyword))
        },
        filteredVehicleReport() {
            return VEHICLE_REPORT.filter(row => {
                if (this.vehicleKeyword && !row.plate.includes(this.vehicleKeyword)) return false
                return this.vehicleResult === '全部结果' || row.result === this.vehicleResult
            })
        },
        filteredViolationList() {
            return VIOLATION_LIST.filter(row => !this.violationKeyword || row.plate.includes(this.violationKeyword))
        }
    },
    watch: {
        // 首次打开拉取当前页签对应 section；切换页签时未加载过的 section 再拉
        visible(value) {
            if (value) this.ensureSection(FUSION_TAB_SECTIONS[this.activeTab])
        },
        activeTab(tab) {
            this.ensureSection(FUSION_TAB_SECTIONS[tab])
        }
    },
    methods: {
        // 打开比对概况子弹窗（企业 / 从业人员 / 车辆比对报表行，记录来源表标题）
        openCompareProfile(row, kind, sourceTitle) {
            this.compareProfileRow = row || null
            this.compareProfileKind = kind || '企业'
            this.compareProfileSourceTitle = sourceTitle || ''
            this.compareProfileVisible = true
        },
        // 打开融合异常概况子弹窗（营运数据融合异常清单行）
        openAbnormalProfile(row, sourceTitle) {
            this.abnormalProfileRow = row || null
            this.abnormalProfileSourceTitle = sourceTitle || ''
            this.abnormalProfileVisible = true
        },
        // 打开违规车辆概况子弹窗（违规车辆清单行）
        openViolationProfile(row, sourceTitle) {
            this.violationProfileRow = row || null
            this.violationProfileSourceTitle = sourceTitle || ''
            this.violationProfileVisible = true
        },
        // section 懒加载守卫：每个 section 仅请求一次
        ensureSection(section) {
            if (!section || this.loadedSections[section]) return
            this.loadedSections[section] = true
            this.fetchDetail(section)
        },
        // 详情：柱图 / 环图 / 趋势折线成功后覆盖并取标题；tables 标题与筛选下拉取接口；
        // 从业人员页签无 charts，统计卡 items 单独取接口（行数据接口没有，保留本地示例）
        async fetchDetail(section) {
            try {
                const data = pickData(await getDangerFusionDetail({ section }))
                if (!data) return
                this.applyCharts(data.charts || [], section)
                this.applyStats(data, section)
                this.applyFusionTables(data.tables || [], section)
            } catch (e) {
                // 接口失败静默：保留 mock 兜底
            }
        },
        // 按 title 关键字查找柱图（图表级 color/yMax 或任一系列 color，任一存在即可映射）
        findBarChart(charts, keyword) {
            return (charts || []).find(item => item && item.kind === 'bar' &&
                (item.color || item.yMax !== undefined ||
                    (Array.isArray(item.series) && item.series.some(sub => sub && sub.color))) &&
                (!keyword || (item.title || '').includes(keyword)) &&
                Array.isArray(item.x) && item.x.length &&
                Array.isArray(item.series) && item.series.length) || null
        },
        // 按 title 关键字与 kind 查找图表，匹配不到返回 null
        findChart(charts, keyword, kind) {
            return (charts || []).find(item => item &&
                (!keyword || (item.title || '').includes(keyword)) &&
                (!kind || item.kind === kind)) || null
        },
        // 柱图系列覆盖：颜色优先用接口 series[].color / chart.color，缺省沿用现有配色
        toBarSeries(series, chart, fallbackColors) {
            return (series || []).map((item, index) => ({
                name: item.name,
                data: Array.isArray(item.data) ? item.data : [],
                color: item.color || (chart && chart.color) || fallbackColors[index % fallbackColors.length]
            }))
        },
        // 按 section 与当前页签匹配后分发，避免异步返回时页签已切换导致数据错位
        applyCharts(charts, section) {
            if (section !== FUSION_TAB_SECTIONS[this.activeTab]) return
            const list = charts || []
            if (this.activeTab === 'enterprise') {
                // 企业基础数据比对结果统计柱图（双系列），标题取接口
                const bar = this.findBarChart(list, '比对结果统计')
                if (bar) {
                    this.enterpriseChartTitle = bar.title || ''
                    this.enterpriseCompareNames = bar.x
                    this.enterpriseCompareSeries = this.toBarSeries(bar.series, bar, ENTERPRISE_COMPARE_COLORS)
                }
            } else if (this.activeTab === 'operation') {
                // 融合分析一致率柱图（单系列）
                const fusion = this.findBarChart(list, '融合分析')
                if (fusion) {
                    this.fusionChartTitle = fusion.title || ''
                    this.fusionNames = fusion.x
                    this.fusionSeries = this.toBarSeries(fusion.series, fusion, FUSION_RATE_COLORS)
                }
                // 营运数据比对结果统计柱图（双系列）
                const compare = this.findBarChart(list, '比对结果统计')
                if (compare) {
                    this.operationCompareTitle = compare.title || ''
                    this.operationCompareNames = compare.x
                    this.operationCompareSeries = this.toBarSeries(compare.series, compare, OPERATION_COMPARE_COLORS)
                }
                // 营运异常类型占比环图：percent 按 value/total 计算，颜色优先用接口色
                const pie = this.findChart(list, '异常', 'pie')
                const pieData = pie && Array.isArray(pie.data) ? pie.data : null
                if (pieData && pieData.length) {
                    this.abnormalTitle = pie.title || ''
                    const total = pieData.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
                    this.abnormalGroups = pieData.map((item, index) => ({
                        name: item.name,
                        value: Number(item.value) || 0,
                        percent: toPercent(item.value, total),
                        color: item.color || ABNORMAL_COLORS[index % ABNORMAL_COLORS.length]
                    }))
                }
            } else if (this.activeTab === 'transport') {
                // 运输状态违规统计柱图（单系列）
                const bar = this.findBarChart(list, '违规统计')
                if (bar) {
                    this.violationBarTitle = bar.title || ''
                    this.violationNames = bar.x
                    this.violationSeries = this.toBarSeries(bar.series, bar, VIOLATION_BAR_COLORS)
                }
                // 运输状态违规月度趋势折线（多系列）
                const trend = this.findChart(list, '违规月度趋势', 'line')
                if (trend && Array.isArray(trend.x) && trend.x.length && Array.isArray(trend.series) && trend.series.length) {
                    this.violationTrendTitle = trend.title || ''
                    this.monthLabels = trend.x
                    this.violationTrend = trend.series.map((item, index) => ({
                        name: item.name,
                        color: item.color || VIOLATION_TREND_COLORS[index % VIOLATION_TREND_COLORS.length],
                        values: Array.isArray(item.data) ? item.data : []
                    }))
                }
            }
        },
        // 从业人员页签：接口仅 stats（无 charts），统计卡 label/value/unit 全取接口
        applyStats(data, section) {
            if (section !== FUSION_TAB_SECTIONS.staff) return
            const stat = (data.stats || []).find(item => item && (item.title || '').includes('比对差异统计'))
            if (stat && Array.isArray(stat.items) && stat.items.length) {
                this.staffStatsTitle = stat.title || ''
                this.staffStats = stat.items.map(item => ({
                    label: item.label,
                    value: item.value == null ? '—' : String(item.value),
                    unit: item.unit || ''
                }))
            }
        },
        // 表格标题取接口（tables 仅定义列与筛选，行数据保留本地示例）
        applyFusionTables(tables, section) {
            const list = tables || []
            if (section === FUSION_TAB_SECTIONS.enterprise) {
                const report = list.find(item => item && (item.title || '').includes('报表'))
                if (report && report.title) this.enterpriseTableTitle = report.title
                this.applyCompareResultOptions(list)
            } else if (section === FUSION_TAB_SECTIONS.staff) {
                const report = list.find(item => item && (item.title || '').includes('报表'))
                if (report && report.title) this.staffTableTitle = report.title
                this.applyCompareResultOptions(list)
            } else if (section === FUSION_TAB_SECTIONS.operation) {
                const abnormal = list.find(item => item && (item.title || '').includes('清单'))
                if (abnormal && abnormal.title) this.abnormalTableTitle = abnormal.title
                const report = list.find(item => item && (item.title || '').includes('报表'))
                if (report && report.title) this.vehicleTableTitle = report.title
                this.applyCompareResultOptions(list)
            } else if (section === FUSION_TAB_SECTIONS.transport) {
                const violation = list.find(item => item && (item.title || '').includes('清单'))
                if (violation && violation.title) this.violationTableTitle = violation.title
            }
        },
        // 比对结果筛选档位取接口（一致/不一致/缺项），当前值不在选项中时回落到第一项
        applyCompareResultOptions(tables) {
            let filter = null
            tables.some(table => {
                filter = ((table && table.filters) || []).find(item => item && (item.label || '') === '比对结果') || null
                return Boolean(filter && Array.isArray(filter.options) && filter.options.length)
            })
            if (filter && Array.isArray(filter.options) && filter.options.length) {
                this.compareResultOptions = filter.options
                const modelKeys = ['enterpriseResult', 'staffResult', 'vehicleResult']
                modelKeys.forEach(modelKey => {
                    if (!filter.options.includes(this[modelKey])) this[modelKey] = filter.options[0]
                })
            }
        },
        filterCompareRows(rows, keyword, result) {
            return rows.filter(row => {
                if (keyword && !row.name.includes(keyword)) return false
                return result === '全部结果' || row.result === result
            })
        },
        // 比对结果标签：一致/已处理绿、缺项红、未处理橙红
        resultTone(result) {
            return result === '一致' ? 'is-ok' : 'is-err'
        },
        statusTone(status) {
            return status === '已处理' ? 'is-ok' : 'is-err'
        }
    }
}
</script>

<style lang="scss" scoped>
// 复用运行状态弹窗整份样式（卡片 / 页签 / 统计卡 / 排行 / 表格）
@import './dangerOperationDialog.scss';
</style>
