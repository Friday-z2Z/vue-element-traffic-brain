<template>
    <ScreenDialog :visible="visible" title="运行状态" :width="1180" @update:visible="$emit('update:visible', $event)">
        <div class="danger-operation-dialog">
            <!-- 四个页签：货运分析 / 托运方统计 / 运单分析 / 一单四状态 -->
            <div class="danger-operation-dialog__tabs">
                <button
                    v-for="tab in tabs"
                    :key="tab.key"
                    :class="['danger-operation-dialog__tab', { 'is-active': activeTab === tab.key }]"
                    type="button"
                    @click="activeTab = tab.key"
                >{{ tab.label }}</button>
            </div>

            <!-- ── 页签一：货运分析 ──────────────────────────── -->
            <template v-if="activeTab === 'freight'">
                <section class="danger-operation-dialog__card">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ freightTrendTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <CruiseTaxiAreaChart
                        class="danger-operation-dialog__chart"
                        name="趟次"
                        :labels="monthLabels"
                        :values="freightStatusTrend"
                        :smooth="false"
                        :show-label="false"
                        line-color="#2D87FF"
                        dark-color="#1B63D9"
                        area-from="rgba(45, 135, 255, 0.28)"
                        area-to="rgba(45, 135, 255, 0.02)"
                    />
                </section>
                <section class="danger-operation-dialog__card">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ cargoRankTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <ul class="danger-operation-dialog__rank">
                        <li
                            v-for="(item, index) in cargoRankWithWidth"
                            :key="item.name"
                            class="danger-operation-dialog__rank-row"
                        >
                            <span class="danger-operation-dialog__rank-name">{{ item.name }}</span>
                            <span class="danger-operation-dialog__rank-track">
                                <i :style="barGrowStyle(item.barWidth, index)" />
                            </span>
                            <strong class="danger-operation-dialog__rank-value">{{ item.value }}</strong>
                        </li>
                    </ul>
                </section>
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ cargoYearTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                        <span class="danger-operation-dialog__count">共 {{ filteredCargoYear.length }} 条</span>
                        <button class="danger-operation-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-operation-dialog__filters">
                        <span>货物名称</span>
                        <el-input v-model.trim="cargoYearKeyword" size="mini" clearable placeholder="请输入关键词" />
                        <span>货物名称</span>
                        <el-select v-model="cargoYearName" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in cargoNameOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                        <span>类别</span>
                        <el-select v-model="cargoYearCategory" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in cargoCategoryOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                        <span>项别</span>
                        <el-select v-model="cargoYearItem" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in cargoItemOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                    </div>
                    <div class="danger-operation-dialog__table">
                        <div class="danger-operation-dialog__row danger-operation-dialog__row--head danger-operation-dialog__row--right" :style="cargoGrid">
                            <span v-for="column in cargoColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredCargoYear"
                            :key="row.name"
                            class="danger-operation-dialog__row danger-operation-dialog__row--right danger-operation-dialog__row--link"
                            :style="cargoGrid"
                            @click="openCargoProfile(row, '按年', cargoYearTitle)"
                        >
                            <span>{{ row.name }}</span>
                            <span>{{ row.category }}</span>
                            <span>{{ row.item }}</span>
                            <span>{{ formatNumber(row.trips) }}</span>
                            <span>{{ formatNumber(row.tons) }}</span>
                        </div>
                        <div v-if="!filteredCargoYear.length" class="danger-operation-dialog__empty">暂无匹配的货物</div>
                    </div>
                </section>
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ cargoMonthTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                        <span class="danger-operation-dialog__count">共 {{ filteredCargoMonth.length }} 条</span>
                        <button class="danger-operation-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-operation-dialog__filters">
                        <span>货物名称</span>
                        <el-input v-model.trim="cargoMonthKeyword" size="mini" clearable placeholder="请输入关键词" />
                        <span>货物名称</span>
                        <el-select v-model="cargoMonthName" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in cargoNameOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                        <span>类别</span>
                        <el-select v-model="cargoMonthCategory" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in cargoCategoryOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                        <span>项别</span>
                        <el-select v-model="cargoMonthItem" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in cargoItemOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                    </div>
                    <div class="danger-operation-dialog__table">
                        <div class="danger-operation-dialog__row danger-operation-dialog__row--head danger-operation-dialog__row--right" :style="cargoGrid">
                            <span v-for="column in cargoColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredCargoMonth"
                            :key="row.name"
                            class="danger-operation-dialog__row danger-operation-dialog__row--right danger-operation-dialog__row--link"
                            :style="cargoGrid"
                            @click="openCargoProfile(row, '按月', cargoMonthTitle)"
                        >
                            <span>{{ row.name }}</span>
                            <span>{{ row.category }}</span>
                            <span>{{ row.item }}</span>
                            <span>{{ formatNumber(row.trips) }}</span>
                            <span>{{ formatNumber(row.tons) }}</span>
                        </div>
                        <div v-if="!filteredCargoMonth.length" class="danger-operation-dialog__empty">暂无匹配的货物</div>
                    </div>
                </section>
            </template>

            <!-- ── 页签二：托运方统计 ────────────────────────── -->
            <template v-else-if="activeTab === 'shipper'">
                <section class="danger-operation-dialog__card">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ shipperTrendTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <CruiseTaxiAreaChart
                        class="danger-operation-dialog__chart"
                        name="运输趟次"
                        :labels="monthLabels"
                        :values="shipperTrend"
                        :show-label="false"
                        :min="7000"
                        :max="11000"
                        :interval="1000"
                        line-color="#2D87FF"
                        dark-color="#1B63D9"
                        area-from="rgba(45, 135, 255, 0.28)"
                        area-to="rgba(45, 135, 255, 0.02)"
                    />
                </section>
                <section class="danger-operation-dialog__card">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ shipperRankTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <ul class="danger-operation-dialog__rank">
                        <li
                            v-for="(item, index) in shipperRankWithWidth"
                            :key="item.name"
                            class="danger-operation-dialog__rank-row"
                        >
                            <span class="danger-operation-dialog__rank-name danger-operation-dialog__rank-name--wide">{{ item.name }}</span>
                            <span class="danger-operation-dialog__rank-track">
                                <i :style="barGrowStyle(item.barWidth, index)" />
                            </span>
                            <strong class="danger-operation-dialog__rank-value">{{ formatNumber(item.value) }}</strong>
                        </li>
                    </ul>
                </section>
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ shipperTop3Title }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <DangerMultiAreaChart
                        class="danger-operation-dialog__chart danger-operation-dialog__chart--tall"
                        :labels="monthLabels"
                        :series="shipperTop3"
                        :min="400"
                        :max="1000"
                        :interval="200"
                    />
                </section>
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ shipperYearTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                        <span class="danger-operation-dialog__count">共 {{ filteredShipperDetail.length }} 条</span>
                        <button class="danger-operation-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-operation-dialog__filters">
                        <span>托运方</span>
                        <el-input v-model.trim="shipperKeyword" size="mini" clearable placeholder="请输入关键词" />
                        <span>区域类型</span>
                        <el-select v-model="shipperRegion" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in shipperRegionOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                    </div>
                    <div class="danger-operation-dialog__table">
                        <div class="danger-operation-dialog__row danger-operation-dialog__row--head danger-operation-dialog__row--right" :style="shipperGrid">
                            <span v-for="column in shipperColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredShipperDetail"
                            :key="row.name"
                            class="danger-operation-dialog__row danger-operation-dialog__row--right"
                            :style="shipperGrid"
                        >
                            <span>{{ row.name }}</span>
                            <span>{{ row.region }}</span>
                            <span>{{ formatNumber(row.trips) }}</span>
                            <span>{{ row.tons }}</span>
                            <span>{{ row.rate }}%</span>
                        </div>
                        <div v-if="!filteredShipperDetail.length" class="danger-operation-dialog__empty">暂无匹配的托运方</div>
                    </div>
                </section>
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ shipperMonthTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                        <span class="danger-operation-dialog__count">共 {{ filteredShipperMonth.length }} 条</span>
                        <button class="danger-operation-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-operation-dialog__filters">
                        <span>托运方</span>
                        <el-input v-model.trim="shipperMonthKeyword" size="mini" clearable placeholder="请输入关键词" />
                        <span>区域类型</span>
                        <el-select v-model="shipperMonthRegion" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in shipperRegionOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                    </div>
                    <div class="danger-operation-dialog__table">
                        <div class="danger-operation-dialog__row danger-operation-dialog__row--head danger-operation-dialog__row--right" :style="shipperGrid">
                            <span v-for="column in shipperColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredShipperMonth"
                            :key="row.name"
                            class="danger-operation-dialog__row danger-operation-dialog__row--right"
                            :style="shipperGrid"
                        >
                            <span>{{ row.name }}</span>
                            <span>{{ row.region }}</span>
                            <span>{{ formatNumber(row.trips) }}</span>
                            <span>{{ row.tons }}</span>
                            <span>{{ row.rate }}%</span>
                        </div>
                        <div v-if="!filteredShipperMonth.length" class="danger-operation-dialog__empty">暂无匹配的托运方</div>
                    </div>
                </section>
            </template>

            <!-- ── 页签三：运单分析 ──────────────────────────── -->
            <template v-else-if="activeTab === 'waybill'">
                <section class="danger-operation-dialog__card">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ waybillTrendTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <CruiseTaxiAreaChart
                        class="danger-operation-dialog__chart"
                        name="电子运单"
                        :labels="monthLabels"
                        :values="waybillTrend"
                        :show-label="false"
                        line-color="#2D87FF"
                        dark-color="#1B63D9"
                        area-from="rgba(45, 135, 255, 0.28)"
                        area-to="rgba(45, 135, 255, 0.02)"
                    />
                </section>
                <section class="danger-operation-dialog__card">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ processTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <EnterpriseCylinderBar
                        class="danger-operation-dialog__chart"
                        :names="processNames"
                        :series="processSeries"
                        :max="15"
                        :interval="5"
                        :show-legend="false"
                    />
                </section>
                <section class="danger-operation-dialog__card">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ waybillStatusTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <div class="danger-operation-dialog__pie">
                        <div class="danger-operation-dialog__pie-wrap">
                            <Pie3DChart :data="waybillStatusPie" :distance="120" unit="" />
                            <div class="danger-operation-dialog__pie-center">
                                <strong>100%</strong>
                            </div>
                        </div>
                        <ul class="danger-operation-dialog__pie-legend">
                            <li v-for="item in waybillStatusPie" :key="item.name">
                                <i class="danger-operation-dialog__dot" :style="{ backgroundColor: item.color }" />
                                <span class="danger-operation-dialog__legend-name">{{ item.name }}</span>
                                <span class="danger-operation-dialog__legend-percent">{{ item.percent }}%</span>
                            </li>
                        </ul>
                    </div>
                </section>
                <section class="danger-operation-dialog__card">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ entTrendTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <DangerMultiAreaChart
                        class="danger-operation-dialog__chart"
                        :labels="dateLabels"
                        :series="enterpriseTrend"
                        :min="400"
                        :max="1200"
                        :interval="200"
                    />
                </section>
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ waybillDetailTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                        <span class="danger-operation-dialog__count">共 {{ filteredWaybillDetail.length }} 条</span>
                        <button class="danger-operation-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-operation-dialog__filters">
                        <span>运单号</span>
                        <el-input v-model.trim="waybillKeyword" size="mini" clearable placeholder="请输入运单号" />
                        <span>运单状态</span>
                        <el-select v-model="waybillStatus" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in waybillStatusOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                        <span>车牌号码</span>
                        <el-select v-model="waybillPlate" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in waybillPlateOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                    </div>
                    <div class="danger-operation-dialog__table">
                        <div class="danger-operation-dialog__row danger-operation-dialog__row--head" :style="waybillGrid">
                            <span v-for="column in waybillColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredWaybillDetail"
                            :key="row.no"
                            class="danger-operation-dialog__row"
                            :style="waybillGrid"
                        >
                            <span>{{ row.no }}</span>
                            <span :title="row.shipper">{{ row.shipper }}</span>
                            <span :title="row.carrier">{{ row.carrier }}</span>
                            <span>{{ row.plate }}</span>
                            <span>{{ row.cargo }}</span>
                            <span class="danger-operation-dialog__num">{{ row.tons }}</span>
                            <span><i class="danger-operation-dialog__status" :class="statusTone(row.status)">{{ row.status }}</i></span>
                            <span>{{ row.time }}</span>
                        </div>
                        <div v-if="!filteredWaybillDetail.length" class="danger-operation-dialog__empty">暂无匹配的运单</div>
                    </div>
                </section>
            </template>

            <!-- ── 页签四：一单四状态 ────────────────────────── -->
            <template v-else>
                <div class="danger-operation-dialog__tabs danger-operation-dialog__tabs--sub">
                    <button
                        v-for="form in formTabs"
                        :key="form.key"
                        :class="['danger-operation-dialog__tab', 'danger-operation-dialog__tab--sub', { 'is-active': activeForm === form.key }]"
                        type="button"
                        @click="activeForm = form.key"
                    >{{ form.label }}</button>
                </div>
                <section class="danger-operation-dialog__card">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ formTrendTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <CruiseTaxiAreaChart
                        class="danger-operation-dialog__chart"
                        :name="activeFormLabel"
                        :labels="dateLabels"
                        :values="formTrend"
                        :show-label="false"
                        line-color="#2D87FF"
                        dark-color="#1B63D9"
                        area-from="rgba(45, 135, 255, 0.28)"
                        area-to="rgba(45, 135, 255, 0.02)"
                    />
                </section>
                <section class="danger-operation-dialog__card">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ formPieTitle }}</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                    </div>
                    <div class="danger-operation-dialog__pie">
                        <div class="danger-operation-dialog__pie-wrap">
                            <Pie3DChart :data="formPie" :distance="120" unit="" />
                            <div class="danger-operation-dialog__pie-center">
                                <strong>100%</strong>
                            </div>
                        </div>
                        <ul class="danger-operation-dialog__pie-legend">
                            <li v-for="item in formPie" :key="item.name">
                                <i class="danger-operation-dialog__dot" :style="{ backgroundColor: item.color }" />
                                <span class="danger-operation-dialog__legend-name">{{ item.name }}</span>
                                <span class="danger-operation-dialog__legend-percent">{{ item.percent }}%</span>
                            </li>
                        </ul>
                    </div>
                </section>
                <section class="danger-operation-dialog__card danger-operation-dialog__card--full">
                    <div class="danger-operation-dialog__card-head">
                        <div class="danger-operation-dialog__card-title">{{ activeFormLabel }}状态跟踪（点击行查看明细）</div>
                        <i class="el-icon-info danger-operation-dialog__info" />
                        <span class="danger-operation-dialog__count">共 {{ filteredFormDetail.length }} 条</span>
                        <button class="danger-operation-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-operation-dialog__filters">
                        <span>作业单号</span>
                        <el-input v-model.trim="formKeyword" size="mini" clearable placeholder="请输入作业单号" />
                        <span>{{ activeFormLabel }}状态</span>
                        <el-select v-model="formStatus" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in formStatusOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                        <span>时间段</span>
                        <el-select v-model="formPeriod" size="mini" class="danger-operation-dialog__select">
                            <el-option v-for="option in formPeriodOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                    </div>
                    <div class="danger-operation-dialog__table">
                        <div class="danger-operation-dialog__row danger-operation-dialog__row--head danger-operation-dialog__row--right" :style="formGrid">
                            <span v-for="column in formColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredFormDetail"
                            :key="row.no"
                            class="danger-operation-dialog__row danger-operation-dialog__row--right"
                            :style="formGrid"
                        >
                            <span>{{ row.no }}</span>
                            <span :title="row.company">{{ row.company }}</span>
                            <span>{{ row.plate }}</span>
                            <span>{{ row.time }}</span>
                            <span><i class="danger-operation-dialog__status" :class="statusTone(row.status)">{{ row.status }}</i></span>
                            <span>{{ row.cargo }}</span>
                            <span>{{ row.tons }}</span>
                            <span>{{ row.route }}</span>
                            <span>{{ row.driver }}</span>
                        </div>
                        <div v-if="!filteredFormDetail.length" class="danger-operation-dialog__empty">暂无匹配的作业单</div>
                    </div>
                </section>
            </template>
        </div>

        <!-- 货运量统计口径子弹窗（危险货物货运明细按年/按月点击行打开） -->
        <DangerCargoProfileDialog
            :visible.sync="cargoProfileVisible"
            :row="cargoProfileRow"
            :period="cargoProfilePeriod"
            :source-title="cargoProfileSourceTitle"
        />
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import CruiseTaxiAreaChart from '@/views/screen/pages/page-three/components/TopicDetail/components/CruiseTaxiAreaChart'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import DangerMultiAreaChart from './DangerMultiAreaChart'
import DangerCargoProfileDialog from './DangerCargoProfileDialog'
import { pickData } from '../../../utils'
import { getDangerOperationsDetail } from '@/api/screen/freight-danger'

