<template>
    <ScreenDialog :visible="visible" title="危险运输车辆" :width="1100" @update:visible="$emit('update:visible', $event)">
        <div class="danger-vehicle-dialog">
            <!-- 两个页签：车辆状态 / 运力使用统计 -->
            <div class="danger-vehicle-dialog__tabs">
                <button
                    :class="['danger-vehicle-dialog__tab', { 'is-active': activeTab === 'status' }]"
                    type="button"
                    @click="activeTab = 'status'"
                >车辆状态</button>
                <button
                    :class="['danger-vehicle-dialog__tab', { 'is-active': activeTab === 'usage' }]"
                    type="button"
                    @click="activeTab = 'usage'"
                >运力使用统计</button>
            </div>

            <!-- ── 页签一：车辆状态 ──────────────────────────── -->
            <template v-if="activeTab === 'status'">
                <section class="danger-vehicle-dialog__card danger-vehicle-dialog__card--full">
                    <div class="danger-vehicle-dialog__card-head">
                        <div class="danger-vehicle-dialog__card-title">{{ dayTitle }}</div>
                        <i class="el-icon-info danger-vehicle-dialog__info" />
                    </div>
                    <div class="danger-vehicle-dialog__stats">
                        <div v-for="item in dayStats" :key="item.label" class="danger-vehicle-dialog__stat">
                            <span class="danger-vehicle-dialog__stat-label">{{ item.label }}</span>
                            <div class="danger-vehicle-dialog__stat-value">{{ item.value }}<em>{{ item.unit }}</em></div>
                        </div>
                    </div>
                </section>

                <section class="danger-vehicle-dialog__card danger-vehicle-dialog__card--full">
                    <div class="danger-vehicle-dialog__card-head">
                        <div class="danger-vehicle-dialog__card-title">{{ realtimeTitle }}</div>
                        <i class="el-icon-info danger-vehicle-dialog__info" />
                    </div>
                    <div class="danger-vehicle-dialog__stats">
                        <div v-for="item in realtimeStats" :key="item.label" class="danger-vehicle-dialog__stat">
                            <span class="danger-vehicle-dialog__stat-label">{{ item.label }}</span>
                            <div class="danger-vehicle-dialog__stat-value">{{ item.value }}<em>{{ item.unit }}</em></div>
                        </div>
                    </div>
                </section>

                <section class="danger-vehicle-dialog__card">
                    <div class="danger-vehicle-dialog__card-head">
                        <div class="danger-vehicle-dialog__card-title">{{ householdTitle }}</div>
                        <i class="el-icon-info danger-vehicle-dialog__info" />
                    </div>
                    <div v-if="householdPie.length" class="danger-vehicle-dialog__pie">
                        <div class="danger-vehicle-dialog__pie-wrap">
                            <Pie3DChart :data="householdPie" :distance="120" unit="" />
                            <div class="danger-vehicle-dialog__pie-center">
                                <strong>{{ householdTotalText }}</strong>
                                <span>合计</span>
                            </div>
                        </div>
                        <ul class="danger-vehicle-dialog__pie-legend">
                            <li v-for="item in householdPie" :key="item.name">
                                <i class="danger-vehicle-dialog__dot" :style="{ backgroundColor: item.color }" />
                                <span class="danger-vehicle-dialog__legend-name">{{ item.name }}</span>
                                <em>{{ formatNumber(item.value) }}辆</em>
                                <span class="danger-vehicle-dialog__legend-percent">{{ item.percent }}%</span>
                            </li>
                        </ul>
                    </div>
                </section>

                <section class="danger-vehicle-dialog__card">
                    <div class="danger-vehicle-dialog__card-head">
                        <div class="danger-vehicle-dialog__card-title">{{ emissionTitle }}</div>
                        <i class="el-icon-info danger-vehicle-dialog__info" />
                        <span v-for="tag in emissionTags" :key="tag" class="danger-vehicle-dialog__tag">{{ tag }}</span>
                    </div>
                    <div v-if="emissionPie.length" class="danger-vehicle-dialog__pie">
                        <div class="danger-vehicle-dialog__pie-wrap">
                            <Pie3DChart :data="emissionPie" :distance="120" unit="" />
                            <div class="danger-vehicle-dialog__pie-center">
                                <strong>{{ emissionTotalText }}</strong>
                                <span>合计</span>
                            </div>
                        </div>
                        <ul class="danger-vehicle-dialog__pie-legend">
                            <li v-for="item in emissionPie" :key="item.name">
                                <i class="danger-vehicle-dialog__dot" :style="{ backgroundColor: item.color }" />
                                <span class="danger-vehicle-dialog__legend-name">{{ item.name }}</span>
                                <em>{{ formatNumber(item.value) }}辆</em>
                                <span class="danger-vehicle-dialog__legend-percent">{{ item.percent }}%</span>
                            </li>
                        </ul>
                    </div>
                </section>

                <!-- 车辆明细（TOP8）：车牌 / 车牌号关键字 + 类别 / 载重 / 状态筛选 -->
                <section class="danger-vehicle-dialog__card danger-vehicle-dialog__card--full">
                    <div class="danger-vehicle-dialog__card-head">
                        <div class="danger-vehicle-dialog__card-title">{{ detailTitle }}</div>
                        <i class="el-icon-info danger-vehicle-dialog__info" />
                        <span class="danger-vehicle-dialog__count">共 {{ filteredDetail.length }} 条</span>
                        <button class="danger-vehicle-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-vehicle-dialog__filters">
                        <span>车牌</span>
                        <el-input v-model.trim="detailPlate" size="mini" clearable placeholder="请输入车牌关键字" />
                        <span>车牌号</span>
                        <el-input v-model.trim="detailPlateNo" size="mini" clearable placeholder="请输入车辆牌号关键字" />
                        <span>载货类别</span>
                        <el-select v-model="detailCargo" size="mini" class="danger-vehicle-dialog__select">
                            <el-option v-for="option in cargoOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                        <span>重车/空车</span>
                        <el-select v-model="detailLoad" size="mini" class="danger-vehicle-dialog__select">
                            <el-option v-for="option in loadOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                        <span>运行状态</span>
                        <el-select v-model="detailStatus" size="mini" class="danger-vehicle-dialog__select">
                            <el-option v-for="option in statusOptions" :key="option" :label="option" :value="option" />
                        </el-select>
                    </div>
                    <div class="danger-vehicle-dialog__table">
                        <div class="danger-vehicle-dialog__row danger-vehicle-dialog__row--head" :style="detailGrid">
                            <span v-for="column in detailColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredDetail"
                            :key="row.plate"
                            class="danger-vehicle-dialog__row danger-vehicle-dialog__row--link"
                            :style="detailGrid"
                            @click="openProfile(row, detailTitle)"
                        >
                            <span>{{ row.plate }}</span>
                            <span>{{ row.cargo }}</span>
                            <span :title="row.company">{{ row.company }}</span>
                            <span>{{ row.load }}</span>
                            <span><i class="danger-vehicle-dialog__status" :class="statusTone(row.status)">{{ row.status }}</i></span>
                        </div>
                        <div v-if="!filteredDetail.length" class="danger-vehicle-dialog__empty">暂无匹配的车辆</div>
                    </div>
                </section>
            </template>

            <!-- ── 页签二：运力使用统计 ──────────────────────── -->
            <template v-else>
                <section class="danger-vehicle-dialog__card danger-vehicle-dialog__card--full">
                    <div class="danger-vehicle-dialog__card-head">
                        <div class="danger-vehicle-dialog__card-title">{{ usageTitle }}</div>
                        <i class="el-icon-info danger-vehicle-dialog__info" />
                    </div>
                    <div class="danger-vehicle-dialog__chart">
                        <EnterpriseCylinderBar
                            :names="usageNames"
                            :series="usageSeries"
                            :max="1500"
                            :interval="500"
                            :show-legend="false"
                        />
                    </div>
                </section>

                <section class="danger-vehicle-dialog__card danger-vehicle-dialog__card--full">
                    <div class="danger-vehicle-dialog__card-head">
                        <div class="danger-vehicle-dialog__card-title">{{ monthDetailTitle }}</div>
                        <i class="el-icon-info danger-vehicle-dialog__info" />
                        <span class="danger-vehicle-dialog__count">共 {{ filteredMonth.length }} 条</span>
                    </div>
                    <div class="danger-vehicle-dialog__filters">
                        <span>车牌号码</span>
                        <el-input v-model.trim="monthKeyword" size="mini" clearable placeholder="请输入车牌号码" />
                        <button class="danger-vehicle-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-vehicle-dialog__table">
                        <div class="danger-vehicle-dialog__row danger-vehicle-dialog__row--head danger-vehicle-dialog__row--right" :style="usageGrid">
                            <span v-for="column in usageColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredMonth"
                            :key="row.plate"
                            class="danger-vehicle-dialog__row danger-vehicle-dialog__row--right danger-vehicle-dialog__row--link"
                            :style="usageGrid"
                            @click="openProfile(row, monthDetailTitle)"
                        >
                            <span>{{ row.plate }}</span>
                            <span>{{ row.trips }}</span>
                            <span>{{ row.ton }}</span>
                            <span>{{ formatNumber(row.weight) }}</span>
                            <span>{{ row.rate }}%</span>
                        </div>
                        <div v-if="!filteredMonth.length" class="danger-vehicle-dialog__empty">暂无匹配的车辆</div>
                    </div>
                </section>

                <section class="danger-vehicle-dialog__card danger-vehicle-dialog__card--full">
                    <div class="danger-vehicle-dialog__card-head">
                        <div class="danger-vehicle-dialog__card-title">{{ yearDetailTitle }}</div>
                        <i class="el-icon-info danger-vehicle-dialog__info" />
                        <span class="danger-vehicle-dialog__count">共 {{ filteredYear.length }} 条</span>
                    </div>
                    <div class="danger-vehicle-dialog__filters">
                        <span>车牌号码</span>
                        <el-input v-model.trim="yearKeyword" size="mini" clearable placeholder="请输入车牌号码" />
                        <button class="danger-vehicle-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-vehicle-dialog__table">
                        <div class="danger-vehicle-dialog__row danger-vehicle-dialog__row--head danger-vehicle-dialog__row--right" :style="usageGrid">
                            <span v-for="column in usageColumns" :key="column">{{ column }}</span>
                        </div>
                        <div
                            v-for="row in filteredYear"
                            :key="row.plate"
                            class="danger-vehicle-dialog__row danger-vehicle-dialog__row--right danger-vehicle-dialog__row--link"
                            :style="usageGrid"
                            @click="openProfile(row, yearDetailTitle)"
                        >
                            <span>{{ row.plate }}</span>
                            <span>{{ row.trips }}</span>
                            <span>{{ row.ton }}</span>
                            <span>{{ formatNumber(row.weight) }}</span>
                            <span>{{ row.rate }}%</span>
                        </div>
                        <div v-if="!filteredYear.length" class="danger-vehicle-dialog__empty">暂无匹配的车辆</div>
                    </div>
                </section>
            </template>
        </div>

        <!-- 车辆信息子弹窗（明细 / 运力使用统计点击行打开） -->
        <DangerVehicleProfileDialog :visible.sync="profileVisible" :row="profileRow" :source-title="profileSourceTitle" />
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import DangerVehicleProfileDialog from './DangerVehicleProfileDialog'
import { pickData } from '../../../utils'
import { getDangerVehiclesDetail } from '@/api/screen/freight-danger'

