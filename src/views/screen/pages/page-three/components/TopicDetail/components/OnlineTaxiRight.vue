<template>
    <ScreenPanel title="运行分析" mode="sub" fill>
        <div class="online-taxi-right">
            <!-- 顶部筛选：月/日（默认月）+ 时间（随类型变动）+ 企业 -->
            <div class="online-taxi-right__filters">
                <el-select
                    v-model="dateType"
                    size="mini"
                    popper-class="screen-select-dropdown"
                    class="online-taxi-right__select online-taxi-right__select--date-type"
                >
                    <el-option label="月" value="month" />
                    <el-option label="日" value="day" />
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
                    class="online-taxi-right__date"
                />
                <el-select
                    v-model="company"
                    size="mini"
                    popper-class="screen-select-dropdown"
                    class="online-taxi-right__select"
                >
                    <el-option v-for="item in enterpriseOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
            </div>

            <!-- 订单量：柱状图 -->
            <ScreenModule title="订单量" gap="8px" fill class="online-taxi-right__module">
                <template #extra>
                    <span class="online-taxi-right__head-note">总量 <strong>{{ formatNumber(orderTotal) }}</strong> 单</span>
                </template>
                <EnterpriseCylinderBar
                    class="online-taxi-right__chart"
                    :names="orderDays"
                    :series="orderSeries"
                    :max="orderAxis.max"
                    :interval="orderAxis.step"
                    :show-legend="false"
                />
            </ScreenModule>

            <!-- 里程：总计/统计卡 + 面积折线图 -->
            <ScreenModule title="里程" gap="8px" fill class="online-taxi-right__module">
                <div class="online-taxi-right__stats">
                    <div class="online-taxi-right__total is-blue">
                        <span class="online-taxi-right__total-label">总里程</span>
                        <span class="online-taxi-right__total-value">
                            {{ formatNumber(mileageTotal) }}<em>公里</em>
                        </span>
                    </div>
                    <div v-for="item in mileageStats" :key="item.label" class="online-taxi-right__stat">
                        <span class="online-taxi-right__stat-label">{{ item.label }}</span>
                        <span class="online-taxi-right__stat-value">
                            {{ item.value }}<em>{{ item.unit }}</em>
                        </span>
                        <span class="online-taxi-right__stat-trend">
                            <template v-if="item.trend !== null">
                                <i :class="item.trend < 0 ? 'el-icon-bottom' : 'el-icon-top'" />{{ item.trend }}%
                            </template>
                            <template v-else>—</template>
                        </span>
                    </div>
                </div>
                <CruiseTaxiAreaChart
                    class="online-taxi-right__chart"
                    name="里程"
                    :values="mileageValues"
                    :labels="mileageLabels"
                    line-color="#2D87FF"
                    dark-color="#1B63D9"
                    area-from="rgba(45, 135, 255, 0.55)"
                    area-to="rgba(45, 135, 255, 0.04)"
                />
            </ScreenModule>

            <!-- 营收：总计/统计卡 + 面积折线图 -->
            <ScreenModule title="营收" gap="8px" fill class="online-taxi-right__module">
                <div class="online-taxi-right__stats">
                    <div class="online-taxi-right__total is-orange">
                        <span class="online-taxi-right__total-label">总营收</span>
                        <span class="online-taxi-right__total-value">
                            {{ formatNumber(revenueTotal) }}<em>元</em>
                        </span>
                    </div>
                    <div v-for="item in revenueStats" :key="item.label" class="online-taxi-right__stat">
                        <span class="online-taxi-right__stat-label">{{ item.label }}</span>
                        <span class="online-taxi-right__stat-value">
                            {{ item.value }}<em>{{ item.unit }}</em>
                        </span>
                        <span class="online-taxi-right__stat-trend">
                            <template v-if="item.trend !== null">
                                <i :class="item.trend < 0 ? 'el-icon-bottom' : 'el-icon-top'" />{{ item.trend }}%
                            </template>
                            <template v-else>—</template>
                        </span>
                    </div>
                </div>
                <CruiseTaxiAreaChart
                    class="online-taxi-right__chart"
                    name="营收"
                    :values="revenueValues"
                    :labels="revenueLabels"
                    line-color="#FF8A3D"
                    dark-color="#E06A1C"
                    area-from="rgba(255, 138, 61, 0.55)"
                    area-to="rgba(255, 138, 61, 0.04)"
                />
            </ScreenModule>
        </div>
    </ScreenPanel>
</template>

<script>
import { ScreenPanel, ScreenModule } from '@/views/screen/components'
import EnterpriseCylinderBar from '@/views/screen/pages/page-four/components/EnterpriseCylinderBar'
import CruiseTaxiAreaChart from './CruiseTaxiAreaChart'
import { getTopicPanelOverview, pickValue, pickSeries } from '@/api/screen/travel-topics'
import TopicFilterMixin from './taxiTopicMixin'

// 里程统计卡：数值取 operating/empty/perVehicle（§12）；变化率接口未定义，取
// operatingChangeRate 等扩展 series，未返回时显示「—」；「单均」对应 empty 口径
const MILEAGE_STATS = [
    { label: '日均运营', key: 'operating' },
    { label: '单均', key: 'empty' },
    { label: '车百公里', key: 'perVehicle' }
]

