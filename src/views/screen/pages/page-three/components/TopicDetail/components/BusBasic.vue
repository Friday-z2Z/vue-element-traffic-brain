<template>
    <div class="bus-basic">
        <!-- 顶部运力分段器：参考货运车船在线左侧顶部样式 -->
        <div class="bus-basic__tabs">
            <ScreenSegmenter
                v-model="activeTab"
                :options="segmenterOptions"
                variant="screen"
                block
            >
                <template #icon="{ item, active }">
                    <span :class="['bus-basic__tab', { 'is-active': active }]">
                        <span class="bus-basic__tab-label">{{ item.displayLabel }}</span>
                        <span class="bus-basic__tab-value">
                            {{ item.displayValue }}<em>{{ item.unit }}</em>
                        </span>
                    </span>
                </template>
            </ScreenSegmenter>
        </div>

        <!-- 线路数：统计项 + 线路构成 -->
        <template v-if="activeTab === 'line'">
            <div class="bus-basic__cards">
                <div
                    v-for="card in lineCards"
                    :key="card.name"
                    class="bus-basic__card"
                    :style="{ backgroundImage: `url('${cardBgImg}')` }"
                >
                    <span class="bus-basic__card-icon" :style="{ background: card.color }">
                        <svg v-if="card.icon === 'station'" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <rect x="5" y="4" width="14" height="16" rx="2" fill="#fff" />
                            <path d="M9 8h6M12 8v9M8 17h8" :stroke="card.color" stroke-width="1.6" stroke-linecap="round" />
                        </svg>
                        <svg v-else-if="card.icon === 'mileage'" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <rect x="5" y="6" width="14" height="10" rx="2" fill="#fff" />
                            <path d="M8 16v2M16 16v2" :stroke="card.color" stroke-width="1.6" stroke-linecap="round" />
                            <path d="M8 10h8" :stroke="card.color" stroke-width="1.4" stroke-linecap="round" />
                        </svg>
                        <svg v-else-if="card.icon === 'length'" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <path d="M6 18 18 6M14 6h4v4M10 18H6v-4" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                        <svg v-else viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <path d="M7 17 17 7M11 7h6v6" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </span>
                    <span class="bus-basic__card-info">
                        <span class="bus-basic__card-name">{{ card.name }}</span>
                        <span class="bus-basic__card-value">{{ card.value }}<em v-if="card.unit">{{ card.unit }}</em></span>
                    </span>
                </div>
            </div>

            <div class="bus-basic__line-chart">
                <div class="bus-basic__line-chart-head">
                    <el-select
                        v-model="lineDimension"
                        size="mini"
                        class="bus-basic__line-select"
                        popper-class="screen-select-dropdown"
                    >
                        <el-option label="按运营区域" value="area" />
                    </el-select>
                </div>
                <div class="bus-basic__chart">
                    <div class="bus-basic__pie">
                        <Pie3DChart :data="linePieData" unit="" :distance="120" />
                    </div>
                    <div class="bus-basic__legend">
                        <div v-for="item in linePieData" :key="item.name" class="bus-basic__legend-item">
                            <i class="bus-basic__legend-dot" :style="{ background: item.color }" />
                            <span class="bus-basic__legend-name">{{ item.name }}</span>
                            <span class="bus-basic__legend-value">{{ item.value }}</span>
                            <span class="bus-basic__legend-percent">{{ item.percent }}%</span>
                        </div>
                    </div>
                </div>
            </div>
        </template>

        <!-- 从业人员：统计项 + 趋势图 -->
        <template v-else-if="activeTab === 'staff'">
            <div class="bus-basic__staff-cards">
                <div
                    v-for="item in staffCards"
                    :key="item.name"
                    class="bus-basic__staff-card"
                    :style="{ backgroundImage: `url('${cardBgImg}')` }"
                >
                    <span class="bus-basic__staff-icon" :style="{ background: item.color }">
                        <svg v-if="item.icon === 'driver'" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <rect x="4" y="5" width="16" height="14" rx="3" fill="#fff" />
                            <circle cx="12" cy="10" r="2.6" :fill="item.color" />
                            <path d="M7.5 17c.7-2.4 2.3-3.6 4.5-3.6s3.8 1.2 4.5 3.6" :fill="item.color" />
                        </svg>
                        <svg v-else viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <circle cx="9" cy="9" r="3" fill="#fff" />
                            <circle cx="16.5" cy="10" r="2.4" fill="#fff" />
                            <path d="M3.5 18c.6-3 2.7-4.5 5.5-4.5s4.9 1.5 5.5 4.5" fill="#fff" />
                            <path d="M16 14c2.4.1 4 1.4 4.5 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" />
                        </svg>
                    </span>
                    <span class="bus-basic__staff-info">
                        <span class="bus-basic__staff-name">{{ item.name }}</span>
                        <span class="bus-basic__staff-value">{{ item.value }}<em>{{ item.unit }}</em></span>
                    </span>
                </div>
            </div>
            <div ref="staffChart" class="bus-basic__staff-chart" />
        </template>

        <template v-else>
            <!-- 统计项卡片：企业数 / 车辆数共用企业数背景 -->
            <div v-if="activeTab !== 'enterprise'" class="bus-basic__cards">
                <div
                    v-for="card in activeCards"
                    :key="card.name"
                    class="bus-basic__card"
                    :style="{ backgroundImage: `url('${cardBgImg}')` }"
                >
                    <span class="bus-basic__card-icon" :style="{ background: card.color }">
                        <img v-if="!card.icon" :src="busIconImg" alt="">
                        <svg v-else-if="card.icon === 'electric'" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <path d="M13 2 5 13h6l-1 9 9-12h-6l1-8Z" fill="#fff" />
                        </svg>
                        <svg v-else viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                            <rect x="4" y="3" width="12" height="18" rx="2" fill="#fff" />
                            <path d="M16 9h3l1 2v6a2 2 0 0 1-4 0v-4h-1" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                            <path d="M8 8h4M8 12h4M8 16h4" :stroke="card.color" stroke-width="1.4" stroke-linecap="round" />
                        </svg>
                    </span>
                    <span class="bus-basic__card-info">
                        <span class="bus-basic__card-name" :title="card.name">{{ card.name }}</span>
                        <span class="bus-basic__card-value">{{ card.value }}<em>{{ card.unit }}</em></span>
                    </span>
                    <span v-if="card.district" class="bus-basic__card-district">{{ card.district }}</span>
                </div>
            </div>

            <!-- 3D 环形图 + 图例 -->
            <div :class="['bus-basic__chart', { 'bus-basic__chart--enterprise': activeTab === 'enterprise' }]">
                <div :class="['bus-basic__pie', { 'bus-basic__pie--enterprise': activeTab === 'enterprise' }]">
                    <Pie3DChart :data="activePieData" :unit="activePieUnit" :distance="120" />
                    <div class="bus-basic__pie-center">
                        <strong>{{ activeCenterTotal }}</strong>
                        <span v-if="activeTab === 'vehicle'">{{ activeCenterLabel }}</span>
                    </div>
                </div>
                <div class="bus-basic__legend">
                    <div v-for="item in activePieData" :key="item.name" class="bus-basic__legend-item">
                        <i class="bus-basic__legend-dot" :style="{ background: item.color }" />
                        <span class="bus-basic__legend-name">{{ item.name }}</span>
                        <span class="bus-basic__legend-value">{{ item.value }}</span>
                        <span class="bus-basic__legend-percent">{{ item.percent }}%</span>
                    </div>
                </div>
            </div>
        </template>
    </div>
