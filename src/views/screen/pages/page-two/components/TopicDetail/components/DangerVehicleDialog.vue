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
                        <div class="danger-vehicle-dialog__card-title">当日车辆状态统计(实时)</div>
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
                        <div class="danger-vehicle-dialog__card-title">核心实时数据(当前在线/离线)</div>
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
                        <div class="danger-vehicle-dialog__card-title">按车辆户籍分类占比</div>
                        <i class="el-icon-info danger-vehicle-dialog__info" />
                    </div>
                    <div class="danger-vehicle-dialog__pie">
                        <div class="danger-vehicle-dialog__pie-wrap">
                            <Pie3DChart :data="householdPie" :distance="120" unit="" />
                            <div class="danger-vehicle-dialog__pie-center">
                                <strong>{{ vehicleTotalText }}</strong>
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
                        <div class="danger-vehicle-dialog__card-title">排放标准构成(危险运输)</div>
                        <i class="el-icon-info danger-vehicle-dialog__info" />
                        <span class="danger-vehicle-dialog__tag">运效</span>
                        <span class="danger-vehicle-dialog__tag">月更新</span>
                    </div>
                    <div class="danger-vehicle-dialog__pie">
                        <div class="danger-vehicle-dialog__pie-wrap">
                            <Pie3DChart :data="emissionPie" :distance="120" unit="" />
                            <div class="danger-vehicle-dialog__pie-center">
                                <strong>{{ vehicleTotalText }}</strong>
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
                        <div class="danger-vehicle-dialog__card-title">危险运输车辆明细 (TOP8)</div>
                        <i class="el-icon-info danger-vehicle-dialog__info" />
                        <span class="danger-vehicle-dialog__count">共 {{ filteredDetail.length }} 条</span>
                        <button class="danger-vehicle-dialog__export" type="button">导出</button>
                    </div>
                    <div class="danger-vehicle-dialog__filters">
                        <span>车牌</span>
                        <el-input v-model.trim="detailPlate" size="mini" clearable placeholder="请输入车牌关键字" />
                        <span>车牌号</span>
                        <el-input v-model.trim="detailPlateNo" size="mini" clearable placeholder="请输入车辆牌号关键字" />
                        <span>截货类别</span>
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
                            class="danger-vehicle-dialog__row"
                            :style="detailGrid"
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
                        <div class="danger-vehicle-dialog__card-title">吨位利用率分布(本月)</div>
                        <i class="el-icon-info danger-vehicle-dialog__info" />
                    </div>
                    <EnterpriseCylinderBar
                        class="danger-vehicle-dialog__chart"
                        :names="usageNames"
                        :series="usageSeries"
                        :max="1500"
                        :interval="500"
                        :show-legend="false"
                    />
                </section>

                <section class="danger-vehicle-dialog__card danger-vehicle-dialog__card--full">
                    <div class="danger-vehicle-dialog__card-head">
                        <div class="danger-vehicle-dialog__card-title">单车运输情况明细 (本月 TOP8)</div>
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
                            class="danger-vehicle-dialog__row danger-vehicle-dialog__row--right"
                            :style="usageGrid"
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
                        <div class="danger-vehicle-dialog__card-title">单车运输情况明细(按年 TOP8)</div>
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
                            class="danger-vehicle-dialog__row danger-vehicle-dialog__row--right"
                            :style="usageGrid"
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
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import { pickData } from '../../../utils'
import { getDangerVehiclesDetail } from '@/api/screen/freight-danger'

// 页签一：当日/实时统计卡 mock（待接口确认后替换）
const dayStats = [
    { label: '当日上线车辆', value: '3,986', unit: '辆' },
    { label: '当日上线率', value: '92.2', unit: '%' },
    { label: '日均行驶里程', value: '186', unit: '公里' },
    { label: '在线重车', value: '2,486', unit: '辆' }
]
const realtimeStats = [
    { label: '实时在线车辆数', value: '3,986', unit: '辆' },
    { label: '当前离线车辆数', value: '339', unit: '辆' },
    { label: '在线率', value: '92.2', unit: '%' },
    { label: '离线率', value: '7.8', unit: '%' }
]

// 按车辆户籍分类占比 mock（合计 4,325 辆，待接口确认后替换）
const HOUSEHOLD_GROUPS = [
    { name: '宁波本地(浙B)', value: 2946, percent: '68.1', color: '#2D7CFF' },
    { name: '浙江省内异地', value: 862, percent: '19.9', color: '#22C4A3' },
    { name: '省外车辆', value: 517, percent: '12.0', color: '#FF8A3D' }
]