// 营收统计卡：数值取 per100km/perOrder/perVehicleDay，变化率取对应编码 + ChangeRate（§13）
const REVENUE_STATS = [
    { label: '百公里营收', key: 'per100km' },
    { label: '日均订单收入', key: 'perOrder' },
    { label: '单车日均', key: 'perVehicleDay' }
]

// 月/日两种时间类型的展示与取值格式（默认当前月）
const TIME_FORMATS = {
    month: { format: 'yyyy-MM', valueFormat: 'yyyy-MM' },
    day: { format: 'yyyy-MM-dd', valueFormat: 'yyyy-MM-dd' }
}
const defaultTimeValue = type => {
    const now = new Date()
    if (type === 'month') return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

// 网约出租车专题·右侧：订单量（§11）/ 里程（§12）/ 营收（§13），
// 订单与营收趋势取 trend / totalTrend 的 recordDate 序列，缺失指标显示「—」
export default {
    name: 'OnlineTaxiRight',
    components: { ScreenPanel, ScreenModule, EnterpriseCylinderBar, CruiseTaxiAreaChart },
    mixins: [TopicFilterMixin],
    data() {
        return {
            dateType: 'month',
            timeValue: defaultTimeValue('month'),
            company: '',
            orderTrend: [],
            orderTotal: null,
            mileageTrend: [],
            mileageTotal: null,
            mileageStats: MILEAGE_STATS.map(item => ({ ...item, value: null, unit: '公里', trend: null })),
            revenueTrend: [],
            revenueTotal: null,
            revenueStats: REVENUE_STATS.map(item => ({ ...item, value: null, unit: '元', trend: null }))
        }
    },
    computed: {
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
            return [this.company, this.dateType, time].join('|')
        },
        orderDays() {
            return this.orderTrend.map(item => item.label)
        },
        orderCounts() {
            return this.orderTrend.map(item => item.value)
        },
        orderSeries() {
            return [{ name: '订单量', data: this.orderCounts, color: '#2D87FF' }]
        },
        // 订单量纵轴按数据自适应：4 等分向上取整
        orderAxis() {
            const step = Math.max(Math.ceil(Math.max(...this.orderCounts, 0) / 4), 1)
            return { step, max: step * 4 }
        },
        mileageValues() {
            return this.mileageTrend.map(item => item.value)
        },
        mileageLabels() {
            return this.mileageTrend.map(item => item.label)
        },
        revenueValues() {
            return this.revenueTrend.map(item => item.value)
        },
        revenueLabels() {
            return this.revenueTrend.map(item => item.label)
        }
    },
    watch: {
    // 切换月/日时重置时间值
        dateType(type) {
            this.timeValue = defaultTimeValue(type)
        },
        queryKey: {
            immediate: true,
            handler() {
                this.fetchOrders()
                this.fetchMileage()
                this.fetchRevenue()
            }
        }
    },
    created() {
        this.loadEnterpriseOptions('rideHailing')
    },
    methods: {
        // null 显示为「—」，0 正常显示
        formatNumber(value) {
            return value === null || value === undefined ? '-' : Number(value).toLocaleString('en-US')
        },
        // §11 订单量：总量 total + 分时段/按日趋势 trend
        async fetchOrders() {
            const params = this.buildQueryParams(this)
            try {
                const res = await getTopicPanelOverview('rideHailing', 'orders', { ...params, pageSize: 100 })
                const list = (res && res.data && res.data.list) || []
                this.orderTotal = pickValue(list, 'total')
                this.orderTrend = pickSeries(list, 'trend').map(item => ({
                    label: this.formatDayLabel(item.recordDate),
                    value: item.value
                }))
            } catch (e) {
                // 请求失败保持空值
            }
        },
        // §12 里程：总里程 total（含趋势）+ operating/empty/perVehicle 统计卡
        async fetchMileage() {
            const params = this.buildQueryParams(this)
            try {
                const res = await getTopicPanelOverview('rideHailing', 'mileage', { ...params, pageSize: 100 })
                const list = (res && res.data && res.data.list) || []
                this.mileageTotal = pickValue(list, 'total')
                this.mileageTrend = pickSeries(list, 'total').map(item => ({
                    label: this.formatDayLabel(item.recordDate),
                    value: item.value
                }))
                this.mileageStats = MILEAGE_STATS.map(item => ({
                    ...item,
                    value: pickValue(list, item.key),
                    trend: pickValue(list, `${item.key}ChangeRate`)
                }))
            } catch (e) {
                // 请求失败保持空值
            }
        },
        // §13 营收：卡片 total/per100km/perOrder/perVehicleDay + ChangeRate + totalTrend 趋势
        async fetchRevenue() {
            const params = this.buildQueryParams(this)
            try {
                const res = await getTopicPanelOverview('rideHailing', 'revenue', { ...params, pageSize: 100 })
                const list = (res && res.data && res.data.list) || []
                this.revenueTotal = pickValue(list, 'total')
                this.revenueTrend = pickSeries(list, 'totalTrend').map(item => ({
                    label: this.formatDayLabel(item.recordDate),
                    value: item.value
                }))
                this.revenueStats = REVENUE_STATS.map(item => ({
                    ...item,
                    value: pickValue(list, item.key),
                    trend: pickValue(list, `${item.key}ChangeRate`)
                }))
            } catch (e) {
                // 请求失败保持空值
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './onlineTaxiRight.scss';
</style>
