<template>
    <div class="freight-online-page">
        <ScreenDualColumn :panel-gap="12">
            <template #left>
                <!-- 专题模式：底部货运方式切换栏选中后，左右两侧替换为专题内容 -->
                <TopicDetail
                    v-if="activeTopic"
                    side="left"
                    :topic-key="activeTopic"
                    @back="resetTopic"
                    @drill="openGeneralDrill"
                />
                <ScreenPanel v-else fill>
                    <div class="freight-online">
                        <div class="freight-online__tabs">
                            <ScreenSegmenter
                                v-model="activeKey"
                                :options="segmenterOptions"
                                variant="screen"
                                block
                            >
                                <template #icon="{ item, active }">
                                    <span :class="['freight-online__tab', { 'is-active': active }]">
                                        <span class="freight-online__tab-label">{{ item.displayLabel }}</span>
                                        <span class="freight-online__tab-value">
                                            {{ item.displayValue }}<em>{{ item.unit }}</em>
                                        </span>
                                    </span>
                                </template>
                            </ScreenSegmenter>
                        </div>

                        <CapacityOverview @drill="openDrill(activeKey)" />

                        <!-- 遮罩只盖页签之下的分析内容（CapacityOverview 自带独立 loading），页签保持可见 -->
                        <div class="freight-online__content">
                            <!-- 提前占位：tabData 初始为空骨架，两个分析模块始终渲染（内部空状态自显） -->
                            <FormatAnalysis :loading="loading" :data="currentData" @click.native="openDrill(activeKey)" />
                            <DistrictAnalysis :loading="loading" class="freight-online__district" :data="currentData" @click.native="openDistrictDrill" />
                        </div>
                    </div>
                </ScreenPanel>
            </template>

            <template #right>
                <TopicDetail
                    v-if="activeTopic"
                    side="right"
                    :topic-key="activeTopic"
                    @drill="openGeneralDrill"
                />
                <template v-else>
                    <SafetyWarning class="freight-online__safety" @drill="warningVisible = true" />
                    <CreditRanking class="freight-online__credit" @drill="enterpriseWarningVisible = true" />
                    <SupplyDemand class="freight-online__supply" @drill="districtWarningVisible = true" />
                </template>
            </template>
        </ScreenDualColumn>

        <WarningOverview :visible.sync="warningVisible" />
        <EnterpriseWarning :visible.sync="enterpriseWarningVisible" />
        <DistrictWarning :visible.sync="districtWarningVisible" />
        <FreightDrill :visible.sync="drillVisible" :topic="drillTopic" />
        <GeneralEnterpriseDialog :visible.sync="generalBaseVisible" />
        <GeneralVehicleDialog :visible.sync="generalVehicleVisible" />
        <GeneralStaffDialog :visible.sync="generalStaffVisible" />
        <GeneralQualificationDialog :visible.sync="generalQualificationVisible" />
        <GeneralViolationDialog :visible.sync="generalViolationVisible" />
        <GeneralDisposalDialog :visible.sync="generalDisposalVisible" />
        <!-- 网络货运 / 货运船舶专题卡片二级下钻：通用三卡面板点卡后弹窗 -->
        <TopicCardDrill
            :visible.sync="topicDrillVisible"
            :topic="topicDrill.topic"
            :card="topicDrill.card"
            :title="topicDrill.title"
        />
        <TrackQuery ref="trackQuery" />
        <!-- 地图点位下钻：船舶详情（原型 L2_TPL.ship 模板） -->
        <TopicShipDetail :visible.sync="shipDetailVisible" :feature="shipDetailFeature" />
        <VehicleLegend
            :active-topic="activeTopic"
            @track-query="openTrackQuery"
            @legend-visibility="onLegendVisibility"
            @search="onTopicSearch"
        />
        <!-- 地图时间口径（原型：截至 xx:xx · 与 XX 同口径），无批次时间不显示 -->
        <div v-if="mapTimeText" class="freight-online__map-time">{{ mapTimeText }}</div>
        <TransportSwitchBar
            :active-key="activeTopic"
            @select="handleTopicSelect"
            @reclick="resetTopic"
        />
    </div>
</template>