const monthLabels = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
const dateLabels = ['07-17', '07-18', '07-19', '07-20', '07-21', '07-22', '07-23', '07-24', '07-25', '07-26', '07-27', '07-28', '07-29', '07-30']

// 页签 / 一单四状态子页签 → 详情 section 编码（s5-s8 仅在切到对应子页签时请求）
const TAB_SECTIONS = { freight: 's1', shipper: 's2', waybill: 's3', forms: 's4' }
const FORM_SECTIONS = { dispatch: 's5', load: 's6', unload: 's7', receipt: 's8' }

// 占比文本：1 位小数、整数去尾（91.2 → '91.2'、86 → '86'）
const toPercent = (value, total) => {
    const num = Number(value)
    if (!total || Number.isNaN(num)) return '0'
    return String(Number(((num / total) * 100).toFixed(1)))
}

// ── 页签一：货运分析 mock（待接口确认后替换）───────────────
const freightStatusTrend = [2, 2, 2, 2, 2, 2, 2, 3, 1, 2, 2, 2]
const cargoRanks = [
    { name: '易燃液体', value: 1.9 },
    { name: '易燃气体', value: 0.92 },
    { name: '腐蚀性物质', value: 0.78 },
    { name: '毒性物质', value: 0.36 },
    { name: '氧化性物质', value: 0.28 }
]
const cargoColumns = ['货物名称', '类别', '项别', '运输趟次', '货物总重量(吨)']
// 货物名称与接口筛选档位对齐（苯/二甲苯不在接口 options 中，换成液氨/双氧水）
const CARGO_YEAR_ROWS = [
    { name: '汽柴油', category: '第3类 易燃液体', item: '3.1项', trips: 361920, tons: 9976000 },
    { name: '甲醇', category: '第3类 易燃液体', item: '3.1项', trips: 447760, tons: 7192000 },
    { name: '原油制品', category: '第3类 易燃液体', item: '3.2项', trips: 125280, tons: 3712000 },
    { name: '液化气', category: '第2类 气体', item: '2.1项', trips: 153120, tons: 2784000 },
    { name: '液氨', category: '第2类 气体', item: '2.3项', trips: 98640, tons: 1860000 },
    { name: '双氧水', category: '第5类 氧化性物质', item: '5.1项', trips: 87300, tons: 1540000 },
    { name: '盐酸', category: '第8类 腐蚀性物质', item: '8.1项', trips: 64200, tons: 986000 },
    { name: '液碱', category: '第8类 腐蚀性物质', item: '8.2项', trips: 58800, tons: 1120000 }
]
const CARGO_MONTH_ROWS = [
    { name: '汽柴油', category: '第3类 易燃液体', item: '3.1项', trips: 31200, tons: 860000 },
    { name: '甲醇', category: '第3类 易燃液体', item: '3.1项', trips: 38600, tons: 620000 },
    { name: '原油制品', category: '第3类 易燃液体', item: '3.2项', trips: 10800, tons: 320000 },
    { name: '液化气', category: '第2类 气体', item: '2.1项', trips: 13200, tons: 240000 },
    { name: '液氨', category: '第2类 气体', item: '2.3项', trips: 8400, tons: 156000 },
    { name: '双氧水', category: '第5类 氧化性物质', item: '5.1项', trips: 7200, tons: 132000 },
    { name: '盐酸', category: '第8类 腐蚀性物质', item: '8.1项', trips: 5400, tons: 82000 },
    { name: '液碱', category: '第8类 腐蚀性物质', item: '8.2项', trips: 4800, tons: 96000 }
]

