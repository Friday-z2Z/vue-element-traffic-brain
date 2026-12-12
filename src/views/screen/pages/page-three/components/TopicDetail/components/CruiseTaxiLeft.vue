<template>
    <ScreenPanel fill>
        <div class="cruise-taxi-left">
            <!-- 顶部筛选：地市 / 企业 / 日期类型（日周月）/ 时间（随日期类型变动） -->
            <div class="cruise-taxi-left__filters">
                <el-select v-model="city" size="mini" popper-class="screen-select-dropdown" class="cruise-taxi-left__select">
                    <el-option v-for="item in regionOptions" :key="item.code" :label="item.name" :value="item.code" />
                </el-select>
                <el-select v-model="company" size="mini" popper-class="screen-select-dropdown" class="cruise-taxi-left__select">
                    <el-option v-for="item in enterpriseOptions" :key="item.value" :label="item.label" :value="item.value" />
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
                    :type="dateType === 'day' ? 'date' : dateType"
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
                            <span class="cruise-taxi-left__legend-percent">{{ item.percent === null ? '-' : item.percent + '%' }}</span>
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
        <CompanyListDialog :visible.sync="companyDialogVisible" topic="taxi" @detail="handleCompanyDetail" />
        <CompanyDetailDialog :visible.sync="companyDetailVisible" topic="taxi" :company="detailCompany" />
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule } from '@/views/screen/components'
import Pie3DChart from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/Pie3DChart'
import BarGrowInMixin from '@/views/screen/mixins/barGrowIn'
import CompanyListDialog from './CompanyListDialog'
import CompanyDetailDialog from './CompanyDetailDialog'
import { getTopicPanelOverview, pickValue } from '@/api/screen/travel-topics'
import TopicFilterMixin from './taxiTopicMixin'
import emptyCarImg from '@/assets/page-three/empty-car.png'
import heavyVehicleImg from '@/assets/page-three/heavy-vehicle.png'
import missionVehicleImg from '@/assets/page-three/mission-vehicle.png'
import turnOffImg from '@/assets/page-three/turn-off.png'

// 筛选下拉：地市来自区县字典（/v1/shared/regions/tree，传 regionCode），企业清单来自专题对象接口
const dateTypeOptions = [
    { label: '日', value: 'day' },
    { label: '周', value: 'week' },
    { label: '月', value: 'month' }
]

// 能源分布维度 → 图例行（顺序与原型一致），数量取 energy、占比取 energyShare
const ENERGY_ROWS = [
    { dimension: 'electric', name: '纯电', color: '#2D87FF' },
    { dimension: 'hybrid', name: '混动', color: '#00B578' },
    { dimension: 'gasoline', name: '汽油', color: '#8A5CF6' },
    { dimension: 'dualFuel', name: '双燃料', color: '#2FBF9B' },
    { dimension: 'other', name: '其他', color: '#7FA9F5' }
]

// 出车数（实时）状态卡：数量取 fleet + dimension
const FLEET_CARDS = [
    { dimension: 'empty', label: '空车', img: emptyCarImg },
    { dimension: 'occupied', label: '重车', img: heavyVehicleImg },
    { dimension: 'task', label: '任务车', img: missionVehicleImg },
    { dimension: 'ignitionOff', label: '熄火', img: turnOffImg }
]