<script>
import { ScreenPanel, ScreenDualColumn, ScreenSegmenter } from '@/views/screen/components'
import TrackQuery from '../TrackQuery'
import FreightDrill from '../FreightDrill'
import WarningOverview from '../FreightDrill/WarningOverview'
import EnterpriseWarning from '../FreightDrill/EnterpriseWarning'
import DistrictWarning from '../FreightDrill/DistrictWarning'
import TransportSwitchBar from '../TransportSwitchBar'
import TopicDetail from '../TopicDetail'
import GeneralEnterpriseDialog from '../TopicDetail/components/GeneralEnterpriseDialog'
import GeneralVehicleDialog from '../TopicDetail/components/GeneralVehicleDialog'
import GeneralStaffDialog from '../TopicDetail/components/GeneralStaffDialog'
import GeneralQualificationDialog from '../TopicDetail/components/GeneralQualificationDialog'
import GeneralViolationDialog from '../TopicDetail/components/GeneralViolationDialog'
import GeneralDisposalDialog from '../TopicDetail/components/GeneralDisposalDialog'
import TopicCardDrill from '../TopicDetail/components/TopicCardDrill'
import TopicShipDetail from '../TopicDetail/components/TopicShipDetail'
import VehicleLegend from './components/VehicleLegend'
import CapacityOverview from './components/CapacityOverview'
import FormatAnalysis from './components/FormatAnalysis'
import DistrictAnalysis from './components/DistrictAnalysis'
import SafetyWarning from './components/SafetyWarning'
import CreditRanking from './components/CreditRanking'
import SupplyDemand from './components/SupplyDemand'
import { topTabs, SUBJECT_TYPES, buildTabData } from './data'
import { getCapacityOverview, getCapacityIndustries, getCapacityDistricts } from '@/api/screen/freight'
import { getBusinessYear, toNum, formatNumberOrDash, hasValue, pickData } from '../../utils'
import { loadHeavyTopic } from '../../heavyTopic'
import { clearHeavyMap, loadHeavyMap, setHeavyVisibility } from '../../heavyMap'
import { clearTopicMap, loadTopicMap, searchTopicMap, setTopicVisibility } from '../../topicMap'
import { dataTimeOf, metricCards, topicState } from '../../topicPanels'

// 专题 key → 后端地图图层字典的 mapView
const MAP_VIEW_BY_TOPIC = {
    danger: 'danger',
    general: 'heavy',
    port: 'container',
    network: 'network',
    ship: 'ship'
}