// ── 页签二：托运方统计 mock（待接口确认后替换）─────────────
const shipperTrend = [8600, 9000, 9300, 9400, 9500, 9300, 8900, 8500, 8400, 8300, 8500, 8800]
const shipperRanks = [
    { name: '宁波安能物流有限公司', value: 8600 },
    { name: '宁波捷港通联运有限公司', value: 7700 },
    { name: '宁波建俱供应链有限公司', value: 6800 },
    { name: '宁波陆港供应链有限公司', value: 5900 },
    { name: '宁波澳通运输有限公司', value: 5000 },
    { name: '宁波众荣货运有限公司', value: 4100 },
    { name: '宁波众联联运有限公司', value: 3200 },
    { name: '宁波陆港物流有限公司', value: 2600 }
]
const shipperTop3 = [
    { name: '托运方A', color: '#3D8BFF', values: [760, 800, 810, 830, 860, 850, 820, 780, 720, 730, 700, 760] },
    { name: '托运方B', color: '#1666B8', values: [620, 660, 690, 740, 730, 700, 650, 630, 610, 600, 610, 650] },
    { name: '托运方C', color: '#22C4A3', values: [540, 560, 590, 600, 610, 590, 560, 530, 500, 490, 480, 530] }
]
// 多折线配色兜底：接口未传 color 时按序取用
const SHIPPER_TOP3_COLORS = shipperTop3.map(item => item.color)
const shipperColumns = ['托运方', '区域类型', '运输趟次', '货物总重量(吨)', '吨位利用率']
const SHIPPER_ROWS = [
    { name: '宁波天航联运有限公司', region: '市内', trips: 99760, tons: '250.6万', rate: 92 },
    { name: '宁波海港货运有限公司', region: '市外', trips: 89320, tons: '226.6万', rate: 89.9 },
    { name: '宁波海港运输有限公司', region: '市内', trips: 78880, tons: '202.6万', rate: 87.8 },
    { name: '宁波甬舟货运有限公司', region: '市外', trips: 68440, tons: '178.6万', rate: 85.7 },
    { name: '宁波安能物流有限公司', region: '市内', trips: 58200, tons: '152.4万', rate: 84.2 },
    { name: '宁波建俱供应链有限公司', region: '市外', trips: 47600, tons: '128.2万', rate: 82.6 },
    { name: '宁波陆港供应链有限公司', region: '市内', trips: 39800, tons: '106.8万', rate: 80.4 },
    { name: '宁波众联联运有限公司', region: '市外', trips: 31200, tons: '84.6万', rate: 78.1 }
]
const SHIPPER_MONTH_ROWS = [
    { name: '宁波天航联运有限公司', region: '市内', trips: 8310, tons: '20.9万', rate: 92 },
    { name: '宁波海港货运有限公司', region: '市外', trips: 7440, tons: '18.9万', rate: 89.9 },
    { name: '宁波海港运输有限公司', region: '市内', trips: 6570, tons: '16.9万', rate: 87.8 },
    { name: '宁波甬舟货运有限公司', region: '市外', trips: 5700, tons: '14.9万', rate: 85.7 },
    { name: '宁波安能物流有限公司', region: '市内', trips: 4850, tons: '12.7万', rate: 84.2 },
    { name: '宁波建俱供应链有限公司', region: '市外', trips: 3970, tons: '10.7万', rate: 82.6 },
    { name: '宁波陆港供应链有限公司', region: '市内', trips: 3320, tons: '8.9万', rate: 80.4 },
    { name: '宁波众联联运有限公司', region: '市外', trips: 2600, tons: '7.1万', rate: 78.1 }
]

