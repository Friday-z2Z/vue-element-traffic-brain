<template>
    <ScreenDialog :visible="visible" title="流量流向" :width="1180" @update:visible="$emit('update:visible', $event)">
        <div class="danger-flow-dialog">
            <!-- 三个页签：总览 / 市内 / 市外 -->
            <div class="danger-flow-dialog__tabs">
                <button
                    v-for="tab in tabs"
                    :key="tab.key"
                    :class="['danger-flow-dialog__tab', { 'is-active': activeTab === tab.key }]"
                    type="button"
                    @click="activeTab = tab.key"
                >{{ tab.label }}</button>
            </div>

            <!-- ── 页签一：总览 ──────────────────────────────── -->
            <template v-if="activeTab === 'overview'">
                <section class="danger-flow-dialog__card danger-flow-dialog__card--full">
                    <div class="danger-flow-dialog__card-head">
                        <div class="danger-flow-dialog__card-title">{{ overviewStatsTitle }}</div>
                        <i class="el-icon-info danger-flow-dialog__info" />
                    </div>
                    <div class="danger-flow-dialog__stats danger-flow-dialog__stats--5">
                        <div v-for="item in overviewStats" :key="item.label" class="danger-flow-dialog__stat">
                            <span class="danger-flow-dialog__stat-label">{{ item.label }}</span>
                            <div class="danger-flow-dialog__stat-value">{{ item.value }}<em>{{ item.unit }}</em></div>
                        </div>
                    </div>
                </section>
                <section class="danger-flow-dialog__card">
                    <div class="danger-flow-dialog__card-head">
                        <div class="danger-flow-dialog__card-title">{{ overviewDirTitle }}</div>
                        <i class="el-icon-info danger-flow-dialog__info" />
                    </div>
                    <ul class="danger-flow-dialog__rank danger-flow-dialog__rank--6">
                        <li
                            v-for="(item, index) in overviewDirectionsWithWidth"
                            :key="item.name"
                            class="danger-flow-dialog__rank-row"
                        >
                            <span class="danger-flow-dialog__rank-name">{{ item.name }}</span>
                            <span class="danger-flow-dialog__rank-track">
                                <i :style="barGrowStyle(item.barWidth, index)" />
                            </span>
                            <strong class="danger-flow-dialog__rank-value">{{ item.cars }}</strong>
                        </li>
                    </ul>
                </section>
                <section class="danger-flow-dialog__card">
                    <div class="danger-flow-dialog__card-head">
                        <div class="danger-flow-dialog__card-title">{{ overviewCargoTitle }}</div>
                        <i class="el-icon-info danger-flow-dialog__info" />
                    </div>
                    <ul class="danger-flow-dialog__rank danger-flow-dialog__rank--10">
                        <li
                            v-for="(item, index) in overviewCargoWithWidth"
                            :key="item.name"
                            class="danger-flow-dialog__rank-row"
                        >
                            <span class="danger-flow-dialog__rank-name">{{ item.name }}</span>
                            <span class="danger-flow-dialog__rank-track">
                                <i :style="barGrowStyle(item.barWidth, index)" />
                            </span>
                            <strong class="danger-flow-dialog__rank-value">{{ item.value }}</strong>
                        </li>
                    </ul>
                </section>
            </template>

            <!-- ── 页签二 / 三：市内 / 市外 ──────────────────── -->
            <template v-else>
                <section class="danger-flow-dialog__card danger-flow-dialog__card--full">
                    <div class="danger-flow-dialog__card-head">
                        <div class="danger-flow-dialog__card-title">{{ scopeStatsTitle }}</div>
                        <i class="el-icon-info danger-flow-dialog__info" />
                    </div>
                    <div class="danger-flow-dialog__stats">
                        <div v-for="item in scopeStats" :key="item.label" class="danger-flow-dialog__stat">
                            <span class="danger-flow-dialog__stat-label">{{ item.label }}</span>
                            <div class="danger-flow-dialog__stat-value">{{ item.value }}<em>{{ item.unit }}</em></div>
                        </div>
                    </div>
                </section>

                <section class="danger-flow-dialog__card">
                    <div class="danger-flow-dialog__card-head">
                        <div class="danger-flow-dialog__card-title">{{ scopeDirTitle }}</div>
                        <i class="el-icon-info danger-flow-dialog__info" />
                    </div>
                    <ul class="danger-flow-dialog__rank danger-flow-dialog__rank--6">
                        <li
                            v-for="(item, index) in scopeDirectionsWithWidth"
                            :key="item.name"
                            class="danger-flow-dialog__rank-row"
                        >
                            <span class="danger-flow-dialog__rank-name">{{ item.name }}</span>
                            <span class="danger-flow-dialog__rank-track">
                                <i :style="barGrowStyle(item.barWidth, index)" />
                            </span>
                            <strong class="danger-flow-dialog__rank-value">{{ item.cars }}</strong>
                        </li>
                    </ul>
                </section>

                <section class="danger-flow-dialog__card">
                    <div class="danger-flow-dialog__card-head">
                        <div class="danger-flow-dialog__card-title">{{ scopeCarPieTitle }}</div>
                        <i class="el-icon-info danger-flow-dialog__info" />
                    </div>
                    <div class="danger-flow-dialog__pie">
                        <div class="danger-flow-dialog__pie-wrap">
                            <Pie3DChart :data="carPie" :distance="120" unit="" />
                            <div class="danger-flow-dialog__pie-center">
                                <strong>{{ carTotal }}</strong>
                                <span>合计</span>
                            </div>
                        </div>
                        <ul class="danger-flow-dialog__pie-legend">
                            <li v-for="item in carPie" :key="item.name">
                                <i class="danger-flow-dialog__dot" :style="{ backgroundColor: item.color }" />
                                <span class="danger-flow-dialog__legend-name">{{ item.name }}</span>
                                <em>{{ item.cars }}</em>
                                <span class="danger-flow-dialog__legend-percent">{{ item.carsPercent }}</span>
                            </li>
                        </ul>
                    </div>
                </section>

                <section class="danger-flow-dialog__card">
                    <div class="danger-flow-dialog__card-head">
                        <div class="danger-flow-dialog__card-title">{{ scopeTonPieTitle }}</div>
                        <i class="el-icon-info danger-flow-dialog__info" />
                    </div>
                    <div class="danger-flow-dialog__pie">
                        <div class="danger-flow-dialog__pie-wrap">
                            <Pie3DChart :data="tonPie" :distance="120" unit="" />
                            <div class="danger-flow-dialog__pie-center">
                                <strong>{{ tonTotal }}</strong>
                                <span>合计</span>
                            </div>
                        </div>
                        <ul class="danger-flow-dialog__pie-legend">
                            <li v-for="item in tonPie" :key="item.name">
                                <i class="danger-flow-dialog__dot" :style="{ backgroundColor: item.color }" />
                                <span class="danger-flow-dialog__legend-name">{{ item.name }}</span>
                                <em>{{ item.tonsText }}</em>
                                <span class="danger-flow-dialog__legend-percent">{{ item.tonsPercent }}</span>
                            </li>
                        </ul>
                    </div>
                </section>

                <section class="danger-flow-dialog__card">
                    <div class="danger-flow-dialog__card-head">
                        <div class="danger-flow-dialog__card-title">{{ scopeWaybillTitle }}</div>
                        <i class="el-icon-info danger-flow-dialog__info" />
                    </div>
                    <ul class="danger-flow-dialog__rank danger-flow-dialog__rank--10">
                        <li
                            v-for="(item, index) in scopeCargoWaybillWithWidth"
                            :key="item.name"
                            class="danger-flow-dialog__rank-row"
                        >
                            <span class="danger-flow-dialog__rank-name">{{ item.name }}</span>
                            <span class="danger-flow-dialog__rank-track">
                                <i :style="barGrowStyle(item.barWidth, index)" />
                            </span>
                            <strong class="danger-flow-dialog__rank-value">{{ item.waybill }}</strong>
                        </li>
                    </ul>
                </section>

                <section class="danger-flow-dialog__card danger-flow-dialog__card--full">
                    <div class="danger-flow-dialog__card-head">
                        <div class="danger-flow-dialog__card-title">{{ scopeTonsTitle }}</div>
                        <i class="el-icon-info danger-flow-dialog__info" />
                    </div>
                    <ul class="danger-flow-dialog__rank danger-flow-dialog__rank--10">
                        <li
                            v-for="(item, index) in scopeCargoTonsWithWidth"
                            :key="item.name"
                            class="danger-flow-dialog__rank-row"
                        >
                            <span class="danger-flow-dialog__rank-name">{{ item.name }}</span>
                            <span class="danger-flow-dialog__rank-track">
                                <i :style="barGrowStyle(item.barWidth, index)" />
                            </span>
                            <strong class="danger-flow-dialog__rank-value">{{ item.tons }}</strong>
                        </li>
                    </ul>
                </section>

                <section class="danger-flow-dialog__card danger-flow-dialog__card--full">
                    <div class="danger-flow-dialog__card-head">
                        <div class="danger-flow-dialog__card-title">{{ directionTableTitle }}</div>
                        <i class="el-icon-info danger-flow-dialog__info" />
                        <span class="danger-flow-dialog__count">共 {{ filteredDirections.length }} 条</span>
                        <button class="danger-flow-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-flow-dialog__filters">
                        <span>方向</span>
                        <el-input v-model.trim="directionKeyword" size="mini" clearable placeholder="请输入关键词" />
                    </div>
                    <div class="danger-flow-dialog__table">
                        <div class="danger-flow-dialog__row danger-flow-dialog__row--head danger-flow-dialog__row--right" :style="directionGrid">
                            <span v-for="column in directionColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredDirections"
                            :key="row.name"
                            class="danger-flow-dialog__row danger-flow-dialog__row--right danger-flow-dialog__row--link"
                            :style="directionGrid"
                            @click="openDirectionProfile(row, directionTableTitle)"
                        >
                            <span>{{ row.name }}</span>
                            <span>{{ row.cars }}</span>
                            <span>{{ row.carsPercent }}%</span>
                            <span>{{ formatNumber(row.tons) }}</span>
                            <span>{{ row.tonsPercent }}%</span>
                        </div>
                        <div v-if="!filteredDirections.length" class="danger-flow-dialog__empty">暂无匹配的方向</div>
                    </div>
                </section>

                <section class="danger-flow-dialog__card danger-flow-dialog__card--full">
                    <div class="danger-flow-dialog__card-head">
                        <div class="danger-flow-dialog__card-title">{{ scopeCargoTableTitle }}</div>
                        <i class="el-icon-info danger-flow-dialog__info" />
                        <span class="danger-flow-dialog__count">共 {{ filteredCargoTable.length }} 条</span>
                        <button class="danger-flow-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-flow-dialog__filters">
                        <span>货种</span>
                        <el-input v-model.trim="cargoKeyword" size="mini" clearable placeholder="请输入关键词" />
                    </div>
                    <div class="danger-flow-dialog__table">
                        <div class="danger-flow-dialog__row danger-flow-dialog__row--head danger-flow-dialog__row--right" :style="cargoGrid">
                            <span v-for="column in cargoColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="(row, index) in filteredCargoTable"
                            :key="row.name"
                            class="danger-flow-dialog__row danger-flow-dialog__row--right danger-flow-dialog__row--link"
                            :style="cargoGrid"
                            @click="openRankProfile(row, index, scopeCargoTableTitle)"
                        >
                            <span>{{ row.name }}</span>
                            <span>{{ row.waybillText }}</span>
                            <span>{{ row.tonsText }}</span>
                        </div>
                        <div v-if="!filteredCargoTable.length" class="danger-flow-dialog__empty">暂无匹配的货种</div>
                    </div>
                </section>
            </template>
        </div>

        <!-- 流向概况子弹窗（方向明细表点击行打开） -->
        <DangerDirectionProfileDialog
            :visible.sync="directionProfileVisible"
            :row="directionProfileRow"
            :scope="scopeLabel"
            :source-title="directionProfileSourceTitle"
        />
        <!-- 排名概况子弹窗（运单量前十与运货重前十明细表点击行打开） -->
        <DangerRankProfileDialog
            :visible.sync="rankProfileVisible"
            :row="rankProfileRow"
            :index="rankProfileIndex"
            :kind="rankProfileKind"
            :scope="scopeLabel"
            :source-title="rankProfileSourceTitle"
        />
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import DangerDirectionProfileDialog from './DangerDirectionProfileDialog'
import DangerRankProfileDialog from './DangerRankProfileDialog'
import { pickData } from '../../../utils'
import { getDangerFlowsDetail } from '@/api/screen/freight-danger'