export default {
    name: 'FreightOnline',
    components: {
        FreightDrill,
        WarningOverview,
        EnterpriseWarning,
        DistrictWarning,
        ScreenPanel,
        ScreenDualColumn,
        ScreenSegmenter,
        TrackQuery,
        VehicleLegend,
        CapacityOverview,
        FormatAnalysis,
        DistrictAnalysis,
        SafetyWarning,
        CreditRanking,
        SupplyDemand,
        TransportSwitchBar,
        TopicDetail,
        GeneralEnterpriseDialog,
        GeneralVehicleDialog,
        GeneralStaffDialog,
        GeneralQualificationDialog,
        GeneralViolationDialog,
        GeneralDisposalDialog,
        TopicCardDrill,
        TopicShipDetail
    },
    data() {
        return {
            // 数据加载中：根面板遮罩盖在骨架之上，全部运力请求结束后按数据情况展示内容或空状态
            warningVisible: false,
            enterpriseWarningVisible: false,
            districtWarningVisible: false,
            drillVisible: false,
            drillTopic: '',
            generalBaseVisible: false,
            generalVehicleVisible: false,
            generalStaffVisible: false,
            generalQualificationVisible: false,
            generalViolationVisible: false,
            generalDisposalVisible: false,
            // 网络货运 / 货运船舶 卡片下钻：{ topic, card, title }
            topicDrillVisible: false,
            topicDrill: { topic: '', card: '', title: '' },
            // 地图点位「船舶详情」二级下钻
            shipDetailVisible: false,
            shipDetailFeature: null,
            // 地图时间口径文案（原型：截至 xx:xx · 与 XX 同口径），取数批次时间
            mapTime: '',
            loading: true,
            tabs: topTabs,
            activeKey: 'company',
            // TODO 业务年度预留：当前默认当前年份，待接入统一筛选后替换
            year: getBusinessYear(),
            // 提前占位：初始即构建空骨架（format/districts/categories 为空数组 → 内部显示空状态）
            tabData: buildTabData({}),
            // 底部货运方式切换栏选中的专题 key：'' 为默认双栏面板，选中后左右两侧替换为专题内容
            activeTopic: ''
        }
    },
    computed: {
        segmenterOptions() {
            return this.tabs.map(tab => ({
                value: tab.key,
                label: '',
                icon: 'custom',
                displayLabel: tab.label,
                displayValue: tab.value,
                unit: tab.unit
            }))
        },
        currentData() {
            return this.tabData[this.activeKey]
        },
        // 专题地图时间口径：批次时间取卡片报文 meta.dataTime，同口径取车辆/船舶总数卡
        mapTimeText() {
            if (!this.activeTopic || this.activeTopic === 'general' || !this.mapTime) return ''
            const card = this.activeTopic === 'ship' ? 'vessels' : 'vehicles'
            const state = topicState[this.activeTopic] || {}
            const total = metricCards(state.cards && state.cards[card])[0]
            if (!total || total.value === '—') return `截至 ${this.mapTime}`
            return `截至 ${this.mapTime} · 与${total.label} ${total.value}${total.unit} 同口径`
        }
    },
    created() {
        this.fetchTabData()
    },
    beforeDestroy() {
        clearHeavyMap()
        clearTopicMap()
    },
    methods: {
        // 点位「轨迹查询」：把车牌带进轨迹查询表单再打开（一键追踪不带参数）
        openTrackQuery(feature) {
            const track = this.$refs.trackQuery
            if (!track) return
            // map/features 的 attributes 是 JSON 字符串，直接取字段会拿不到车牌
            const raw = feature && feature.attributes
            let attributes = raw || {}
            if (typeof raw === 'string') {
                try { attributes = JSON.parse(raw) || {} } catch (e) { attributes = {} }
            }
            const plate = attributes.plateNo || attributes.plate || attributes.车牌号 || (feature && feature.name) || ''
            if (plate && track.form) track.form.plateNo = plate
            if (typeof track.toggleTrigger === 'function' && !track.visible) track.toggleTrigger()
        },
        // 地图点位「船舶详情」二级：直接把要素带进弹窗，字段由要素属性决定
        openShipDetail(feature) {
            this.shipDetailFeature = feature || null
            this.shipDetailVisible = true
        },
        // 流向线 OD 卡下钻：网络货运看运单车辆，货运船舶看船舶结构清单
        openOdDrill() {
            const topic = this.activeTopic === 'ship' ? 'ship' : 'network'
            const card = topic === 'ship' ? 'vessels' : 'vehicles'
            const title = topic === 'ship' ? '在航船舶清单' : '在途运单车辆清单'
            this.topicDrill = { topic, card, title }
            this.topicDrillVisible = true
        },
        // 专题内搜索：按当前专题图例名单查点位，命中后地图定位并弹信息卡
        async onTopicSearch(keyword) {
            if (!keyword || !this.activeTopic || this.activeTopic === 'general') return
            const hit = await searchTopicMap(keyword)
            if (!hit) this.$message && this.$message.warning('当前专题图例中未找到匹配点位')
        },
        // 图例勾选：重载普货控制一键追踪图层，其余专题控制专题图层组
        onLegendVisibility(visibility) {
            if (this.activeTopic === 'general') setHeavyVisibility(visibility)
            else if (this.activeTopic) setTopicVisibility(visibility)
        },
        openDrill(key) { this.drillTopic = SUBJECT_TYPES[key]; this.drillVisible = true },
        openGeneralDrill(payload) {
            // 通用三卡面板（网络货运/货运船舶）回传 { topic, card, title }，走通用下钻弹窗
            if (payload && typeof payload === 'object' && payload.card) {
                this.topicDrill = { topic: payload.topic, card: payload.card, title: payload.title || '' }
                this.topicDrillVisible = true
                return
            }
            const key = payload
            if (key === 'generalEnterpriseBase') this.generalBaseVisible = true
            if (key === 'generalVehicleStructure') this.generalVehicleVisible = true
            if (key === 'generalStaff') this.generalStaffVisible = true
            if (key === 'generalQualificationWarning') this.generalQualificationVisible = true
            if (key === 'generalViolationWarning') this.generalViolationVisible = true
            if (key === 'generalDisposal') this.generalDisposalVisible = true
        },
        openDistrictDrill() { this.drillTopic = this.activeKey === 'company' ? 'enterpriseDistrict' : SUBJECT_TYPES[this.activeKey]; this.drillVisible = true },
        // 底部货运方式切换栏点击：进入对应专题
        handleTopicSelect(key) {
            this.activeTopic = key
            if (key === 'general') {
                // 重载普货沿用一键追踪的专用地图与卡片面板
                clearTopicMap()
                loadHeavyTopic(true)
                loadHeavyMap({ onTrack: this.openTrackQuery })
            } else {
                clearHeavyMap()
                // 其余专题按后端图层字典绘制专题图层，图例随专题切换；
                // 点位信息卡带轨迹查询/船舶详情，流向线 OD 卡可下钻清单
                loadTopicMap(MAP_VIEW_BY_TOPIC[key] || key, {
                    onTrack: this.openTrackQuery,
                    onShipDetail: this.openShipDetail,
                    onOdDrill: this.openOdDrill
                })
                // 时间口径文案：批次时间来自卡片报文，等卡片总览回来后再取
                this.mapTime = ''
                this.fetchTopicTime(key)
            }
        },
        // 轮询等卡片总览落地后取 meta.dataTime，只取一次，避免假数据
        fetchTopicTime(key, retry = 0) {
            const card = key === 'ship' ? 'vessels' : 'vehicles'
            const time = dataTimeOf(key, card)
            if (time) {
                this.mapTime = this.formatMapTime(time)
                return
            }
            if (retry >= 6 || this.activeTopic !== key) return
            setTimeout(() => this.fetchTopicTime(key, retry + 1), 400)
        },
        // meta.dataTime 为 UTC ISO 串（带 Z/偏移），地图上要本地 时:分
        formatMapTime(value) {
            const raw = String(value)
            if (raw.indexOf('Z') < 0 && raw.indexOf('+') < 0) {
                const plain = raw.match(/(\d{2}):(\d{2})/)
                if (plain) return `${plain[1]}:${plain[2]}`
            }
            const date = new Date(raw)
            if (Number.isNaN(date.getTime())) return ''
            const pad = number => String(number).padStart(2, '0')
            return `${pad(date.getHours())}:${pad(date.getMinutes())}`
        },
        // 返回按钮 / 重复点击当前专题：退出专题恢复默认面板
        resetTopic() {
            this.activeTopic = ''
            this.mapTime = ''
            this.shipDetailVisible = false
            this.shipDetailFeature = null
            clearHeavyMap()
            clearTopicMap()
        },
        // 三个运力接口 × 4 个统计主体，全部返回后统一组装 tabData
        fetchTabData() {
            const { year } = this
            const fetchBySubject = (fetcher, name) => Promise.all(
                topTabs.map(tab => fetcher({ year, subjectType: SUBJECT_TYPES[tab.key] })
                    .then(res => pickData(res))
                    .catch(err => {
                        console.warn(`[物畅其流] ${name}接口请求失败`, err)
                        return null
                    }))
            )

            Promise.all([
                fetchBySubject(getCapacityOverview, '运力规模总览'),
                fetchBySubject(getCapacityIndustries, '货运业态分析'),
                fetchBySubject(getCapacityDistricts, '货运区县分布')
            ]).then(([overviews, industries, districts]) => {
                this.tabs = topTabs.map((tab, index) => ({
                    ...tab,
                    // 统计主体无数据（失败 / NO_DATA）展示 '-'
                    value: formatNumberOrDash(overviews[index] && overviews[index].total)
                }))
                const payload = topTabs.reduce((result, tab, index) => {
                    const overview = overviews[index] || {}
                    result[tab.key] = {
                        total: hasValue(overview.total) ? toNum(overview.total) : null,
                        industriesItems: (industries[index] && industries[index].items) || [],
                        districtsItems: (districts[index] && districts[index].items) || []
                    }
                    return result
                }, {})
                this.tabData = buildTabData(payload)
            }).finally(() => {
                this.loading = false
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