</template>

<script>
import { ScreenSegmenter } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart.vue'
import EChartMixin from '@/views/screen/mixins/echarts'
import { buildLineFlowOption } from './BusLineFlow'
import busIconImg from '@/assets/page-three/图标.png'
import cardBgImg from '@/assets/page-three/背景.png'
import { countSubjects, display, topicState } from '../../../travel/topic'

// 运力分段器展示配置（数值由接口提供）
const TABS = [
    { key: 'enterprise', label: '企业数', value: '4', unit: '家' },
    { key: 'vehicle', label: '车辆数', value: '1000', unit: '辆' },
    { key: 'staff', label: '从业人员', value: '2000', unit: '人' },
    { key: 'line', label: '线路数', value: '520', unit: '条' }
]

// 从业人员统计项（演示数值，待接口接入后替换）
const STAFF_CARDS = [
    { name: '驾驶员', value: '1,500', unit: '人', color: '#2D87FF', icon: 'driver' },
    { name: '其他人员', value: '500', unit: '公里', color: '#22C4A3', icon: 'other' }
]
const STAFF_FLOW_DATA = [220, 180, 240, 220, 250, 290, 270, 250, 245]

// 车辆统计项（演示数值，待接口接入后替换）
const VEHICLE_CARDS = [
    { name: '新能源', value: 552, unit: '辆', color: '#2D87FF', icon: 'electric' },
    { name: '柴油车', value: 448, unit: '辆', color: '#4B93F5', icon: 'diesel' }
]
// 扇区占比按设计稿 17.8% / 82.2%，展示值仍为真实车辆数
const VEHICLE_PIE_DATA = [
    { name: '新能源', value: 552, ratioValue: 178, percent: '17.8', color: '#8DB8F5' },
    { name: '柴油车', value: 448, ratioValue: 822, percent: '82.2', color: '#2D87FF' }
]