// 环图六段配色（蓝系主 + 青/紫/绿点缀）
const PIE_COLORS = ['#2D7CFF', '#1666B8', '#22C4A3', '#8A5CF6', '#3D8BFF', '#35C27A']

// 页签 → 详情 section 编码：总览 s1、市内 s2、市外 s3
const FLOW_TAB_SECTIONS = { overview: 's1', in: 's2', out: 's3' }

// ── 总览 mock（接口成功时覆盖）─────────────────────────────
const overviewStats = [
    { label: '日均车流量', value: '1.86', unit: '万辆' },
    { label: '日均货运量', value: '1.28', unit: '万吨' },
    { label: '日均运单量', value: '0.92', unit: '万单' },
    { label: '市域内流量占比', value: '58', unit: '%' },
    { label: '市外流量占比', value: '42', unit: '%' }
]
const OVERVIEW_CARGO = [
    { name: '甲醇', value: 3.9 },
    { name: '汽柴油', value: 3.1 },
    { name: '液碱', value: 2.2 },
    { name: '盐酸', value: 1.7 },
    { name: '液化气', value: 1.3 },
    { name: '原油制品', value: 1.1 },
    { name: '液氨', value: 0.96 },
    { name: '双氧水', value: 0.72 },
    { name: '硫磺', value: 0.58 },
    { name: '苯', value: 0.46 }
]