// ── 页签三：运单分析 mock（待接口确认后替换）───────────────
const waybillTrend = [10, 11, 11, 12, 12, 13, 12, 12, 11, 12, 12, 13]
const processNames = ['派车单', '装货单', '卸货单', '回单']
const WAYBILL_STATUS_GROUPS = [
    { name: '正常完成', value: 9120, percent: '91.2', color: '#2D7CFF' },
    { name: '在途执行', value: 680, percent: '6.8', color: '#1666B8' },
    { name: '异常运单', value: 80, percent: '0.8', color: '#22C4A3' },
    { name: '作废运单', value: 120, percent: '1.2', color: '#8A5CF6' }
]
// 运单状态环图配色兜底
const WAYBILL_STATUS_COLORS = WAYBILL_STATUS_GROUPS.map(item => item.color)
const enterpriseTrend = [
    { name: '运输趟次', color: '#3D8BFF', values: [860, 920, 940, 980, 1010, 960, 940, 900, 830, 780, 820, 860, 810, 800] },
    { name: '货运量(吨)', color: '#1666B8', values: [720, 760, 800, 820, 810, 780, 700, 720, 680, 660, 700, 680, 660, 660] }
]
// 企业运输趋势多折线配色兜底
const ENTERPRISE_TREND_COLORS = enterpriseTrend.map(item => item.color)
const waybillColumns = ['运单号', '托运方', '承运企业', '车牌号码', '货物名称', '货物总重量(吨)', '运单状态', '创建时间']
const WAYBILL_ROWS = [
    { no: 'YD202610100000', shipper: '宁波天航供应链有限公司', carrier: '宁波瓯港运输有限公司', plate: '浙BG3425', cargo: '易燃液体', tons: 18.6, status: '正常完成', time: '2026-10-01 08:30' },
    { no: 'YD202610100137', shipper: '宁波瓯港供应链有限公司', carrier: '宁波瓯港运输有限公司', plate: '浙BF8051', cargo: '易燃气体', tons: 21.0, status: '正常完成', time: '2026-10-02 09:30' },
    { no: 'YD202610100274', shipper: '宁波宏运物流有限公司', carrier: '宁波瓯港运输有限公司', plate: '浙BU11LR', cargo: '腐蚀性物质', tons: 23.4, status: '在途执行', time: '2026-10-03 10:30' },
    { no: 'YD202610100411', shipper: '宁波甬舟货运有限公司', carrier: '宁波天航货运有限公司', plate: '浙BM74RZ', cargo: '毒性物质', tons: 25.8, status: '异常运单', time: '2026-10-04 11:30' },
    { no: 'YD202610100528', shipper: '宁波天航供应链有限公司', carrier: '宁波宏运物流有限公司', plate: '浙BC32K8', cargo: '易燃液体', tons: 19.2, status: '正常完成', time: '2026-10-05 08:10' },
    { no: 'YD202610100663', shipper: '宁波安能物流有限公司', carrier: '宁波众联货运有限公司', plate: '浙BE56Y2', cargo: '氧化性物质', tons: 16.4, status: '在途执行', time: '2026-10-06 13:20' },
    { no: 'YD202610100745', shipper: '宁波建俱供应链有限公司', carrier: '宁波辰邦货运有限公司', plate: '浙BA18T6', cargo: '毒性物质', tons: 22.8, status: '正常完成', time: '2026-10-07 09:00' },
    { no: 'YD202610100819', shipper: '宁波陆港供应链有限公司', carrier: '宁波海港联运有限公司', plate: '浙BD91P4', cargo: '易燃气体', tons: 20.5, status: '正常完成', time: '2026-10-08 14:40' },
    { no: 'YD202610100902', shipper: '宁波宏运物流有限公司', carrier: '宁波宏运货运有限公司', plate: '浙BF27M3', cargo: '腐蚀性物质', tons: 24.1, status: '异常运单', time: '2026-10-09 10:50' },
    { no: 'YD202610101026', shipper: '宁波安能物流有限公司', carrier: '宁波安达燃料运销有限公司', plate: '浙BG63W9', cargo: '易燃液体', tons: 17.9, status: '正常完成', time: '2026-10-10 11:10' },
    { no: 'YD202610101143', shipper: '宁波众联货运有限公司', carrier: '宁波顺源货运有限公司', plate: '浙BH40R7', cargo: '毒性物质', tons: 26.3, status: '在途执行', time: '2026-10-11 15:00' },
    { no: 'YD202610101268', shipper: '宁波甬舟货运有限公司', carrier: '宁波金曜供应链有限公司', plate: '浙BJ82N5', cargo: '易燃气体', tons: 19.7, status: '正常完成', time: '2026-10-12 08:50' }
]

