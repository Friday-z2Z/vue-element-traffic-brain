<template>
    <ScreenPanel fill>
        <div class="cruise-taxi-left">
            <!-- 顶部筛选：地市 / 企业 / 日期类型（日周月）/ 时间（随日期类型变动） -->
            <div class="cruise-taxi-left__filters">
                <el-select v-model="city" size="mini" popper-class="screen-select-dropdown" class="cruise-taxi-left__select">
                    <el-option v-for="item in cityOptions" :key="item" :label="item" :value="item" />
                </el-select>
                <el-select v-model="company" size="mini" popper-class="screen-select-dropdown" class="cruise-taxi-left__select">
                    <el-option v-for="item in companyOptions" :key="item" :label="item" :value="item" />
                </el-select>
                <el-select
                    v-model="dateType"
                    size="mini"
                    popper-class="screen-select-dropdown"
                    class="cruise-taxi-left__select cruise-taxi-left__select--date-type"
                >
                    <el-option v-for="item in dateTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <el-date-picker
                    v-model="timeValue"
                    :type="dateType"
                    :format="timeFormat"
                    :value-format="timeValueFormat"
                    :clearable="false"
                    :editable="false"
                    :picker-options="pickerOptions"
                    popper-class="screen-select-dropdown"
                    size="mini"
                    class="cruise-taxi-left__date"
                />
            </div>

            <!-- 基础运力分析：车辆类型饼图 + 出车数四卡 -->
            <ScreenModule title="基础运力分析" gap="8px" class="cruise-taxi-left__capacity">
                <template #extra>
                    <span class="cruise-taxi-left__head-note">企业总数 <strong class="cruise-taxi-left__total-link" @click="companyDialogVisible = true">{{ formatNumber(companyTotal) }}</strong> 家</span>
                </template>

                <div class="cruise-taxi-left__pie">
                    <div class="cruise-taxi-left__chart-wrap">
                        <Pie3DChart :data="pieData" :distance="100" unit="" />
                        <div class="cruise-taxi-left__center">
                            <strong>{{ formatNumber(capacityTotal) }}</strong>
                            <span>车辆类型占比</span>
                        </div>
                    </div>
                    <ul class="cruise-taxi-left__legend">
                        <li v-for="item in vehicleTypeRows" :key="item.name">
                            <i class="cruise-taxi-left__dot" :style="{ backgroundColor: item.color }" />
                            <span class="cruise-taxi-left__legend-name">{{ item.name }}</span>
                            <em>{{ formatNumber(item.value) }}辆</em>
                            <span class="cruise-taxi-left__legend-percent">{{ item.percent }}%</span>
                        </li>
                    </ul>
                </div>

                <div class="cruise-taxi-left__trip-head">
                    <span class="cruise-taxi-left__trip-title">
                        <i class="cruise-taxi-left__trip-bullet" />出车数（实时）
                    </span>
                    <span class="cruise-taxi-left__trip-total">
                        {{ formatNumber(tripOutCount) }}/{{ formatNumber(tripOnline) }}辆
                    </span>
                </div>
                <div class="cruise-taxi-left__trip-grid">
                    <div v-for="card in tripCards" :key="card.key" class="cruise-taxi-left__trip-card">
                        <img class="cruise-taxi-left__trip-img" :src="card.img" alt="">
                        <div class="cruise-taxi-left__trip-info">
                            <span class="cruise-taxi-left__trip-label">{{ card.label }}</span>
                            <span class="cruise-taxi-left__trip-value">
                                {{ formatNumber(card.value) }}<em>辆</em>
                            </span>
                        </div>
                    </div>
                </div>
            </ScreenModule>

            <!-- 驾驶员：企业排名条形列表（样式参考企业预警数量分析） -->
            <ScreenModule title="驾驶员" gap="8px" fill class="cruise-taxi-left__drivers">
                <template #extra>
                    <span class="cruise-taxi-left__head-note"><strong>{{ formatNumber(driverTotal) }}</strong> 人</span>
                </template>

                <el-scrollbar class="cruise-taxi-left__scroll" wrap-class="scrollbar-wrapper">
                    <ul class="cruise-taxi-left__list">
                        <li
                            v-for="(item, index) in rankedDrivers"
                            :key="index"
                            :class="['cruise-taxi-left__row', `is-${item.tone}`]"
                        >
                            <span class="cruise-taxi-left__rank">{{ index + 1 }}</span>
                            <span class="cruise-taxi-left__name">{{ item.name }}</span>
                            <span class="cruise-taxi-left__track">
                                <i :style="barGrowStyle(item.barWidth, index)" />
                            </span>
                        </li>
                    </ul>
                </el-scrollbar>
            </ScreenModule>
        </div>
        <!-- 企业列表弹窗：点击企业总数打开（巡游/网约出租车公共）；详情弹窗渲染在列表弹窗同级，避免嵌套遮挡 -->
        <CompanyListDialog :visible.sync="companyDialogVisible" @detail="handleCompanyDetail" />
        <CompanyDetailDialog :visible.sync="companyDetailVisible" :company="detailCompany" />
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import CompanyListDialog from './CompanyListDialog'
import CompanyDetailDialog from './CompanyDetailDialog'
import emptyCarImg from '@/assets/page-three/empty-car.png'
import heavyVehicleImg from '@/assets/page-three/heavy-vehicle.png'
import missionVehicleImg from '@/assets/page-three/mission-vehicle.png'
import turnOffImg from '@/assets/page-three/turn-off.png'