// 市内方向（车流量 / 货运量同结构，接口成功时覆盖）
const DIRECTIONS_IN = [
    { name: '北仑→镇海', cars: 486, carsPercent: '23.6', tons: 4260, tonsPercent: '25.1' },
    { name: '镇海→北仑', cars: 452, carsPercent: '21.9', tons: 3980, tonsPercent: '23.5' },
    { name: '北仑→鄞州', cars: 368, carsPercent: '17.9', tons: 2860, tonsPercent: '16.9' },
    { name: '鄞州→北仑', cars: 342, carsPercent: '16.6', tons: 2640, tonsPercent: '15.6' },
    { name: '慈溪→镇海', cars: 214, carsPercent: '10.4', tons: 1680, tonsPercent: '9.9' },
    { name: '镇海→慈溪', cars: 198, carsPercent: '9.6', tons: 1540, tonsPercent: '9.1' }
]
// 市外方向
const DIRECTIONS_OUT = [
    { name: '杭州方向', cars: 486, carsPercent: '25.9', tons: 2860, tonsPercent: '29.3' },
    { name: '上海方向', cars: 382, carsPercent: '20.4', tons: 2140, tonsPercent: '21.9' },
    { name: '绍兴方向', cars: 318, carsPercent: '17.0', tons: 1680, tonsPercent: '17.2' },
    { name: '台州方向', cars: 264, carsPercent: '14.1', tons: 1240, tonsPercent: '12.7' },
    { name: '金华方向', cars: 226, carsPercent: '12.1', tons: 980, tonsPercent: '10.0' },
    { name: '嘉兴方向', cars: 198, carsPercent: '10.6', tons: 860, tonsPercent: '8.8' }
]