// ── 页签四：一单四状态 mock（四类单据各一组占比/趋势，待接口确认后替换）──
const formTabs = [
    { key: 'dispatch', label: '派车单' },
    { key: 'load', label: '装货单' },
    { key: 'unload', label: '卸货单' },
    { key: 'receipt', label: '回单' }
]
// 一单四状态各子单据的状态档位（与接口 filters options 一致；装货/卸货为三档）
const FORM_STATUS = {
    dispatch: ['已接收', '待确认', '已驳回', '已作废'],
    load: ['已装货', '未装货', '装货异常'],
    unload: ['已卸货', '未卸货', '卸货异常'],
    receipt: ['已回单', '待回单', '回单异常', '已作废']
}
const FORM_PIE = {
    dispatch: ['86.4', '8.2', '3.1', '2.3'],
    load: ['84.2', '9.6', '2.8'],
    unload: ['88.1', '6.4', '2.5'],
    receipt: ['90.3', '5.2', '1.9', '2.6']
}
const PIE_COLORS = ['#2D7CFF', '#1666B8', '#22C4A3', '#8A5CF6']
const FORM_TREND = {
    dispatch: [860, 920, 980, 1050, 990, 980, 930, 870, 820, 710, 760, 780, 760, 750],
    load: [780, 840, 900, 960, 920, 900, 860, 820, 780, 680, 720, 740, 730, 720],
    unload: [820, 880, 930, 990, 950, 930, 890, 840, 800, 700, 740, 760, 750, 740],
    receipt: [760, 820, 870, 930, 890, 870, 830, 790, 750, 660, 700, 720, 710, 700]
}
// 四类单据状态占比 mock 组：按单据类型预构建（接口成功时按 activeForm 覆盖）
const FORM_PIE_GROUPS = Object.keys(FORM_STATUS).reduce((map, key) => {
    const statuses = FORM_STATUS[key] || []
    const percents = FORM_PIE[key] || []
    map[key] = statuses.map((name, index) => ({
        name,
        value: Number(percents[index]) || 0,
        rawValue: Number(percents[index]) || 0,
        percent: percents[index],
        color: PIE_COLORS[index % PIE_COLORS.length]
    }))
    return map
}, {})
const formColumns = ['作业单号', '运输企业', '车牌号', '作业时间', '状态', '货物品类', '运量(t)', '起讫点', '驾驶员']
const FORM_ROWS = [
    { no: 'D20305', company: '宁波中远货运有限公司', plate: '浙BHX8EZ', time: '07-30 08:00', statusIndex: 0, cargo: '氧化性物质', tons: 18, route: '镇海→北仑', driver: '王建国' },
    { no: 'D20305', company: '宁波海港运输有限公司', plate: '浙BJBVPY', time: '07-28 09:30', statusIndex: 1, cargo: '易燃气体', tons: 25, route: '北仑→大榭', driver: '李涛涛' },
    { no: 'D20305', company: '宁波中远货运有限公司', plate: '浙BVRA03', time: '07-26 10:00', statusIndex: 2, cargo: '毒性物质', tons: 32, route: '镇海→鄞州', driver: '张宏伟' },
    { no: 'D20305', company: '宁波宏运供应链有限公司', plate: '浙BH34W5', time: '07-24 11:30', statusIndex: 0, cargo: '易燃气体', tons: 39, route: '大榭→余姚', driver: '刘志明' },
    { no: 'D20305', company: '宁波安能物流有限公司', plate: '浙BK56D8', time: '07-22 13:10', statusIndex: 0, cargo: '易燃液体', tons: 21, route: '北仑→慈溪', driver: '陈国平' },
    { no: 'D20305', company: '宁波众联货运有限公司', plate: '浙BM29F6', time: '07-21 14:40', statusIndex: 1, cargo: '腐蚀性物质', tons: 28, route: '镇海→江北', driver: '赵永强' },
    { no: 'D20305', company: '宁波辰邦货运有限公司', plate: '浙BP63G2', time: '07-20 09:20', statusIndex: 2, cargo: '毒性物质', tons: 30, route: '鄞州→宁海', driver: '孙立军' },
    { no: 'D20305', company: '宁波海港联运有限公司', plate: '浙BR74H9', time: '07-19 10:50', statusIndex: 0, cargo: '易燃液体', tons: 23, route: '北仑→奉化', driver: '周伟东' },
    { no: 'D20305', company: '宁波甬舟物流有限公司', plate: '浙BS15K4', time: '07-25 15:30', statusIndex: 0, cargo: '氧化性物质', tons: 26, route: '镇海→象山', driver: '吴建华' },
    { no: 'D20305', company: '宁波宏运货运有限公司', plate: '浙BT38L7', time: '07-23 16:00', statusIndex: 1, cargo: '易燃气体', tons: 34, route: '大榭→海曙', driver: '郑树森' },
    { no: 'D20305', company: '宁波金曜供应链有限公司', plate: '浙BV82M6', time: '07-27 08:40', statusIndex: 2, cargo: '腐蚀性物质', tons: 27, route: '北仑→宁海', driver: '冯建军' },
    { no: 'D20305', company: '宁波顺源货运有限公司', plate: '浙BW46N8', time: '07-18 11:00', statusIndex: 0, cargo: '易燃液体', tons: 20, route: '镇海→余姚', driver: '许志远' }
]
const FORM_PREFIX = { dispatch: 'D20305', load: 'Z20305', unload: 'X20305', receipt: 'H20305' }
const FORM_PERIOD_OPTIONS = ['全部时段', '上午', '下午']

