<template>
    <div :class="['topic-detail', `topic-detail--${side}`]">
        <button
            v-if="side === 'left'"
            type="button"
            class="topic-detail__back"
            :style="{ backgroundImage: `url(${backIcon})` }"
            aria-label="返回"
            @click="$emit('back')"
        />
        <!-- 公交车专题：左侧上下两个等分 panel -->
        <template v-if="side === 'left' && topicKey === 'bus'">
            <ScreenPanel fill title="基础分析">
                <template #extra>
                    <ScreenDatePicker v-model="busMonth" type="month" format="yyyy年M月" />
                </template>
                <BusBasic />
            </ScreenPanel>
            <ScreenPanel fill title="运行指标分析">
                <!-- 分析维度按钮切换（样式参考企业智治码·企业风险预警左侧 tab） -->
                <div class="bus-metric__tabs">
                    <button
                        v-for="tab in busMetricTabs"
                        :key="tab.key"
                        type="button"
                        :class="['bus-metric__tab', { 'is-active': tab.key === busMetricTab }]"
                        :style="{ backgroundImage: `url('${tab.key === busMetricTab ? riskTabActive : riskTabInactive}')` }"
                        @click="busMetricTab = tab.key"
                    >{{ tab.label }}</button>
                </div>
                <BusCoverage v-if="busMetricTab === 'coverage'" />
                <BusService v-else-if="busMetricTab === 'service'" />
                <BusMetric v-else-if="busMetricTab === 'efficiency'" />
                <div v-else class="topic-detail__placeholder">暂无数据</div>
            </ScreenPanel>
        </template>
        <!-- 专题下钻内容：两客车 / 客运船舶（其余专题后续按需接入） -->
        <div v-if="hasContent" class="topic-detail__body">
            <CoachPanel v-if="topicKey === 'coach'" :side="side" />
            <ShipPanel v-else-if="topicKey === 'ship'" :side="side" />
            <RailPanel v-else-if="topicKey === 'rail'" :side="side" />
        </div>
        <!-- 各专题背景骨架：巡游/网约出租车左侧参考货运车船在线左列、右侧参考设施管家巡检养护（标题：运行分析） -->
        <template v-if="topicKey === 'cruise-taxi'">
            <CruiseTaxiLeft v-if="side === 'left'" class="topic-detail__body" />
            <CruiseTaxiRight v-else class="topic-detail__body" />
        </template>
        <!-- 网约出租车：先复制巡游出租车背景，待专题原型确认后调整 -->
        <template v-else-if="topicKey === 'online-taxi'">
            <OnlineTaxiLeft v-if="side === 'left'" class="topic-detail__body" />
            <OnlineTaxiRight v-else class="topic-detail__body" />
        </template>
        <SharedBikeLeft v-if="side === 'left' && topicKey === 'shared-bike'" />
        <SharedBikeRight v-if="side === 'right' && topicKey === 'shared-bike'" />
        <PublicBikeRight v-if="side === 'right' && topicKey === 'public-bike'" />
        <!-- 公交车专题：右侧大面板（顶部线路/站点分析切换） -->
        <BusRight v-if="side === 'right' && topicKey === 'bus'" class="topic-detail__body" />
        <template v-if="side === 'left' && topicKey === 'public-bike'">
            <ScreenPanel fill title="基础分析">
                <PublicBikeBasic @select="handleBasicSelect" />
            </ScreenPanel>
            <DistrictBarPanel
                title="服务网点数"
                :values="activeDistrictValues"
                color="#2D7CFF"
                top-color="#4a9bff"
                :monthly-labels="activeMonthlyLabels"
                :monthly-values="activeMonthlyValues"
            />
            <DistrictBarPanel
                title="桩位数"
                :values="pileDistrictValues"
                color="#22C4A3"
                top-color="#5fdcc2"
                :monthly-labels="docksMonthlyLabels"
                :monthly-values="docksMonthlyValues"
            />
        </template>
    </div>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'
import CoachPanel from './components/CoachPanel'
import ShipPanel from './components/ShipPanel'
import RailPanel from './components/RailPanel'
import { ScreenPanel, ScreenDatePicker } from '@/views/screen/components'
import SharedBikeLeft from './components/SharedBikeLeft'
import SharedBikeRight from './components/SharedBikeRight'
import PublicBikeRight from './components/PublicBikeRight'
import PublicBikeBasic from './components/PublicBikeBasic'
import DistrictBarPanel from './components/DistrictBarPanel'
import CruiseTaxiLeft from './components/CruiseTaxiLeft'
import CruiseTaxiRight from './components/CruiseTaxiRight'
import OnlineTaxiLeft from './components/OnlineTaxiLeft'
import OnlineTaxiRight from './components/OnlineTaxiRight'
import BusBasic from './components/BusBasic'
import BusMetric from './components/BusMetric'
import BusCoverage from './components/BusCoverage'
import BusService from './components/BusService'
import BusRight from './components/BusRight'
import riskTabInactive from '@/assets/page-four/risk-tab-inactive.png'
import riskTabActive from '@/assets/page-four/risk-tab-active.png'
import { loadTopicData } from '../../travel/topic'
import { getTopicPanelOverview, pickSeries } from '@/api/screen/travel-topics'

// 公交车专题·运行指标分析按钮切换（默认选中运行效率分析）
const busMetricTabs = [
    { key: 'coverage', label: '覆盖度分析' },
    { key: 'service', label: '服务水平分析' },
    { key: 'efficiency', label: '运行效率分析' }
]