// 占比文本：1 位小数、整数去尾（40 → '40'、37.3 → '37.3'）
const toPercent = (value, total) => {
    const num = Number(value)
    if (!total || Number.isNaN(num)) return '0'
    return String(Number(((num / total) * 100).toFixed(1)))
}

// 按车辆户籍分类占比配色（3 段，按段序取用）
const HOUSEHOLD_COLORS = ['#2D7CFF', '#22C4A3', '#FF8A3D']
// 排放标准构成配色（4 段，按段序取用）
const EMISSION_COLORS = ['#2D7CFF', '#22C4A3', '#4DA3FF', '#8A5CF6']

// 统计卡初值 '—'：label/value/unit 全取接口（stats[].items），接口成功后覆盖
const dayStats = [
    { label: '当日上线车辆', value: '—', unit: '' },
    { label: '当日上线率', value: '—', unit: '' },
    { label: '日均行驶里程', value: '—', unit: '' },
    { label: '在线重车', value: '—', unit: '' }
]
const realtimeStats = [
    { label: '实时在线车辆数', value: '—', unit: '' },
    { label: '当前离线车辆数', value: '—', unit: '' },
    { label: '在线率', value: '—', unit: '' },
    { label: '离线率', value: '—', unit: '' }
]

// 车辆明细（TOP8）mock：接口不返回行，保留本地示例行；
// 载货类别/重车空车/状态文案与接口筛选档位一致（易燃液体/易燃气体/腐蚀性物质/毒性物质、在途/装卸中/停运）
const DETAIL_ROWS = [
    { plate: '浙BEX058', cargo: '易燃液体', company: '宁波顺源货运有限公司', load: '重车', status: '在途' },
    { plate: '浙BJ7973', cargo: '易燃气体', company: '宁波顺丰物流有限公司', load: '空车', status: '在途' },
    { plate: '浙BJ662W', cargo: '腐蚀性物质', company: '宁波顺源物流有限公司', load: '重车', status: '装卸中' },
    { plate: '浙BA7P7X', cargo: '毒性物质', company: '宁波安能供应链有限公司', load: '重车', status: '停运' },
    { plate: '浙BE8923', cargo: '易燃液体', company: '宁波宏远供应链链运有限公司', load: '重车', status: '在途' },
    { plate: '浙BC3K08', cargo: '易燃气体', company: '宁波海港联运有限公司', load: '空车', status: '在途' },
    { plate: '浙BD91T6', cargo: '腐蚀性物质', company: '宁波众联货运有限公司', load: '重车', status: '装卸中' },
    { plate: '浙BF5Q21', cargo: '毒性物质', company: '宁波辰邦货运有限公司', load: '空车', status: '停运' }
]