// 市内/市外运单量与货运量前十（waybill 为柱值，waybillText/tonsText 为明细表展示值）
const CARGO_IN = [
    { name: '甲醇', waybill: 3.9, waybillText: '3.86', tons: 86, tonsText: '86.0' },
    { name: '汽柴油', waybill: 3.1, waybillText: '3.12', tons: 62, tonsText: '62.0' },
    { name: '液碱', waybill: 2.2, waybillText: '2.24', tons: 48, tonsText: '48.0' },
    { name: '盐酸', waybill: 1.7, waybillText: '1.68', tons: 32, tonsText: '32.0' },
    { name: '液化气', waybill: 1.3, waybillText: '1.30', tons: 24, tonsText: '24.0' },
    { name: '原油制品', waybill: 1.1, waybillText: '1.10', tons: 22, tonsText: '22.0' },
    { name: '液氨', waybill: 0.96, waybillText: '0.96', tons: 18, tonsText: '18.0' },
    { name: '双氧水', waybill: 0.72, waybillText: '0.72', tons: 12, tonsText: '12.0' },
    { name: '硫磺', waybill: 0.58, waybillText: '0.58', tons: 8, tonsText: '8.0' },
    { name: '苯', waybill: 0.46, waybillText: '0.46', tons: 5, tonsText: '5.0' }
]
const CARGO_OUT = [
    { name: '甲醇', waybill: 2.9, waybillText: '2.86', tons: 62, tonsText: '62.0' },
    { name: '汽柴油', waybill: 2.1, waybillText: '2.12', tons: 48, tonsText: '48.0' },
    { name: '液碱', waybill: 1.7, waybillText: '1.68', tons: 36, tonsText: '36.0' },
    { name: '盐酸', waybill: 1.2, waybillText: '1.22', tons: 28, tonsText: '28.0' },
    { name: '液化气', waybill: 0.96, waybillText: '0.96', tons: 22, tonsText: '22.0' },
    { name: '原油制品', waybill: 0.82, waybillText: '0.82', tons: 18, tonsText: '18.0' },
    { name: '液氨', waybill: 0.68, waybillText: '0.68', tons: 14, tonsText: '14.0' },
    { name: '双氧水', waybill: 0.52, waybillText: '0.52', tons: 10, tonsText: '10.0' },
    { name: '硫磺', waybill: 0.42, waybillText: '0.42', tons: 7, tonsText: '7.0' },
    { name: '苯', waybill: 0.34, waybillText: '0.34', tons: 4, tonsText: '4.0' }
]

// 市内/市外卡片标题初始为空（接口 charts[].title / tables[].title 取到后覆盖）
const EMPTY_SCOPE_TITLES = { stats: '', dir: '', carPie: '', tonPie: '', waybill: '', tons: '', dirTable: '', cargoTable: '' }