// 筛选下拉 mock（待接口确认后替换）
const cityOptions = ['全大市', '海曙区', '鄞州区', '慈溪市', '余姚市', '北仑区', '镇海区', '奉化区', '宁海县', '江北区', '象山县']
const companyOptions = ['所有企业', '宁波中北', '宁波大众', '宁波甬江', '宁波淮城', '宁波明州', '宁波万里', '宁波友谊', '宁波环球', '宁波长城', '宁波东方']
const dateTypeOptions = [
    { label: '日', value: 'day' },
    { label: '周', value: 'week' },
    { label: '月', value: 'month' }
]

// 车辆类型占比 mock（合计 9,348，与原型一致）
const vehicleTypeRows = [
    { name: '纯电', value: 5141, percent: 55, color: '#2D87FF' },
    { name: '混动', value: 1402, percent: 15, color: '#00B578' },
    { name: '汽油', value: 2057, percent: 22, color: '#8A5CF6' },
    { name: '双燃料', value: 467, percent: 5, color: '#2FBF9B' },
    { name: '其他', value: 280, percent: 3, color: '#7FA9F5' }
]
const capacityTotal = 9348

// 出车数（实时）mock：四项合计 3674，在线 10148
const tripCards = [
    { key: 'empty', label: '空车', value: 1543, img: emptyCarImg },
    { key: 'heavy', label: '重车', value: 1139, img: heavyVehicleImg },
    { key: 'mission', label: '任务车', value: 625, img: missionVehicleImg },
    { key: 'off', label: '熄火', value: 367, img: turnOffImg }
]
const tripOnline = 10148

// 驾驶员企业排名 mock（top3 橙/红/绿，其余蓝）
const drivers = [
    { name: '宁波中北', value: 520, tone: 'orange' },
    { name: '宁波大众', value: 486, tone: 'red' },
    { name: '宁波甬江', value: 452, tone: 'green' },
    { name: '宁波淮城', value: 418, tone: 'blue' },
    { name: '宁波明州', value: 396, tone: 'blue' },
    { name: '宁波万里', value: 372, tone: 'blue' },
    { name: '宁波友谊', value: 349, tone: 'blue' },
    { name: '宁波环球', value: 321, tone: 'blue' },
    { name: '宁波长城', value: 298, tone: 'blue' },
    { name: '宁波东方', value: 266, tone: 'blue' },
    { name: '宁波中北', value: 240, tone: 'blue' },
    { name: '宁波大众', value: 214, tone: 'blue' }
]
const driverTotal = 2092

// 日期类型 → 时间筛选的展示与取值格式（周为原生 Date，其余为字符串）
const TIME_FORMATS = {
    day: { format: 'yyyy-MM-dd', valueFormat: 'yyyy-MM-dd', value: '2026-09-30' },
    week: { format: 'yyyy 第 WW 周', valueFormat: '', value: new Date(2026, 8, 30) },
    month: { format: 'yyyy-MM', valueFormat: 'yyyy-MM', value: '2026-09' }
}

// 巡游出租车专题·左侧：按原型搭建三段布局（筛选条件 / 基础运力分析 / 驾驶员），
// 全部为静态 mock 骨架，无接口请求，待接口确认后替换数据源
export default {
    name: 'CruiseTaxiLeft',
    components: { ScreenPanel, ScreenModule, Pie3DChart, CompanyListDialog, CompanyDetailDialog },
    mixins: [BarGrowInMixin],
    data() {
        return {
            companyDialogVisible: false,
            companyDetailVisible: false,
            detailCompany: null,
            cityOptions,
            companyOptions,
            dateTypeOptions,
            city: '全大市',
            company: '所有企业',
            dateType: 'day',
            timeValue: TIME_FORMATS.day.value,
            vehicleTypeRows,
            capacityTotal,
            companyTotal: 47,
            tripCards,
            tripOnline,
            drivers,
            driverTotal
        }
    },
    computed: {
        pieData() {
            return this.vehicleTypeRows.map(item => ({
                name: item.name,
                value: item.value,
                color: item.color
            }))
        },
        tripOutCount() {
            return this.tripCards.reduce((sum, card) => sum + card.value, 0)
        },
        timeFormat() {
            return TIME_FORMATS[this.dateType].format
        },
        timeValueFormat() {
            return TIME_FORMATS[this.dateType].valueFormat
        },
        pickerOptions() {
            // 与大屏统一口径一致：未来时间不可选
            return {
                disabledDate: date => Boolean(date && date.getTime() > Date.now())
            }
        },
        rankedDrivers() {
            const max = Math.max(...this.drivers.map(item => item.value))
            return this.drivers.map(item => ({
                ...item,
                barWidth: Math.round((item.value / max) * 78)
            }))
        }
    },
    watch: {
    // 切换日期类型时重置时间值（日/月为字符串，周为 Date）
        dateType(type) {
            this.timeValue = TIME_FORMATS[type].value
        }
    },
    methods: {
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        },
        // 企业列表中点击企业名称 → 打开企业详情弹窗
        handleCompanyDetail(row) {
            this.detailCompany = row
            this.companyDetailVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './cruiseTaxiLeft.scss';
</style>