// 运行状态点击弹窗：货运分析 / 托运方统计 / 运单分析 / 一单四状态 四个页签；
// 折线复用 CruiseTaxiAreaChart、多折线用 DangerMultiAreaChart、环节柱用
// EnterpriseCylinderBar、占比环用 Pie3DChart，趟次排行与表格样式同前几个弹窗；
// mock 数据作为兜底，按页签懒加载详情（s1-s8），charts 按 kind+title 匹配覆盖
export default {
    name: 'FreightDangerOperationDialog',
    components: { ScreenDialog, Pie3DChart, EnterpriseCylinderBar, CruiseTaxiAreaChart, DangerMultiAreaChart, DangerCargoProfileDialog },
    mixins: [BarGrowInMixin],
    props: {
        visible: { type: Boolean, default: false }
    },
    data() {
        return {
            loadedSections: {},
            // 货运量统计口径子弹窗（点击货运明细行打开）
            cargoProfileVisible: false,
            cargoProfileRow: null,
            cargoProfilePeriod: '按月',
            cargoProfileSourceTitle: '',
            tabs: [
                { key: 'freight', label: '货运分析' },
                { key: 'shipper', label: '托运方统计' },
                { key: 'waybill', label: '运单分析' },
                { key: 'forms', label: '一单四状态' }
            ],
            activeTab: 'freight',
            formTabs,
            activeForm: 'dispatch',
            monthLabels,
            dateLabels,
            // 卡片标题全部取接口（失败留空；一单四状态 s6/s7 接口无对应图表回落到页签文案）
            freightTrendTitle: '',
            cargoRankTitle: '',
            cargoYearTitle: '',
            cargoMonthTitle: '',
            shipperTrendTitle: '',
            shipperRankTitle: '',
            shipperTop3Title: '',
            shipperYearTitle: '',
            shipperMonthTitle: '',
            waybillTrendTitle: '',
            processTitle: '',
            waybillStatusTitle: '',
            entTrendTitle: '',
            waybillDetailTitle: '',
            formTrendTitles: {},
            formPieTitles: {},
            freightStatusTrend,
            cargoRanks,
            cargoColumns,
            cargoYearRows: CARGO_YEAR_ROWS,
            cargoMonthRows: CARGO_MONTH_ROWS,
            cargoYearKeyword: '',
            cargoYearName: '全部货物',
            cargoYearCategory: '全部类别',
            cargoYearItem: '全部项别',
            cargoMonthKeyword: '',
            cargoMonthName: '全部货物',
            cargoMonthCategory: '全部类别',
            cargoMonthItem: '全部项别',
            // 筛选下拉 options 动态取接口（tables[].filters），初值与接口档位一致
            cargoNameOptions: ['全部货物', '汽柴油', '甲醇', '原油制品', '液化气', '液氨', '液碱', '盐酸', '双氧水'],
            cargoCategoryOptions: ['全部类别', '第3类 易燃液体', '第2类 气体', '第8类 腐蚀性物质', '第5类 氧化性物质'],
            cargoItemOptions: ['全部项别', '3.1项', '3.2项', '2.1项', '2.3项', '8.2项', '8.1项', '5.1项'],
            shipperTrend,
            shipperRanks,
            shipperTop3,
            shipperColumns,
            shipperRows: SHIPPER_ROWS,
            shipperMonthRows: SHIPPER_MONTH_ROWS,
            shipperKeyword: '',
            shipperRegion: '全部区域',
            shipperMonthKeyword: '',
            shipperMonthRegion: '全部区域',
            shipperRegionOptions: ['全部区域', '市内', '市外'],
            waybillTrend,
            processNames,
            processSeries: [{ name: '运单数', data: [12, 12, 12, 11], color: '#2D87FF' }],
            enterpriseTrend,
            // 运单状态占比环图（接口成功时覆盖）
            waybillStatusGroups: WAYBILL_STATUS_GROUPS,
            waybillColumns,
            waybillRows: WAYBILL_ROWS,
            waybillKeyword: '',
            waybillStatus: '全部状态',
            waybillStatusOptions: ['全部状态', '正常完成', '在途执行', '异常运单', '作废运单'],
            waybillPlate: '全部车牌',
            formColumns,
            formRows: FORM_ROWS,
            // 一单四状态：各子单据的趋势 / 占比数据（接口成功时按 activeForm 覆盖）
            formTrendMap: { ...FORM_TREND },
            formPieMap: FORM_PIE_GROUPS,
            formKeyword: '',
            formStatus: '全部状态',
            formPeriod: '全部时段',
            formPeriodOptions: FORM_PERIOD_OPTIONS
        }
    },
    computed: {
        // 一单四状态卡片标题：s5/s8 取接口 title，s6/s7 接口无对应图表回落到页签文案
        formTrendTitle() {
            return this.formTrendTitles[this.activeForm] || `${this.activeFormLabel}状态变更趋势分析`
        },
        formPieTitle() {
            return this.formPieTitles[this.activeForm] || `${this.activeFormLabel}状态占比(本月)`
        },
        cargoRankWithWidth() {
            const max = Math.max(...this.cargoRanks.map(item => item.value))
            return this.cargoRanks.map(item => ({ ...item, barWidth: Math.round((item.value / max) * 100) }))
        },
        cargoGrid() {
            return { gridTemplateColumns: '1.2fr 1.8fr 1fr 1.2fr 1.4fr' }
        },
        filteredCargoYear() {
            return this.filterCargoRows(this.cargoYearRows, {
                keyword: this.cargoYearKeyword,
                name: this.cargoYearName,
                category: this.cargoYearCategory,
                item: this.cargoYearItem
            })
        },
        filteredCargoMonth() {
            return this.filterCargoRows(this.cargoMonthRows, {
                keyword: this.cargoMonthKeyword,
                name: this.cargoMonthName,
                category: this.cargoMonthCategory,
                item: this.cargoMonthItem
            })
        },
        shipperRankWithWidth() {
            const max = Math.max(...this.shipperRanks.map(item => item.value))
            return this.shipperRanks.map(item => ({ ...item, barWidth: Math.round((item.value / max) * 100) }))
        },
        shipperGrid() {
            return { gridTemplateColumns: '2fr 1fr 1.1fr 1.2fr 1fr' }
        },
        filteredShipperDetail() {
            return this.filterShipperRows(this.shipperRows, this.shipperKeyword, this.shipperRegion)
        },
        filteredShipperMonth() {
            return this.filterShipperRows(this.shipperMonthRows, this.shipperMonthKeyword, this.shipperMonthRegion)
        },
        waybillStatusPie() {
            return this.waybillStatusGroups.map(item => ({
                name: item.name,
                value: item.value,
                rawValue: item.value,
                percent: item.percent,
                color: item.color
            }))
        },
        waybillGrid() {
            return { gridTemplateColumns: '1.4fr 1.7fr 1.7fr 1fr 1fr 1.2fr 0.9fr 1.3fr' }
        },
        waybillPlateOptions() {
            return ['全部车牌'].concat(Array.from(new Set(this.waybillRows.map(row => row.plate))))
        },
        filteredWaybillDetail() {
            return this.waybillRows.filter(row => {
                if (this.waybillKeyword && !row.no.includes(this.waybillKeyword)) return false
                if (this.waybillStatus !== '全部状态' && row.status !== this.waybillStatus) return false
                return this.waybillPlate === '全部车牌' || row.plate === this.waybillPlate
            })
        },
        activeFormLabel() {
            const form = this.formTabs.find(item => item.key === this.activeForm)
            return form ? form.label : ''
        },
        formStatusOptions() {
            return ['全部状态'].concat(FORM_STATUS[this.activeForm] || [])
        },
        formTrend() {
            return this.formTrendMap[this.activeForm] || []
        },
        // 四类单据的状态占比（状态名按单据类型替换，百分比各不相同）
        formPie() {
            return this.formPieMap[this.activeForm] || []
        },
        formGrid() {
            return { gridTemplateColumns: '1.2fr 1.7fr 1fr 1.1fr 0.9fr 1.1fr 0.8fr 1.1fr 0.9fr' }
        },
        filteredFormDetail() {
            const prefix = FORM_PREFIX[this.activeForm]
            const statuses = FORM_STATUS[this.activeForm] || []
            return this.formRows
                .map((row, index) => ({
                    ...row,
                    no: `${prefix}${String(index + 1).padStart(3, '0')}`,
                    status: statuses[row.statusIndex] || row.status
                }))
                .filter(row => {
                    if (this.formKeyword && !row.no.includes(this.formKeyword)) return false
                    if (this.formStatus !== '全部状态' && row.status !== this.formStatus) return false
                    if (this.formPeriod === '上午') return Number(row.time.slice(-5).split(':')[0]) < 12
                    if (this.formPeriod === '下午') return Number(row.time.slice(-5).split(':')[0]) >= 12
                    return true
                })
        }
    },
    watch: {
        // 首次打开拉取默认页签（货运分析 s1）；切换页签时未加载过的 section 再拉
        visible(value) {
            if (value) this.ensureSection(TAB_SECTIONS[this.activeTab])
        },
        activeTab(tab) {
            this.ensureSection(TAB_SECTIONS[tab])
            // 进入一单四状态页签时，默认展示的子单据一并拉取（s5-s8 仅切到时请求）
            if (tab === 'forms') this.ensureSection(FORM_SECTIONS[this.activeForm])
        },
        activeForm(form) {
            if (this.activeTab === 'forms') this.ensureSection(FORM_SECTIONS[form])
        }
    },
    methods: {
        // 打开货运量统计口径子弹窗（记录点击行、统计周期与来源表标题）
        openCargoProfile(row, period, sourceTitle) {
            this.cargoProfileRow = row || null
            this.cargoProfilePeriod = period || '按月'
            this.cargoProfileSourceTitle = sourceTitle || ''
            this.cargoProfileVisible = true
        },
        // section 懒加载守卫：每个 section 仅请求一次
        ensureSection(section) {
            if (!section || this.loadedSections[section]) return
            this.loadedSections[section] = true
            this.fetchDetail(section)
        },
        // 详情：charts 按 kind+title 匹配当前页签图表；tables 标题与筛选下拉取接口
        // （行数据接口没有，保留本地示例行；s4 main 空、s6/s7 无趋势/占比图保留 mock）
        async fetchDetail(section) {
            try {
                const data = pickData(await getDangerOperationsDetail({ section }))
                if (!data) return
                this.applyCharts(data.charts || [], section)
                this.applyTables(data.tables || [], section)
            } catch (e) {
                // 接口失败静默：保留 mock 兜底
            }
        },
        // 按 title 关键字与 kind 查找图表；有 grains 的图表按当前页签的时间粒度取配置
        // （grain 配置仅含 x/series，标题/tags 保留顶层图表的值）
        findChart(charts, keyword, kind, grain) {
            const chart = (charts || []).find(item => item &&
                (keyword === undefined || (item.title || '').includes(keyword)) &&
                (!kind || item.kind === kind)) || null
            if (!chart) return null
            if (grain && chart.grains && chart.grains[grain]) {
                return { ...chart.grains[grain], title: chart.title, tags: chart.tags }
            }
            return chart
        },
        // 系列首个 data 数组（非数组返回 null）
        seriesDataOf(chart) {
            const data = chart && chart.series && chart.series[0] && chart.series[0].data
            return Array.isArray(data) ? data : null
        },
        // 按 section 与当前页签匹配后分发，避免异步返回时页签已切换导致数据错位
        applyCharts(charts, section) {
            if (this.activeTab === 'freight' && section === TAB_SECTIONS.freight) this.applyFreightCharts(charts)
            else if (this.activeTab === 'shipper' && section === TAB_SECTIONS.shipper) this.applyShipperCharts(charts)
            else if (this.activeTab === 'waybill' && section === TAB_SECTIONS.waybill) this.applyWaybillCharts(charts)
            else if (this.activeTab === 'forms' &&
                (section === TAB_SECTIONS.forms || section === FORM_SECTIONS[this.activeForm])) {
                this.applyFormCharts(charts)
            }
        },
        // 货运分析：趋势折线（接口 kind=trend）+ 危险品种类趟次排行，标题取接口
        applyFreightCharts(charts) {
            const line = this.findChart(charts, '运行状态', 'trend', '月') || this.findChart(charts, undefined, 'trend', '月')
            const values = this.seriesDataOf(line)
            if (line && Array.isArray(line.x) && line.x.length && values) {
                this.freightTrendTitle = line.title || ''
                this.monthLabels = line.x
                this.freightStatusTrend = values
            }
            const rankChart = this.findChart(charts, '危险品种类')
            const rankData = this.seriesDataOf(rankChart)
            if (rankChart && Array.isArray(rankChart.x) && rankChart.x.length && rankData) {
                this.cargoRankTitle = rankChart.title || ''
                this.cargoRanks = rankChart.x.map((name, index) => ({
                    name,
                    value: rankData[index] == null ? 0 : rankData[index]
                }))
            }
        },
        // 托运方统计：趟次趋势折线（接口 kind=trend）+ TOP8 排行 + 月度趋势 TOP3 多折线，标题取接口
        applyShipperCharts(charts) {
            const trend = this.findChart(charts, '趟次趋势', 'trend', '月')
            const trendValues = this.seriesDataOf(trend)
            if (trend && Array.isArray(trend.x) && trend.x.length && trendValues) {
                this.shipperTrendTitle = trend.title || ''
                this.monthLabels = trend.x
                this.shipperTrend = trendValues
            }
            const rankChart = this.findChart(charts, 'TOP8') || this.findChart(charts, '运输趟次 TOP')
            const rankData = this.seriesDataOf(rankChart)
            if (rankChart && Array.isArray(rankChart.x) && rankChart.x.length && rankData) {
                this.shipperRankTitle = rankChart.title || ''
                this.shipperRanks = rankChart.x.map((name, index) => ({
                    name,
                    value: rankData[index] == null ? 0 : rankData[index]
                }))
            }
            const top3 = this.findChart(charts, '月度趋势', 'line', '月')
            if (top3 && Array.isArray(top3.series) && top3.series.length) {
                this.shipperTop3Title = top3.title || ''
                if (Array.isArray(top3.x) && top3.x.length) this.monthLabels = top3.x
                this.shipperTop3 = top3.series.map((item, index) => ({
                    name: item.name,
                    color: item.color || SHIPPER_TOP3_COLORS[index % SHIPPER_TOP3_COLORS.length],
                    values: Array.isArray(item.data) ? item.data : []
                }))
            }
        },
        // 运单分析：电子运单趋势 + 全流程环节柱图 + 状态占比环图 + 企业运输趋势（接口 kind=trend）多折线
        applyWaybillCharts(charts) {
            const trend = this.findChart(charts, '运单趋势', 'line', '月') || this.findChart(charts, '电子运单', 'line', '月')
            const trendValues = this.seriesDataOf(trend)
            if (trend && Array.isArray(trend.x) && trend.x.length && trendValues) {
                this.waybillTrendTitle = trend.title || ''
                this.monthLabels = trend.x
                this.waybillTrend = trendValues
            }
            const processChart = this.findChart(charts, '环节统计', 'bar')
            const processData = this.seriesDataOf(processChart)
            if (processChart && Array.isArray(processChart.x) && processChart.x.length && processData) {
                this.processTitle = processChart.title || ''
                this.processNames = processChart.x
                this.processSeries = [{
                    name: processChart.series[0].name || '运单数',
                    data: processData,
                    color: processChart.color || processChart.series[0].color || '#2D87FF'
                }]
            }
            const statusPie = this.findChart(charts, '状态占比', 'pie')
            const statusData = statusPie && Array.isArray(statusPie.data) ? statusPie.data : null
            if (statusData && statusData.length) {
                this.waybillStatusTitle = statusPie.title || ''
                const total = statusData.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
                this.waybillStatusGroups = statusData.map((item, index) => ({
                    name: item.name,
                    value: Number(item.value) || 0,
                    rawValue: Number(item.value) || 0,
                    percent: toPercent(item.value, total),
                    color: item.color || WAYBILL_STATUS_COLORS[index % WAYBILL_STATUS_COLORS.length]
                }))
            }
            const entChart = this.findChart(charts, '企业运输趋势', 'trend', '日')
            if (entChart && Array.isArray(entChart.series) && entChart.series.length) {
                this.entTrendTitle = entChart.title || ''
                if (Array.isArray(entChart.x) && entChart.x.length) this.dateLabels = entChart.x
                this.enterpriseTrend = entChart.series.map((item, index) => ({
                    name: item.name,
                    color: item.color || ENTERPRISE_TREND_COLORS[index % ENTERPRISE_TREND_COLORS.length],
                    values: Array.isArray(item.data) ? item.data : []
                }))
            }
        },
        // 一单四状态：当前子单据的状态变更趋势折线（接口 kind=trend）+ 状态占比环图，标题取接口
        applyFormCharts(charts) {
            const trend = this.findChart(charts, '状态变更趋势', 'trend', '日')
            const values = this.seriesDataOf(trend)
            if (trend && Array.isArray(trend.x) && trend.x.length && values) {
                this.formTrendTitles = { ...this.formTrendTitles, [this.activeForm]: trend.title || '' }
                this.dateLabels = trend.x
                this.formTrendMap = { ...this.formTrendMap, [this.activeForm]: values }
            }
            const pieChart = this.findChart(charts, '状态占比', 'pie')
            const pieData = pieChart && Array.isArray(pieChart.data) ? pieChart.data : null
            if (pieData && pieData.length) {
                this.formPieTitles = { ...this.formPieTitles, [this.activeForm]: pieChart.title || '' }
                const total = pieData.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
                this.formPieMap = {
                    ...this.formPieMap,
                    [this.activeForm]: pieData.map((item, index) => ({
                        name: item.name,
                        value: Number(item.value) || 0,
                        rawValue: Number(item.value) || 0,
                        percent: toPercent(item.value, total),
                        color: item.color || PIE_COLORS[index % PIE_COLORS.length]
                    }))
                }
            }
        },
        // 表格标题与筛选下拉取接口（tables 仅定义列与筛选，行数据保留本地示例）
        applyTables(tables, section) {
            const list = tables || []
            if (section === TAB_SECTIONS.freight) {
                const yearTable = list.find(item => item && (item.title || '').includes('按年'))
                if (yearTable && yearTable.title) this.cargoYearTitle = yearTable.title
                const monthTable = list.find(item => item && (item.title || '').includes('按月'))
                if (monthTable && monthTable.title) this.cargoMonthTitle = monthTable.title
                // 按年/按月两张表共用同一组筛选项（货物名称/类别/项别）
                this.applyFilterOptions(list, '货物名称', 'cargoNameOptions', ['cargoYearName', 'cargoMonthName'])
                this.applyFilterOptions(list, '类别', 'cargoCategoryOptions', ['cargoYearCategory', 'cargoMonthCategory'])
                this.applyFilterOptions(list, '项别', 'cargoItemOptions', ['cargoYearItem', 'cargoMonthItem'])
            } else if (section === TAB_SECTIONS.shipper) {
                const yearTable = list.find(item => item && (item.title || '').includes('按年'))
                if (yearTable && yearTable.title) this.shipperYearTitle = yearTable.title
                const monthTable = list.find(item => item && (item.title || '').includes('按月'))
                if (monthTable && monthTable.title) this.shipperMonthTitle = monthTable.title
                this.applyFilterOptions(list, '区域类型', 'shipperRegionOptions', ['shipperRegion', 'shipperMonthRegion'])
            } else if (section === TAB_SECTIONS.waybill) {
                const detailTable = list.find(item => item && (item.title || '').includes('明细'))
                if (detailTable && detailTable.title) this.waybillDetailTitle = detailTable.title
                this.applyFilterOptions(list, '运单状态', 'waybillStatusOptions', ['waybillStatus'])
            }
        },
        // 表格筛选下拉：options 动态取接口，当前值不在选项中时回落到第一项
        applyFilterOptions(tables, label, optionKey, modelKeys) {
            let filter = null
            tables.some(table => {
                filter = ((table && table.filters) || []).find(item => item && (item.label || '') === label) || null
                return Boolean(filter && Array.isArray(filter.options) && filter.options.length)
            })
            if (filter && Array.isArray(filter.options) && filter.options.length) {
                this[optionKey] = filter.options
                modelKeys.forEach(modelKey => {
                    if (!filter.options.includes(this[modelKey])) this[modelKey] = filter.options[0]
                })
            }
        },
        filterShipperRows(rows, keyword, region) {
            return rows.filter(row => {
                if (keyword && !row.name.includes(keyword)) return false
                return region === '全部区域' || row.region === region
            })
        },
        filterCargoRows(rows, { keyword, name, category, item }) {
            return rows.filter(row => {
                if (keyword && !row.name.includes(keyword)) return false
                if (name !== '全部货物' && row.name !== name) return false
                if (category !== '全部类别' && row.category !== category) return false
                return item === '全部项别' || row.item === item
            })
        },
        // 状态标签配色：完成/已接收绿、待处理/在途蓝、驳回/异常红、作废灰
        statusTone(status) {
            if (/^(正常完成|已接收|已装货|已卸货|已回单)$/.test(status)) return 'is-ok'
            if (/^(待确认|未装货|未卸货|待回单|在途执行)$/.test(status)) return 'is-info'
            if (/^(已驳回|异常运单|装货异常|卸货异常|回单异常)$/.test(status)) return 'is-err'
            return 'is-off'
        },
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './dangerOperationDialog.scss';
</style>