// 市内/市外分部数据 mock 源（总览卡 + 两张占比环图，环图随方向数据重建）
const SCOPES = {
    in: {
        label: '市内',
        stats: [
            { label: '日均车流量', value: '2,060', unit: '辆' },
            { label: '车流量占比', value: '58', unit: '%' },
            { label: '日均货运量', value: '1.50', unit: '万吨' },
            { label: '货运量占比', value: '60', unit: '%' }
        ],
        directions: DIRECTIONS_IN,
        cargo: CARGO_IN
    },
    out: {
        label: '市外',
        stats: [
            { label: '日均车流量', value: '1,674', unit: '辆' },
            { label: '车流量占比', value: '42', unit: '%' },
            { label: '日均货运量', value: '0.98', unit: '万吨' },
            { label: '货运量占比', value: '40', unit: '%' }
        ],
        directions: DIRECTIONS_OUT,
        cargo: CARGO_OUT
    }
}

// 占比文本：1 位小数、整数去尾（58 → '58'、23.6 → '23.6'）
const toPercent = (value, total) => {
    const num = Number(value)
    if (!total || Number.isNaN(num)) return '0'
    return String(Number(((num / total) * 100).toFixed(1)))
}

// 车流量占比环图行（模板图例展示 cars / carsPercent，percent 按数值占比计算）
const buildCarPie = directions => {
    const total = directions.reduce((sum, item) => sum + (Number(item.cars) || 0), 0)
    return directions.map((item, index) => ({
        name: item.name,
        value: Number(item.cars) || 0,
        rawValue: Number(item.cars) || 0,
        cars: item.cars,
        carsPercent: toPercent(item.cars, total),
        percent: toPercent(item.cars, total),
        color: PIE_COLORS[index % PIE_COLORS.length]
    }))
}

// 货运量占比环图行（模板图例展示 tonsText / tonsPercent）
const buildTonPie = directions => {
    const total = directions.reduce((sum, item) => sum + (Number(item.tons) || 0), 0)
    return directions.map((item, index) => ({
        name: item.name,
        value: Number(item.tons) || 0,
        rawValue: Number(item.tons) || 0,
        tonsText: Number(item.tons).toLocaleString('en-US'),
        tonsPercent: toPercent(item.tons, total),
        percent: toPercent(item.tons, total),
        color: PIE_COLORS[index % PIE_COLORS.length]
    }))
}

// 分部数据响应式副本：方向/货种保留绘图字段，占比环图与文本列由数值计算
const toScopeData = source => ({
    label: source.label,
    stats: source.stats.map(item => ({ ...item })),
    titles: { ...EMPTY_SCOPE_TITLES },
    directions: source.directions.map(item => ({ name: item.name, cars: item.cars, tons: item.tons })),
    cargo: source.cargo.map(item => ({ ...item })),
    carPie: buildCarPie(source.directions),
    tonPie: buildTonPie(source.directions)
})