// 线路统计项（演示数值，待接口接入后替换）
const LINE_CARDS = [
    { name: '公交站 / 场站', value: '2000/2000', unit: '', color: '#2D87FF', icon: 'station' },
    { name: '运营里程', value: '26059', unit: '公里', color: '#22C4A3', icon: 'mileage' },
    { name: '线路总长度', value: '1000', unit: '公里', color: '#2D87FF', icon: 'length' },
    { name: '非直线系数', value: '1.6', unit: '', color: '#7C5CFF', icon: 'factor' }
]
const LINE_PIE_DATA = [
    { name: '城市线路', value: 820, ratioValue: 552, percent: '55.2', color: '#2D87FF' },
    { name: '农村线路', value: 1802, ratioValue: 301, percent: '30.1', color: '#8DB8F5' },
    { name: '山区线路', value: 602, ratioValue: 90, percent: '9.0', color: '#22C4A3' }
]

// 企业卡片演示数据；颜色与 3D 饼图扇区一致
const CARDS = [
    { name: '市公交集团', value: 520, unit: '辆', district: '海曙', color: '#2D87FF' },
    { name: '镇海公交', value: 200, unit: '辆', district: '镇海', color: '#7C5CFF' },
    { name: '北仑公交', value: 180, unit: '辆', district: '北仑', color: '#4B93F5' },
    { name: '鄞州公交', value: 100, unit: '辆', district: '鄞州', color: '#2FBF9B' }
]

// 客位数占比演示数据（数值与百分比取自设计稿）
const PIE_DATA = [
    { name: '市公交集团', value: 520, percent: '55.2', color: '#2D87FF' },
    { name: '镇海公交', value: 200, percent: '30.1', color: '#7C5CFF' },
    { name: '北仑公交', value: 180, percent: '9.0', color: '#4B93F5' },
    { name: '鄞州公交', value: 100, percent: '5.7', color: '#2FBF9B' }
]