// 日期类型 → 时间筛选的展示与取值格式（周为原生 Date，其余为字符串；默认当前日期）
const TIME_FORMATS = {
    day: { format: 'yyyy-MM-dd', valueFormat: 'yyyy-MM-dd' },
    week: { format: 'yyyy 第 WW 周', valueFormat: '' },
    month: { format: 'yyyy-MM', valueFormat: 'yyyy-MM' }
}
const defaultTimeValue = type => {
    const now = new Date()
    if (type === 'month') return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    if (type === 'week') return now
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

// 巡游出租车专题·左侧：基础运力分析（§4 capacity/overview）+ 驾驶员及企业排名（§5 ranking/overview）；
// 驾驶员排名 top3 橙/红/绿、其余蓝；单接口失败时对应指标置空，不影响整页渲染
export default {
    name: 'CruiseTaxiLeft',
    components: { ScreenPanel, ScreenModule, Pie3DChart, CompanyListDialog, CompanyDetailDialog },
    mixins: [BarGrowInMixin, TopicFilterMixin],
    data() {
        return {
            companyDialogVisible: false,
            companyDetailVisible: false,
            detailCompany: null,
            dateTypeOptions,
            city: '',
            company: '',
            dateType: 'month',
            timeValue: defaultTimeValue('month'),
            vehicleTypeRows: ENERGY_ROWS.map(row => ({ ...row, value: null, percent: null })),
            capacityTotal: null,
            companyTotal: null,
            tripCards: FLEET_CARDS.map(card => ({ ...card, value: null })),
            tripOutCount: null,
            tripOnline: null,
            drivers: [],
            driverTotal: null
        }
    },
    computed: {
        pieData() {
            return this.vehicleTypeRows.map(item => ({
                name: item.name,
                value: item.value === null ? 0 : item.value,
                color: item.color
            }))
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
        // 筛选条件签名：任一变化后重新请求
        queryKey() {
            const time = this.timeValue instanceof Date ? this.timeValue.getTime() : this.timeValue
            return [this.city, this.company, this.dateType, time].join('|')
        },
        rankedDrivers() {
            const max = Math.max(...this.drivers.map(item => item.value), 0)
            return this.drivers.map(item => ({
                ...item,
                barWidth: max ? Math.round((item.value / max) * 78) : 0
            }))
        }
    },
    watch: {
        // 切换日期类型时重置时间值（日/月为字符串，周为 Date）
        dateType(type) {
            this.timeValue = defaultTimeValue(type)
        },
        queryKey: {
            immediate: true,
            handler() {
                this.fetchCapacity()
                this.fetchRanking()
            }
        }
    },
    created() {
        this.loadRegionOptions()
        this.loadEnterpriseOptions('taxi')
    },
    methods: {
        // null 显示为「—」，0 正常显示
        formatNumber(value) {
            return value === null || value === undefined ? '-' : Number(value).toLocaleString('en-US')
        },
        // §4 基础运力分析：企业总数 / 车辆总数 / 能源分布 / 出车状态
        async fetchCapacity() {
            const params = this.buildQueryParams(this)
            try {
                const res = await getTopicPanelOverview('taxi', 'capacity', { ...params, pageSize: 100 })
                const list = (res && res.data && res.data.list) || []
                this.companyTotal = pickValue(list, 'companies', 'total')
                this.capacityTotal = pickValue(list, 'vehicles', 'total')
                this.vehicleTypeRows = ENERGY_ROWS.map(row => {
                    const value = pickValue(list, 'energy', row.dimension)
                    let percent = pickValue(list, 'energyShare', row.dimension)
                    // 占比缺失时按数量/车辆总数计算
                    if (percent === null && value !== null && this.capacityTotal) {
                        percent = Math.round((value / this.capacityTotal) * 100)
                    }
                    return { ...row, value, percent }
                })
                this.tripCards = FLEET_CARDS.map(card => ({ ...card, value: pickValue(list, 'fleet', card.dimension) }))
                this.tripOutCount = pickValue(list, 'fleet', 'dispatched')
                this.tripOnline = pickValue(list, 'fleet', 'fleetTotal')
            } catch (e) {
                // 请求失败保持空值
            }
        },
        // §5 驾驶员及企业排名：驾驶员总数 + 企业驾驶员排行（按 sequenceNo 排序）
        async fetchRanking() {
            const params = this.buildQueryParams(this)
            try {
                const res = await getTopicPanelOverview('taxi', 'ranking', { ...params, pageSize: 100 })
                const list = (res && res.data && res.data.list) || []
                this.driverTotal = pickValue(list, 'drivers')
                const tones = ['orange', 'red', 'green']
                this.drivers = list
                    .filter(item => item.series === 'driverRank')
                    .sort((a, b) => (a.sequenceNo || 0) - (b.sequenceNo || 0))
                    .map((item, index) => ({
                        name: item.dimension || item.name,
                        value: item.value,
                        tone: tones[index] || 'blue'
                    }))
            } catch (e) {
                // 请求失败保持空值
            }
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