// 流量流向点击弹窗：总览 / 市内 / 市外 三个页签；
// 方向与货种排行复用进度条行，占比环复用 Pie3DChart，明细表样式同前几个弹窗；
// mock 数据作为兜底，按页签懒加载详情（s1-s3），成功后覆盖对应字段
export default {
    name: 'FreightDangerFlowDialog',
    components: { ScreenDialog, Pie3DChart, DangerDirectionProfileDialog, DangerRankProfileDialog },
    mixins: [BarGrowInMixin],
    props: {
        visible: { type: Boolean, default: false }
    },
    data() {
        return {
            loadedSections: {},
            tabs: [
                { key: 'overview', label: '总览' },
                { key: 'in', label: '市内' },
                { key: 'out', label: '市外' }
            ],
            activeTab: 'overview',
            // 总览页签卡片标题（接口 charts[].title 取到后覆盖）
            overviewTitles: { stats: '', dir: '', cargo: '' },
            overviewStats,
            overviewDirections: DIRECTIONS_IN.map(item => ({ name: item.name, cars: item.cars, tons: item.tons })),
            overviewCargo: OVERVIEW_CARGO.map(item => ({ name: item.name, value: item.value })),
            scopeData: { in: toScopeData(SCOPES.in), out: toScopeData(SCOPES.out) },
            directionKeyword: '',
            cargoKeyword: '',
            // 流向概况 / 排名概况子弹窗（点击方向明细 / 前十明细行打开）
            directionProfileVisible: false,
            directionProfileRow: null,
            directionProfileSourceTitle: '',
            rankProfileVisible: false,
            rankProfileRow: null,
            rankProfileIndex: 0,
            rankProfileKind: '运单量前十',
            rankProfileSourceTitle: ''
        }
    },
    computed: {
        scopeKey() {
            return this.activeTab === 'out' ? 'out' : 'in'
        },
        scope() {
            return this.scopeData[this.scopeKey]
        },
        scopeLabel() {
            return this.scope.label
        },
        // 卡片标题：接口 charts[].title / tables[].title 优先，未返回时回落到原页签文案
        overviewStatsTitle() {
            return this.overviewTitles.stats || '危险运输流量流向统计总览(今日)'
        },
        overviewDirTitle() {
            return this.overviewTitles.dir || '流量流向'
        },
        overviewCargoTitle() {
            return this.overviewTitles.cargo || '运单量前十货种及数量'
        },
        scopeStatsTitle() {
            return this.scope.titles.stats || `${this.scopeLabel}流量流向总览`
        },
        scopeDirTitle() {
            return this.scope.titles.dir || `${this.scopeLabel}方向流量流向`
        },
        scopeCarPieTitle() {
            return this.scope.titles.carPie || `${this.scopeLabel}车流量占比`
        },
        scopeTonPieTitle() {
            return this.scope.titles.tonPie || `${this.scopeLabel}货运量占比`
        },
        scopeWaybillTitle() {
            return this.scope.titles.waybill || `${this.scopeLabel}运单量前十`
        },
        scopeTonsTitle() {
            return this.scope.titles.tons || `${this.scopeLabel}货运量前十`
        },
        directionTableTitle() {
            return this.scope.titles.dirTable || `${this.scopeLabel}方向明细`
        },
        scopeCargoTableTitle() {
            return this.scope.titles.cargoTable || `${this.scopeLabel}运单量前十与货运量前十明细`
        },
        scopeStats() {
            return this.scope.stats
        },
        // 车流量占比环图（市内/市外各自的六方向）
        carPie() {
            return this.scope.carPie
        },
        // 货运量占比环图
        tonPie() {
            return this.scope.tonPie
        },
        // 环图中心合计：由环图数值求和
        carTotal() {
            return this.carPie.reduce((sum, item) => sum + (Number(item.value) || 0), 0).toLocaleString('en-US')
        },
        tonTotal() {
            return this.tonPie.reduce((sum, item) => sum + (Number(item.value) || 0), 0).toLocaleString('en-US')
        },
        overviewDirectionsWithWidth() {
            return this.withWidth(this.overviewDirections.map(item => ({ ...item })), 'cars')
        },
        overviewCargoWithWidth() {
            return this.withWidth(this.overviewCargo.map(item => ({ ...item })), 'value')
        },
        scopeDirectionsWithWidth() {
            return this.withWidth(this.scope.directions.map(item => ({ ...item })), 'cars')
        },
        scopeCargoWaybillWithWidth() {
            return this.withWidth(this.scope.cargo.map(item => ({ ...item })), 'waybill')
        },
        scopeCargoTonsWithWidth() {
            return this.withWidth(this.scope.cargo.map(item => ({ ...item })), 'tons')
        },
        directionColumns() {
            return ['方向', '日均车流量(辆)', '车流量占比', '日均货运量(吨)', '货运量占比']
        },
        cargoColumns() {
            return ['货种', '运单量(万单)', '运货重(万吨)']
        },
        directionGrid() {
            return { gridTemplateColumns: '1.8fr 1.3fr 1.1fr 1.3fr 1.1fr' }
        },
        cargoGrid() {
            return { gridTemplateColumns: '1.8fr 1.4fr 1.4fr' }
        },
        // 方向明细：占比列按当前行集合数值计算（mock 数值与原占比一致）
        filteredDirections() {
            const rows = this.scope.directions.filter(row => !this.directionKeyword || row.name.includes(this.directionKeyword))
            const totalCars = rows.reduce((sum, item) => sum + (Number(item.cars) || 0), 0)
            const totalTons = rows.reduce((sum, item) => sum + (Number(item.tons) || 0), 0)
            return rows.map(row => ({
                ...row,
                carsPercent: toPercent(row.cars, totalCars),
                tonsPercent: toPercent(row.tons, totalTons)
            }))
        },
        filteredCargoTable() {
            return this.scope.cargo.filter(row => !this.cargoKeyword || row.name.includes(this.cargoKeyword))
        }
    },
    watch: {
        // 首次打开拉取当前页签对应 section；切换页签时未加载过的 section 再拉
        visible(value) {
            if (value) this.ensureSection(FLOW_TAB_SECTIONS[this.activeTab])
        },
        activeTab(tab) {
            this.ensureSection(FLOW_TAB_SECTIONS[tab])
        }
    },
    methods: {
        // 打开流向概况子弹窗（方向明细行，记录来源表标题供副标题展示）
        openDirectionProfile(row, sourceTitle) {
            this.directionProfileRow = row || null
            this.directionProfileSourceTitle = sourceTitle || ''
            this.directionProfileVisible = true
        },
        // 打开排名概况子弹窗（前十明细行，行索引 → 排名，记录来源表标题）
        openRankProfile(row, index, sourceTitle) {
            this.rankProfileRow = row || null
            this.rankProfileIndex = index || 0
            this.rankProfileKind = '运单量前十'
            this.rankProfileSourceTitle = sourceTitle || ''
            this.rankProfileVisible = true
        },
        // section 懒加载守卫：每个 section 仅请求一次
        ensureSection(section) {
            if (!section || this.loadedSections[section]) return
            this.loadedSections[section] = true
            this.fetchDetail(section)
        },
        // 详情：items→统计卡、x+series→方向/货种进度条、pie→占比环图；
        // 卡片与表格标题一并取接口（失败 / NO_DATA / 匹配不到回落到原页签文案，行数据保留 mock）
        async fetchDetail(section) {
            try {
                const data = pickData(await getDangerFlowsDetail({ section }))
                if (!data) return
                this.applyCharts(data.charts || [], section)
                this.applyFlowTables(data.tables || [], section)
            } catch (e) {
                // 接口失败静默：保留 mock 兜底
            }
        },
        // 按 section 与当前页签匹配后分发，避免异步返回时页签已切换导致数据错位
        applyCharts(charts, section) {
            if (section !== FLOW_TAB_SECTIONS[this.activeTab]) return
            const list = charts || []
            // ① items 指标组 → 当前页签统计卡（标题一并取接口）
            const itemsChart = list.find(item => item && Array.isArray(item.items) && item.items.length)
            if (itemsChart) {
                const stats = itemsChart.items.map(item => ({ label: item.label, value: item.value, unit: item.unit }))
                this.setTabTitle('stats', itemsChart.title)
                if (this.activeTab === 'overview') {
                    this.overviewStats = stats
                } else {
                    const scope = this.scopeData[this.scopeKey]
                    this.scopeData = { ...this.scopeData, [this.scopeKey]: { ...scope, stats }}
                }
            }
            // ② x+series 型 → 方向 / 货种进度条（按标题关键字匹配，匹配不到忽略）
            // 接口把运单量与运货重拆成两张独立 hbar（各单系列），分别取值合并
            const barCharts = list.filter(item => item && Array.isArray(item.x) && item.x.length &&
                Array.isArray(item.series) && item.series.length && item.kind !== 'pie')
            const dirChart = barCharts.find(item => /(方向|流量流向)/.test(item.title || ''))
            if (dirChart) {
                this.setTabTitle('dir', dirChart.title)
                this.applyDirectionRows(dirChart)
            }
            const waybillChart = barCharts.find(item => /运单量/.test(item.title || ''))
            const tonsChart = barCharts.find(item => /(运货重|货运量前十)/.test(item.title || ''))
            if (waybillChart || tonsChart) this.applyCargoRows(waybillChart, tonsChart)
            // 排行卡标题：总览只有货种前十一张，市内/市外拆为运单量 / 运货重两张
            if (this.activeTab === 'overview') {
                if (waybillChart) this.setTabTitle('cargo', waybillChart.title)
            } else {
                if (waybillChart) this.setTabTitle('waybill', waybillChart.title)
                if (tonsChart) this.setTabTitle('tons', tonsChart.title)
            }
            // ③ pie 型 → 两张占比环图（仅市内/市外页签，按标题区分车流量 / 货运量）
            if (this.activeTab === 'overview') return
            const carPieChart = list.find(item => item && item.kind === 'pie' && (item.title || '').includes('车流量'))
            const carPieData = carPieChart && Array.isArray(carPieChart.data) ? carPieChart.data : null
            if (carPieData && carPieData.length) {
                this.setTabTitle('carPie', carPieChart.title)
                const scope = this.scopeData[this.scopeKey]
                this.scopeData = { ...this.scopeData, [this.scopeKey]: { ...scope, carPie: this.toPieRows(carPieData, 'cars') }}
            }
            const tonPieChart = list.find(item => item && item.kind === 'pie' && (item.title || '').includes('货运量'))
            const tonPieData = tonPieChart && Array.isArray(tonPieChart.data) ? tonPieChart.data : null
            if (tonPieData && tonPieData.length) {
                this.setTabTitle('tonPie', tonPieChart.title)
                const scope = this.scopeData[this.scopeKey]
                this.scopeData = { ...this.scopeData, [this.scopeKey]: { ...scope, tonPie: this.toPieRows(tonPieData, 'tons') }}
            }
        },
        // 卡片标题写入当前页签（总览与市内/市外分开存放；空标题忽略，回落到默认文案）
        setTabTitle(key, title) {
            if (!title) return
            if (this.activeTab === 'overview') {
                this.overviewTitles = { ...this.overviewTitles, [key]: title }
                return
            }
            const scope = this.scopeData[this.scopeKey]
            this.scopeData = { ...this.scopeData, [this.scopeKey]: { ...scope, titles: { ...scope.titles, [key]: title }}}
        },
        // 表格标题取接口（方向明细 / 运单量前十与运货重前十明细；行数据接口没有，保留本地示例）
        applyFlowTables(tables, section) {
            if (section !== FLOW_TAB_SECTIONS[this.activeTab] || this.activeTab === 'overview') return
            const list = tables || []
            const dirTable = list.find(item => item && (item.title || '').includes('方向明细'))
            if (dirTable && dirTable.title) this.setTabTitle('dirTable', dirTable.title)
            const cargoTable = list.find(item => item && (item.title || '').includes('前十') && (item.title || '').includes('明细'))
            if (cargoTable && cargoTable.title) this.setTabTitle('cargoTable', cargoTable.title)
        },
        // 方向进度条行：series[0] → 车流量；接口只给车流量单系列时，
        // 货运量保留 mock 旧值（按方向名对齐），占比列由渲染层按行数值计算
        applyDirectionRows(chart) {
            const cars = chart.series[0].data
            const tons = chart.series[1] && Array.isArray(chart.series[1].data) ? chart.series[1].data : null
            const prevRows = this.activeTab === 'overview'
                ? this.overviewDirections
                : (this.scopeData[this.scopeKey] || {}).directions || []
            const tonsByName = {}
            prevRows.forEach(row => { tonsByName[row.name] = row.tons })
            const rows = chart.x.map((name, index) => {
                const car = cars[index] == null ? 0 : cars[index]
                const ton = tons ? (tons[index] == null ? 0 : tons[index]) : (tonsByName[name] || 0)
                return { name, cars: car, tons: ton }
            })
            if (this.activeTab === 'overview') {
                this.overviewDirections = rows
                return
            }
            const scope = this.scopeData[this.scopeKey]
            this.scopeData = {
                ...this.scopeData,
                [this.scopeKey]: { ...scope, directions: rows, carPie: buildCarPie(rows), tonPie: buildTonPie(rows) }
            }
        },
        // 货种进度条行：运单量与运货重来自两张独立 hbar；任一缺失时该列保留 mock 旧值（按货种名对齐）
        applyCargoRows(waybillChart, tonsChart) {
            const primary = waybillChart ? waybillChart.series[0].data : null
            const secondary = tonsChart ? tonsChart.series[0].data : null
            const sourceChart = waybillChart || tonsChart
            if (this.activeTab === 'overview') {
                this.overviewCargo = sourceChart.x.map((name, index) => ({
                    name,
                    value: primary ? (primary[index] == null ? 0 : primary[index]) : 0
                }))
                return
            }
            const prevRows = (this.scopeData[this.scopeKey] || {}).cargo || []
            const prevByName = {}
            prevRows.forEach(row => { prevByName[row.name] = row })
            const rows = sourceChart.x.map(name => {
                const index = sourceChart.x.indexOf(name)
                const prev = prevByName[name] || {}
                const waybill = primary ? (primary[index] == null ? 0 : primary[index]) : (prev.waybill || 0)
                const tons = secondary ? (secondary[index] == null ? 0 : secondary[index]) : (prev.tons || 0)
                return {
                    name,
                    waybill,
                    tons,
                    waybillText: Number(waybill).toFixed(2),
                    tonsText: Number(tons).toFixed(1)
                }
            })
            const scope = this.scopeData[this.scopeKey]
            this.scopeData = { ...this.scopeData, [this.scopeKey]: { ...scope, cargo: rows }}
        },
        // pie 数据 → 环图行：value 为数值，图例文本按字段生成，颜色优先用接口色
        toPieRows(data, field) {
            const total = data.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
            return data.map((item, index) => {
                const value = Number(item.value) || 0
                const percent = toPercent(item.value, total)
                const row = {
                    name: item.name,
                    value,
                    rawValue: value,
                    percent,
                    color: item.color || PIE_COLORS[index % PIE_COLORS.length]
                }
                if (field === 'cars') {
                    row.cars = value
                    row.carsPercent = percent
                } else {
                    row.tonsText = value.toLocaleString('en-US')
                    row.tonsPercent = percent
                }
                return row
            })
        },
        // 通用排行条宽度：按指定字段占比换算
        withWidth(list, field) {
            const max = Math.max(...list.map(item => item[field]))
            return list.map(item => ({ ...item, barWidth: Math.round((item[field] / max) * 100) }))
        },
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './dangerFlowDialog.scss';
</style>