// 排放标准构成 mock（合计 4,325 辆，待接口确认后替换）
const EMISSION_GROUPS = [
    { name: '国六', value: 1520, percent: '35.1', color: '#2D7CFF' },
    { name: '国五', value: 1860, percent: '43.0', color: '#22C4A3' },
    { name: '国四', value: 620, percent: '14.3', color: '#4DA3FF' },
    { name: '新能源', value: 325, percent: '7.5', color: '#8A5CF6' }
]
const VEHICLE_TOTAL = 4325

// 车辆明细（TOP8）mock（待接口确认后替换）
const DETAIL_ROWS = [
    { plate: '浙BEX058', cargo: '易燃液体', company: '宁波顺源货运有限公司', load: '重车', status: '在途' },
    { plate: '浙BJ7973', cargo: '易燃气体', company: '宁波顺丰物流有限公司', load: '空车', status: '在途' },
    { plate: '浙BJ662W', cargo: '腐蚀性物质', company: '宁波顺源物流有限公司', load: '重车', status: '装卸中' },
    { plate: '浙BA7P7X', cargo: '毒性物质', company: '宁波安能供应链有限公司', load: '重车', status: '停运' },
    { plate: '浙BE8923', cargo: '易燃液体', company: '宁波宏远供应链链运有限公司', load: '重车', status: '在途' },
    { plate: '浙BC3K08', cargo: '易燃气体', company: '宁波海港联运有限公司', load: '空车', status: '在途' },
    { plate: '浙BD91T6', cargo: '氧化性物质', company: '宁波众联货运有限公司', load: '重车', status: '装卸中' },
    { plate: '浙BF5Q21', cargo: '毒性物质', company: '宁波辰邦货运有限公司', load: '空车', status: '停运' }
]

// 页签二：吨位利用率分布（本月）mock，刻度固定 0/500/1000/1500（接口成功时覆盖）
const usageNames = ['≥95%', '90-95%', '85-90%', '80-85%', '<80%']
const usageValues = [480, 860, 1240, 980, 760]

// 页签 → 详情 section 编码：车辆状态 s1、运力使用统计 s2
const TAB_SECTIONS = { status: 's1', usage: 's2' }

// 单车运输情况明细（本月/按年 TOP8）mock（待接口确认后替换）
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
// mock 数据作为兜底，按页签懒加载详情（s1 / s2），成功后覆盖对应字段
export default {
    name: 'FreightDangerVehicleDialog',
    components: { ScreenDialog, Pie3DChart, EnterpriseCylinderBar },
    props: {
        visible: { type: Boolean, default: false }
    },
    data() {
        return {
            loadedSections: {},
            activeTab: 'status',
            dayStats,
            realtimeStats,
            detailColumns: ['车牌', '截货类别', '所属企业', '重车/空车', '状态'],
            usageColumns: ['车牌号码', '运输趟次', '车辆吨位', '实际载重(吨)', '吨位利用率'],
            detailPlate: '',
            detailPlateNo: '',
            detailCargo: '全部类别',
            detailLoad: '全部载重',
            detailStatus: '全部状态',
            cargoOptions: ['全部类别', '易燃液体', '易燃气体', '腐蚀性物质', '毒性物质', '氧化性物质'],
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
        vehicleTotalText() {
            return VEHICLE_TOTAL.toLocaleString('en-US')
        },
        householdPie() {
            return this.toPieData(HOUSEHOLD_GROUPS)
        },
        emissionPie() {
            return this.toPieData(EMISSION_GROUPS)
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
        // section 懒加载守卫：每个 section 仅请求一次
        ensureSection(section) {
            if (!section || this.loadedSections[section]) return
            this.loadedSections[section] = true
            this.fetchDetail(section)
        },
        // 按 title 关键字查找图表，匹配不到返回 null（保留 mock）
        findChart(charts, keyword) {
            return (charts || []).find(item => item &&
                (!keyword || (item.title || '').includes(keyword))) || null
        },
        // 详情：接口暂仅「吨位利用率」柱图有数据，其余图表/表格保留 mock
        async fetchDetail(section) {
            try {
                const data = pickData(await getDangerVehiclesDetail({ section }))
                if (!data) return
                const chart = this.findChart(data.charts, '吨位利用率')
                const seriesData = chart && chart.series && chart.series[0] && chart.series[0].data
                if (chart && Array.isArray(chart.x) && chart.x.length && Array.isArray(seriesData)) {
                    this.usageNames = chart.x
                    this.usageSeries = [{
                        name: chart.series[0].name || '车辆数',
                        data: seriesData,
                        color: chart.color || chart.series[0].color || '#2D87FF'
                    }]
                }
            } catch (e) {
                // 接口失败静默：保留 mock 兜底
            }
        },
        toPieData(groups) {
            return groups.map(item => ({
                name: item.name,
                value: item.value,
                rawValue: item.value,
                percent: item.percent,
                color: item.color
            }))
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