export default {
    name: 'BusBasic',
    components: { ScreenSegmenter, Pie3DChart },
    mixins: [EChartMixin],
    data() {
        return {
            busIconImg,
            cardBgImg,
            activeTab: 'enterprise',
            lineDimension: 'area'
        }
    },
    computed: {
        busData() {
            return topicState.bus
        },
        tabValues() {
            const overview = this.busData.overview || {}
            return {
                enterprise: display(overview.enterpriseCount),
                vehicle: display(overview.vehicleCount),
                staff: display(countSubjects('practitioner') || overview.practitionerCount),
                line: display(overview.lineCount)
            }
        },
        staffCards() {
            const staff = this.busData.subjects.filter(row => (row.subjectType || row.type) === 'practitioner')
            const driver = staff.filter(row => ['driver', '驾驶员'].indexOf(row.staffType || row.position || row.role) >= 0)
            return STAFF_CARDS.map((item, index) => ({
                ...item,
                value: display((index === 0 ? driver : staff.filter(row => ['driver', '驾驶员'].indexOf(row.staffType || row.position || row.role) < 0)).length)
            }))
        },
        enterpriseCards() {
            const enterprises = this.busData.subjects.filter(row => (row.subjectType || row.type) === 'enterprise').slice(0, CARDS.length)
            return CARDS.map((item, index) => {
                const row = enterprises[index]
                return row
                    ? {
                        ...item,
                        name: row.name || row.enterpriseName || item.name,
                        district: row.districtName || row.regionName || row.district || item.district,
                        value: display(row.vehicleCount !== undefined ? row.vehicleCount : row.count)
                    }
                    : { ...item, value: '0' }
            })
        },
        vehicleCards() {
            const vehicles = this.busData.subjects.filter(row => (row.subjectType || row.type) === 'vehicle')
            const isNewEnergy = row => ['new_energy', 'newEnergy', 'electric', '新能源', '纯电'].indexOf(row.energyType || row.energy || row.fuelType) >= 0
            return VEHICLE_CARDS.map((item, index) => ({
                ...item,
                value: index === 0 ? vehicles.filter(isNewEnergy).length : vehicles.filter(row => !isNewEnergy(row)).length
            }))
        },
        lineCards() {
            const overview = this.busData.overview || {}
            return LINE_CARDS.map((item, index) => ({
                ...item,
                value: display([
                    overview.stationCount,
                    overview.lineMileage,
                    overview.lineCount,
                    undefined
                ][index])
            }))
        },
        linePieData() {
            const lines = this.busData.lines || []
            return LINE_PIE_DATA.map((item, index) => {
                const code = ['urban', 'city', '城市公交', 'rural', '农村', 'mountain', '山区'][index]
                const value = lines.filter(row => String(row.lineType || row.type || '').toLowerCase() === String(code).toLowerCase()).length
                return { ...item, value, percent: '0.0' }
            })
        },
        segmenterOptions() {
            return TABS.map(tab => ({
                value: tab.key,
                label: '',
                icon: 'custom',
                displayLabel: tab.label,
                displayValue: this.tabValues[tab.key],
                unit: tab.unit
            }))
        },
        activeCards() {
            return this.activeTab === 'vehicle' ? this.vehicleCards : this.enterpriseCards
        },
        activePieData() {
            if (this.activeTab === 'vehicle') return this.vehicleCards.map((item, index) => ({ ...VEHICLE_PIE_DATA[index], value: item.value, percent: '0.0' }))
            const values = this.enterpriseCards.map(item => Number(String(item.value).replace(/,/g, '')) || 0)
            const total = values.reduce((sum, value) => sum + value, 0)
            return this.enterpriseCards.map((item, index) => ({
                ...PIE_DATA[index],
                name: item.name,
                value: values[index],
                percent: total ? (values[index] / total * 100).toFixed(1) : '0.0'
            }))
        },
        activePieUnit() {
            return '辆'
        },
        activeCenterTotal() {
            return display(this.activePieData.reduce((sum, item) => sum + (Number(item.value) || 0), 0))
        },
        activeCenterLabel() {
            return this.activeTab === 'vehicle' ? '合计' : '客位数/个'
        },
        staffFlowData() {
            return STAFF_FLOW_DATA.map(() => 0)
        }
    },
    watch: {
        activeTab(value) {
            if (value === 'staff') {
                this.initStaffChart()
            } else {
                this.destroyChart()
            }
        }
    },
    mounted() {
        if (this.activeTab === 'staff') this.initStaffChart()
    },
    methods: {
        initStaffChart() {
            this.$nextTick(() => {
                this.initChartScheduled(this.$refs.staffChart, () => this.renderStaffChart())
            })
        },
        renderStaffChart() {
            if (this.chart) {
                this.chart.setOption(buildLineFlowOption('time', this.staffFlowData, '从业人员', '人'), true)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.bus-basic {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

// 顶部运力分段器（样式参考货运车船在线左侧顶部分段器）
.bus-basic__tabs {
    flex: 0 0 auto;

    ::v-deep .screen-segmenter.is-screen .el-segmenter {
        height: 56px;
        padding: 0;
        gap: 8px;
        background: transparent;
    }

    ::v-deep .screen-segmenter.is-screen .el-segmenter__item {
        height: 100%;
        padding: 0;
        border: 1px solid rgba(255, 255, 255, 0.92);
        border-radius: 7px;
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.55) 100%);
        box-shadow: inset 0 1px 0 0 #fff, 0 1px 2px 0 rgba(40, 80, 150, 0.07);
        overflow: hidden;
    }

    ::v-deep .screen-segmenter.is-screen .el-segmenter__item.is-active {
        border-color: rgba(255, 255, 255, 0.5);
        background: linear-gradient(180deg, #6A9DFF 0%, #2D87FF 100%);
        box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.45),
            0 8px 16px -8px rgba(45, 135, 255, 0.72),
            0 2px 0 0 #2D87FF;
    }

    ::v-deep .screen-segmenter.is-screen .el-segmenter__slider {
        opacity: 0 !important;
    }
}

.bus-basic__tab {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    width: 100%;
    height: 100%;
    padding: 6px 8px;
    text-align: center;

    &.is-active {
        .bus-basic__tab-label {
            color: rgba(255, 255, 255, 0.9);
        }

        .bus-basic__tab-value {
            color: $--color-white;

            em {
                color: rgba(255, 255, 255, 0.86);
            }
        }
    }
}

.bus-basic__tab-label {
    font-size: 12px;
    font-weight: 500;
    color: $screen-title-color;
    white-space: nowrap;
    line-height: 1.2;
}

.bus-basic__tab-value {
    font-size: 18px;
    font-weight: 700;
    line-height: 1;
    color: $screen-blue;
    white-space: nowrap;

    em {
        margin-left: 2px;
        font-size: 11px;
        font-style: normal;
        font-weight: 400;
        color: $screen-value-color;
    }
}

// 从业人员统计项：统计卡 + 趋势图
.bus-basic__staff-cards {
    flex: 0 0 auto;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
}

.bus-basic__staff-card {
    box-sizing: border-box;
    height: 58px;
    padding: 9px 12px;
    background-color: transparent;
    background-repeat: no-repeat;
    background-size: 100% 100%;
    background-position: center;
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
}

.bus-basic__staff-icon {
    flex: 0 0 auto;
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.bus-basic__staff-info {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
}

.bus-basic__staff-name {
    font-size: 13px;
    font-weight: 600;
    color: #1b3a63;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.bus-basic__staff-value {
    font-size: 18px;
    font-weight: 700;
    line-height: 1;
    color: #1b3a63;
    white-space: nowrap;

    em {
        margin-left: 2px;
        font-size: 12px;
        font-style: normal;
        font-weight: 400;
        color: #5681a3;
    }
}

.bus-basic__line-chart {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.bus-basic__line-chart-head {
    flex: 0 0 auto;
    display: flex;
    justify-content: flex-end;
}

.bus-basic__line-select {
    width: 104px;
}

.bus-basic__staff-chart {
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden;
}

// 企业卡片 2×2
.bus-basic__cards {
    flex: 0 0 auto;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
}

.bus-basic__card {
    position: relative;
    height: 64px;
    padding: 10px 12px;
    background-color: transparent;
    background-repeat: no-repeat;
    background-size: 100% 100%;
    background-position: center;
    display: flex;
    align-items: center;
    gap: 10px;
}

.bus-basic__card-icon {
    flex: 0 0 auto;
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
        width: 22px;
        height: 22px;
        display: block;
    }
}

.bus-basic__card-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    flex: 1;
}

.bus-basic__card-name {
    font-size: 13px;
    font-weight: 600;
    color: #1b3a63;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    padding-right: 48px;
}

.bus-basic__card-value {
    font-size: 17px;
    font-weight: 700;
    line-height: 1;
    color: #1b3a63;

    em {
        margin-left: 2px;
        font-size: 11px;
        font-style: normal;
        font-weight: 400;
        color: #5681a3;
    }
}

.bus-basic__card-district {
    position: absolute;
    top: 6px;
    right: 10px;
    font-size: 12px;
    color: #8ba2c3;
}

// 3D 环形图 + 图例
.bus-basic__chart {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    align-items: stretch;
    gap: 8px;

    &--enterprise {
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;

        .bus-basic__legend {
            width: 100%;
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            column-gap: 18px;
            row-gap: 8px;
        }
    }
}

.bus-basic__pie {
    flex: 1 1 auto;
    min-width: 0;
    position: relative;

    &--enterprise {
        flex: 0 1 190px;
        width: 100%;
        max-height: 190px;
    }
}

.bus-basic__pie-center {
    position: absolute;
    left: 50%;
    top: 44%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    pointer-events: none;
    white-space: nowrap;

    strong {
        font-size: 22px;
        font-weight: 700;
        color: #163e6b;
        line-height: 1;
    }

    span {
        font-size: 12px;
        color: #5681a3;
    }
}

.bus-basic__legend {
    flex: 0 0 auto;
    width: 168px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 10px;
}

.bus-basic__legend-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
}

.bus-basic__legend-dot {
    flex: 0 0 auto;
    width: 8px;
    height: 8px;
    border-radius: 50%;
}

.bus-basic__legend-name {
    flex: 1 1 auto;
    color: #3e5274;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.bus-basic__legend-value {
    color: #1b3a63;
    font-weight: 700;
}

.bus-basic__legend-percent {
    color: #8ba2c3;
    min-width: 40px;
    text-align: right;
}
</style>