// 页签二：吨位利用率分布（本月）mock，刻度固定 0/500/1000/1500（接口成功时覆盖）
const usageNames = ['≥95%', '90-95%', '85-90%', '80-85%', '<80%']
const usageValues = [480, 860, 1240, 980, 760]

// 页签 → 详情 section 编码：车辆状态 s1、运力使用统计 s2
const TAB_SECTIONS = { status: 's1', usage: 's2' }

// 单车运输情况明细（本月/按年 TOP8）mock：接口不返回行，保留本地示例行（列名对齐接口 columns）
const MONTH_ROWS = [
    { plate: '浙BQ3Q3Q', trips: 67, ton: '30吨', weight: '99.8', rate: 96 },
    { plate: '浙BQ5080', trips: 69, ton: '35吨', weight: '45.6', rate: 94 },
    { plate: '浙BQ09YV', trips: 91, ton: '40吨', weight: '65.4', rate: 91 },
    { plate: '浙BN8687', trips: 33, ton: '35吨', weight: '111.1', rate: 89 },
    { plate: '浙BT2Q79', trips: 58, ton: '30吨', weight: '26.1', rate: 87 },
    { plate: '浙BD0Z89', trips: 45, ton: '35吨', weight: '30.0', rate: 86 },
    { plate: '浙BD2099', trips: 76, ton: '35吨', weight: '29.4', rate: 84 },
    { plate: '浙BNDG69', trips: 52, ton: '30吨', weight: '24.6', rate: 82 }
]
const YEAR_ROWS = [
    { plate: '浙BD0Z89', trips: 353, ton: '35吨', weight: '4,748', rate: 93 },
    { plate: '浙BD2099', trips: 779, ton: '35吨', weight: '4,963', rate: 90 },
    { plate: '浙BNDG69', trips: 955, ton: '30吨', weight: '7,242', rate: 88 },
    { plate: '浙BT2Q79', trips: 612, ton: '35吨', weight: '7,170', rate: 85 },
    { plate: '浙BEX058', trips: 540, ton: '30吨', weight: '5,860', rate: 83 },
    { plate: '浙BJ7973', trips: 480, ton: '40吨', weight: '8,120', rate: 82 },
    { plate: '浙BJ662W', trips: 425, ton: '35吨', weight: '5,340', rate: 80 },
    { plate: '浙BA7P7X', trips: 396, ton: '30吨', weight: '4,180', rate: 78 }
]

