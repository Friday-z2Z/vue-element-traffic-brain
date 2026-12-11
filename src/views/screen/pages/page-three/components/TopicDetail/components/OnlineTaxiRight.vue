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
                    :type="dateType"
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
                    <el-option v-for="item in companyOptions" :key="item" :label="item" :value="item" />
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
                            <i class="el-icon-top" />{{ item.trend }}%
                        </span>
                    </div>
                </div>
                <CruiseTaxiAreaChart
                    class="online-taxi-right__chart"
                    name="里程"
                    :values="mileageValues"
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
                            <i class="el-icon-top" />{{ item.trend }}%
                        </span>
                    </div>
                </div>
                <CruiseTaxiAreaChart
                    class="online-taxi-right__chart"
                    name="营收"
                    :values="revenueValues"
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

// 筛选下拉 mock（待接口确认后替换）
const companyOptions = ['所有企业', '宁波中北', '宁波大众', '宁波甬江', '宁波淮城', '宁波明州', '宁波万里', '宁波友谊', '宁波环球', '宁波长城', '宁波东方']

// 总量与统计卡 mock（待接口确认后替换）
const orderTotal = 2196
const mileageTotal = 2196
const revenueTotal = 2196

// 订单量柱状图 mock（与里程/营收共用一周横轴，待接口确认后替换）
const orderDays = ['08.01', '08.02', '08.03', '08.04', '08.05', '08.06', '08.07']
const orderCounts = [85, 98, 90, 112, 130, 80, 78]

const mileageValues = [776, 900, 800, 950, 1100, 1000, 980]
const revenueValues = [750, 880, 830, 960, 1080, 990, 960]

const mileageStats = [
    { label: '日均运营', value: 66.2, unit: '公里', trend: '9.2' },
    { label: '单均', value: 184, unit: '公里', trend: '9.2' },
    { label: '车百公里', value: 184, unit: '公里', trend: '9.2' }
]
const revenueStats = [
    { label: '百公里营收', value: 66.2, unit: '元', trend: '9.2' },
    { label: '日均订单收入', value: 184, unit: '元', trend: '9.2' },
    { label: '单车日均', value: 184, unit: '元', trend: '9.2' }
]

// 月/日两种时间类型的展示与取值格式（默认月）
const TIME_FORMATS = {
    month: { format: 'yyyy-MM', valueFormat: 'yyyy-MM', value: '2026-09' },
    day: { format: 'yyyy-MM-dd', valueFormat: 'yyyy-MM-dd', value: '2026-09-30' }
}

// 网约出租车专题·右侧：布局与巡游出租车一致，先整页复制（筛选行 / 订单量 / 里程 / 营收），
// 标题用 ScreenPanel mode="sub"（bg-panel-title-sub.png 头图）；面积折线图复用 CruiseTaxiAreaChart；
// 图表与统计卡均为静态 mock 骨架，无接口请求，待网约出租车专题原型/接口确认后调整数据源与文案
export default {
    name: 'OnlineTaxiRight',
    components: { ScreenPanel, ScreenModule, EnterpriseCylinderBar, CruiseTaxiAreaChart },
    data() {
        return {
            companyOptions,
            dateType: 'month',
            timeValue: TIME_FORMATS.month.value,
            company: '所有企业',
            orderDays,
            orderSeries: [{ name: '订单量', data: orderCounts, color: '#2D87FF' }],
            orderTotal,
            mileageTotal,
            revenueTotal,
            mileageValues,
            revenueValues,
            mileageStats,
            revenueStats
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
        // 订单量纵轴按数据自适应：4 等分向上取整
        orderAxis() {
            const step = Math.max(Math.ceil(Math.max(...orderCounts) / 4), 1)
            return { step, max: step * 4 }
        }
    },
    watch: {
    // 切换月/日时重置时间值
        dateType(type) {
            this.timeValue = TIME_FORMATS[type].value
        }
    },
    methods: {
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './onlineTaxiRight.scss';
</style>