// 区县顺序（与服务网点数/桩位数 district series 的 dimension 匹配）
const DISTRICTS = ['海曙区', '鄞州区', '镇海区', '江北区', '北仑区', '奉化区', '余姚市', '慈溪市', '宁海县', '象山县']

// 生成与 DISTRICTS 顺序对齐的区县数值（缺数据的区县补 0）
const buildDistrictValues = records => {
    const map = {}
    records.forEach(item => {
        if (item.dimension) map[item.dimension] = item.value === null ? 0 : item.value
    })
    return DISTRICTS.map(name => (map[name] === undefined ? 0 : map[name]))
}

// monthly series → 月份趋势（recordDate 取月份作为横轴）
const buildMonthlyTrend = records => {
    const labels = []
    const values = []
    pickSeries(records, 'monthly').forEach(item => {
        const matched = String(item.recordDate || '').match(/^\d{4}-(\d{2})/)
        labels.push(matched ? `${parseInt(matched[1], 10)}月` : item.recordDate)
        values.push(item.value === null ? 0 : item.value)
    })
    return { labels, values }
}

const emptyPanelData = () => ({ district: [], monthlyLabels: [], monthlyValues: [] })

export default {
    name: 'TopicDetail',
    components: {
        ScreenPanel,
        ScreenDatePicker,
        SharedBikeLeft,
        SharedBikeRight,
        PublicBikeRight,
        PublicBikeBasic,
        DistrictBarPanel,
        CoachPanel,
        ShipPanel,
        RailPanel,
        CruiseTaxiLeft,
        CruiseTaxiRight,
        OnlineTaxiLeft,
        OnlineTaxiRight,
        BusBasic,
        BusMetric,
        BusCoverage,
        BusService,
        BusRight
    },
    props: {
        topicKey: { type: String, default: '' },
        side: { type: String, default: 'left' }
    },
    data() {
        return {
            backIcon,
            activeBasicKey: 'station',
            // 公交车专题：月份选择与运行指标分析按钮切换
            busMonth: '2026-05',
            busMetricTabs,
            busMetricTab: 'efficiency',
            riskTabInactive,
            riskTabActive,
            // 公共自行车服务网点数（§15）/ 桩位数（§16）板块数据
            stationsPanel: emptyPanelData(),
            docksPanel: emptyPanelData()
        }
    },
    computed: {
        // 两客车 / 客运船舶 / 轨道交通专题存在下钻内容面板
        hasContent() {
            return this.topicKey === 'coach' || this.topicKey === 'ship' || this.topicKey === 'rail'
        },
        // 基础分析点击项切换第二模块数据：
        // 服务网点数/桩位数有区县与月份接口；企业数/从业人员数无区县维度接口，置空
        activeDistrictValues() {
            if (this.activeBasicKey === 'station') return this.stationsPanel.district
            if (this.activeBasicKey === 'pile') return this.docksPanel.district
            return []
        },
        activeMonthlyLabels() {
            if (this.activeBasicKey === 'station') return this.stationsPanel.monthlyLabels
            if (this.activeBasicKey === 'pile') return this.docksPanel.monthlyLabels
            return []
        },
        activeMonthlyValues() {
            if (this.activeBasicKey === 'station') return this.stationsPanel.monthlyValues
            if (this.activeBasicKey === 'pile') return this.docksPanel.monthlyValues
            return []
        },
        pileDistrictValues() {
            return this.docksPanel.district
        },
        docksMonthlyLabels() {
            return this.docksPanel.monthlyLabels
        },
        docksMonthlyValues() {
            return this.docksPanel.monthlyValues
        }
    },
    watch: {
        topicKey: {
            immediate: true,
            handler(key) {
                this.loadTopicData()
                if (key === 'public-bike') this.fetchBikePanels()
            }
        }
    },
    methods: {
        // 客车 / 公交车专题背景数据（接口对接后按需替换）
        loadTopicData() {
            if (this.topicKey === 'coach' || this.topicKey === 'bus') loadTopicData(this.topicKey, true)
        },
        // §15 服务网点数 / §16 桩位数：district 区县分布 + monthly 月份趋势，
        // 按日查询（dateFrom 当天、dateTo 次日），单接口失败置空
        async fetchBikePanels() {
            const now = new Date()
            const pad = num => String(num).padStart(2, '0')
            const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
            const nextDay = new Date(now)
            nextDay.setDate(nextDay.getDate() + 1)
            const params = {
                dateFrom: today,
                dateTo: `${nextDay.getFullYear()}-${pad(nextDay.getMonth() + 1)}-${pad(nextDay.getDate())}`,
                pageSize: 100
            }
            const panels = [
                { key: 'stationsPanel', module: 'stations' },
                { key: 'docksPanel', module: 'docks' }
            ]
            panels.forEach(panel => {
                this[panel.key] = emptyPanelData()
            })
            await Promise.all(panels.map(async panel => {
                try {
                    const res = await getTopicPanelOverview('publicBike', panel.module, params)
                    const list = (res && res.data && res.data.list) || []
                    const monthly = buildMonthlyTrend(list)
                    this[panel.key] = {
                        district: buildDistrictValues(list.filter(item => item.series === 'district')),
                        monthlyLabels: monthly.labels,
                        monthlyValues: monthly.values
                    }
                } catch (e) {
                    // 请求失败保持空值
                }
            }))
        },
        handleBasicSelect(key) {
            this.activeBasicKey = key
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