// 危险运输车辆点击弹窗：页签一（车辆状态统计 / 户籍与排放环图 / 车辆明细表）、
// 页签二（吨位利用率分布柱图 / 本月与按年单车运输明细表）；
// s1 统计卡 items / 环图 / 标题 / 筛选档位、s2 柱图与表标题均取接口；
// 表格行数据接口未返回，保留本地示例行，按页签懒加载详情（s1 / s2）
export default {
    name: 'FreightDangerVehicleDialog',
    components: { ScreenDialog, Pie3DChart, EnterpriseCylinderBar, DangerVehicleProfileDialog },
    props: {
        visible: { type: Boolean, default: false }
    },
    data() {
        return {
            loadedSections: {},
            // 车辆信息子弹窗（点击明细 / 运力使用统计行打开）
            profileVisible: false,
            profileRow: null,
            profileSourceTitle: '',
            activeTab: 'status',
            // 卡片标题全部取接口（失败留空）
            dayTitle: '',
            realtimeTitle: '',
            householdTitle: '',
            emissionTitle: '',
            emissionTags: [],
            detailTitle: '',
            usageTitle: '',
            monthDetailTitle: '',
            yearDetailTitle: '',
            // 统计卡 items 全取接口（初值 '—'）
            dayStats,
            realtimeStats,
            // 户籍/排放环图：接口成功才渲染（空态保护）
            householdPie: [],
            emissionPie: [],
            detailColumns: ['车牌', '载货类别', '所属企业', '重车/空车', '状态'],
            usageColumns: ['车牌号码', '运输趟次', '车辆吨位', '实际货重(吨)', '吨位利用率'],
            detailPlate: '',
            detailPlateNo: '',
            detailCargo: '全部类别',
            detailLoad: '全部载重',
            detailStatus: '全部状态',
            cargoOptions: ['全部类别', '易燃液体', '易燃气体', '腐蚀性物质', '毒性物质'],
            loadOptions: ['全部载重', '重车', '空车'],
            statusOptions: ['全部状态', '在途', '装卸中', '停运'],
            detailRows: DETAIL_ROWS,
            usageNames,
            usageValues,
            usageSeries: [{ name: '车辆数', data: usageValues, color: '#2D87FF' }],
            monthKeyword: '',
            yearKeyword: '',
            monthRows: MONTH_ROWS,
            yearRows: YEAR_ROWS
        }
    },
    computed: {
        householdTotalText() {
            return this.pieTotalText(this.householdPie)
        },
        emissionTotalText() {
            return this.pieTotalText(this.emissionPie)
        },
        detailGrid() {
            return { gridTemplateColumns: '1.2fr 1.2fr 2.2fr 1fr 0.9fr' }
        },
        usageGrid() {
            return { gridTemplateColumns: '1.3fr 1fr 1fr 1.2fr 1.1fr' }
        },
        filteredDetail() {
            return this.detailRows.filter(row => {
                if (this.detailPlate && !row.plate.includes(this.detailPlate)) return false
                if (this.detailPlateNo && !row.plate.includes(this.detailPlateNo)) return false
                if (this.detailCargo !== '全部类别' && row.cargo !== this.detailCargo) return false
                if (this.detailLoad !== '全部载重' && row.load !== this.detailLoad) return false
                return this.detailStatus === '全部状态' || row.status === this.detailStatus
            })
        },
        filteredMonth() {
            return this.monthRows.filter(row => !this.monthKeyword || row.plate.includes(this.monthKeyword))
        },
        filteredYear() {
            return this.yearRows.filter(row => !this.yearKeyword || row.plate.includes(this.yearKeyword))
        }
    },
    watch: {
        // 首次打开拉取当前页签对应 section；切换页签时未加载过的 section 再拉
        visible(value) {
            if (value) this.ensureSection(TAB_SECTIONS[this.activeTab])
        },
        activeTab(tab) {
            this.ensureSection(TAB_SECTIONS[tab])
        }
    },
    methods: {
        // 打开车辆信息子弹窗（记录点击行与来源表标题，供子弹窗副标题展示）
        openProfile(row, sourceTitle) {
            this.profileRow = row || null
            this.profileSourceTitle = sourceTitle || ''
            this.profileVisible = true
        },
        // section 懒加载守卫：每个 section 仅请求一次
        ensureSection(section) {
            if (!section || this.loadedSections[section]) return
            this.loadedSections[section] = true
            this.fetchDetail(section)
        },
        // 按 title 关键字与 kind 查找图表，匹配不到返回 null
        findChart(charts, keyword, kind) {
            return (charts || []).find(item => item &&
                (!keyword || (item.title || '').includes(keyword)) &&
                (!kind || item.kind === kind)) || null
        },
        // 详情：s1 统计卡/环图/表标题与筛选档位取接口；s2 柱图与两张表标题取接口
        async fetchDetail(section) {
            try {
                const data = pickData(await getDangerVehiclesDetail({ section }))
                if (!data) return
                if (section === TAB_SECTIONS.status) this.applyStatusSection(data)
                else this.applyUsageSection(data)
            } catch (e) {
                // 接口失败静默：统计卡显示 —、环图留空、标题留空
            }
        },
        // 页签一（s1）：两组统计卡 + 户籍/排放环图 + 明细表标题与筛选档位均取接口
        applyStatusSection(data) {
            const stats = data.stats || []
            const dayStat = stats.find(item => item && (item.title || '').includes('当日车辆状态统计'))
            if (dayStat && Array.isArray(dayStat.items) && dayStat.items.length) {
                this.dayTitle = dayStat.title || ''
                this.dayStats = this.toStatItems(dayStat.items)
            }
            const realtimeStat = stats.find(item => item && (item.title || '').includes('核心实时数据'))
            if (realtimeStat && Array.isArray(realtimeStat.items) && realtimeStat.items.length) {
                this.realtimeTitle = realtimeStat.title || ''
                this.realtimeStats = this.toStatItems(realtimeStat.items)
            }
            // 户籍 / 排放环图：接口成功才渲染，颜色按现有段色顺序取用
            const household = this.findChart(data.charts, '按车辆户籍', 'pie')
            const householdData = household && Array.isArray(household.data) ? household.data : null
            if (householdData && householdData.length) {
                this.householdTitle = household.title || ''
                this.householdPie = this.toPieRows(householdData, HOUSEHOLD_COLORS)
            }
            const emission = this.findChart(data.charts, '排放标准', 'pie')
            const emissionData = emission && Array.isArray(emission.data) ? emission.data : null
            if (emissionData && emissionData.length) {
                this.emissionTitle = emission.title || ''
                this.emissionTags = Array.isArray(emission.tags) ? emission.tags : []
                this.emissionPie = this.toPieRows(emissionData, EMISSION_COLORS)
            }
            // 明细表标题 + 筛选下拉档位（options 取接口，默认值取 options[0]）
            const tables = data.tables || []
            const detailTable = tables.find(item => item && (item.title || '').includes('明细'))
            if (detailTable && detailTable.title) this.detailTitle = detailTable.title
            this.applyFilterOptions(tables, '载货类别', 'cargoOptions', ['detailCargo'])
            this.applyFilterOptions(tables, '重车/空车', 'loadOptions', ['detailLoad'])
            this.applyFilterOptions(tables, '运行状态', 'statusOptions', ['detailStatus'])
        },
        // 页签二（s2）：吨位利用率柱图（接口成功时覆盖）+ 两张明细表标题取接口
        applyUsageSection(data) {
            const chart = this.findChart(data.charts, '吨位利用率')
            const seriesData = chart && chart.series && chart.series[0] && chart.series[0].data
            if (chart && Array.isArray(chart.x) && chart.x.length && Array.isArray(seriesData)) {
                this.usageTitle = chart.title || ''
                this.usageNames = chart.x
                this.usageSeries = [{
                    name: chart.series[0].name || '车辆数',
                    data: seriesData,
                    color: chart.color || chart.series[0].color || '#2D87FF'
                }]
            }
            const tables = data.tables || []
            const monthTable = tables.find(item => item && (item.title || '').includes('本月'))
            if (monthTable && monthTable.title) this.monthDetailTitle = monthTable.title
            const yearTable = tables.find(item => item && (item.title || '').includes('按年'))
            if (yearTable && yearTable.title) this.yearDetailTitle = yearTable.title
        },
        // 统计卡 items：label/value/unit 全取接口，缺值显示 —
        toStatItems(items) {
            return items.map(item => ({
                label: item.label,
                value: item.value == null ? '—' : String(item.value),
                unit: item.unit || ''
            }))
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
        // pie 数据 → 环图行：percent 按数值占比计算，颜色按现有段色顺序取用
        toPieRows(data, colors) {
            const total = data.reduce((sum, item) => sum + (Number(item.value) || 0), 0)
            return data.map((item, index) => ({
                name: item.name,
                value: Number(item.value) || 0,
                rawValue: Number(item.value) || 0,
                percent: toPercent(item.value, total),
                color: item.color || colors[index % colors.length]
            }))
        },
        // 环图中心合计：由环图数值求和
        pieTotalText(rows) {
            return rows.reduce((sum, item) => sum + (Number(item.value) || 0), 0).toLocaleString('en-US')
        },
        // 状态标签配色：在途绿 / 装卸中橙 / 停运灰
        statusTone(status) {
            return {
                '在途': 'is-run',
                '装卸中': 'is-busy',
                '停运': 'is-off'
            }[status] || 'is-off'
        },
        formatNumber(value) {
            return Number(String(value).replace(/,/g, '')).toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './dangerVehicleDialog.scss';
</style>
