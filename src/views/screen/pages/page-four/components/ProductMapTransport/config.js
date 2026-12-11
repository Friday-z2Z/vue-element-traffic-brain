import { transportMetrics } from './metrics'
import { economicDataByTab } from '../EnterpriseEconomicAnalysis/data'
import EnterpriseEconomicAnalysis from '../EnterpriseEconomicAnalysis'
import RailwayVolume from '../RailwayVolume'
import RailwayThroughputTrend from '../RailwayThroughputTrend'
import RailwayStationTrend from '../RailwayStationTrend'
import RoadContainerTransport from '../RoadContainerTransport'
import RoadDangerousTransport from '../RoadDangerousTransport'
import RoadPublicTransport from '../RoadPublicTransport'
import WaterPortThroughput from '../WaterPortThroughput'
import WaterCargoVolume from '../WaterCargoVolume'
import WaterVolumeAnalysis from '../WaterVolumeAnalysis'
import AirVolumeAnalysis from '../AirVolumeAnalysis'
import AirCargoThroughput from '../AirCargoThroughput'
import AirPassengerThroughput from '../AirPassengerThroughput'
import PipelineEfficiencyAnalysis from '../PipelineEfficiencyAnalysis'
import PipelineTransportComposition from '../PipelineTransportComposition'
import PipelineSafetyCostAnalysis from '../PipelineSafetyCostAnalysis'
import MultimodalVolumeOverview from '../MultimodalVolumeOverview'
import MultimodalVolumeAnalysis from '../MultimodalVolumeAnalysis'
import MultimodalTypeStatistics from '../MultimodalTypeStatistics'
import StorageOperationAnalysis from '../StorageOperationAnalysis'
import StorageCapacityAnalysis from '../StorageCapacityAnalysis'
import StorageBusinessOverview from '../StorageBusinessOverview'
import PostalBusinessAnalysis from '../PostalBusinessAnalysis'
import PostalBusinessOverview from '../PostalBusinessOverview'
import ExpressEnterpriseOverview from '../ExpressEnterpriseOverview'
import OtherServiceOverview from '../OtherServiceOverview'
import OtherInvestmentAnalysis from '../OtherInvestmentAnalysis'
import { transportDrillTabs } from '../industryWidgets/transportDrills'

const defaultRightRows = 'repeat(3, minmax(0, 1fr))'

const defaultRightModules = [
    { title: '模块一', placeholder: true },
    { title: '模块二', placeholder: true },
    { title: '模块三', placeholder: true }
]

// 非总览运输方式统一配置：左侧布局固定、数据随 tab 变化；右侧每个 tab 独立配置模块与行比例。
// 右侧模块形如 { title, component, props, placeholder }，component 留空时渲染 TabPlaceholder。
const createConfig = (key, overrides = {}) => ({
    left: {
        metrics: overrides.left && overrides.left.metrics
            ? overrides.left.metrics
            : (transportMetrics[key] || transportMetrics.rail),
        // 企业经济分析内容：上 经济运行指标；下 1.5:1 三等分（财务指标 / 运营效率 / 人效指标）
        economy: overrides.left && overrides.left.economy
            ? overrides.left.economy
            : {
                component: EnterpriseEconomicAnalysis,
                props: { data: economicDataByTab[key] || economicDataByTab.rail }
            }
    },
    right: {
        rows: overrides.right && overrides.right.rows ? overrides.right.rows : defaultRightRows,
        modules: overrides.right && overrides.right.modules ? overrides.right.modules : defaultRightModules
    }
})

export const transportConfigs = {
    rail: createConfig('rail', {
        right: {
            modules: [
                { title: '铁路客货运量', extra: '年 / 月 / 旬 累计 · 客运与货运对照', component: RailwayVolume },
                { title: '运输吞吐趋势', selfContained: true, component: RailwayThroughputTrend },
                { title: '市域各车站吞吐趋势', selfContained: true, component: RailwayStationTrend, props: { drillTabs: transportDrillTabs.railStation }}
            ]
        }
    }),
    road: createConfig('road', {
        right: {
            rows: '250px 250px minmax(0, 1fr)',
            modules: [
                { title: '集装箱道路运输', extra: '', component: RoadContainerTransport, drillTabs: transportDrillTabs.roadContainer },
                { title: '危险货物道路运输', extra: '', component: RoadDangerousTransport, drillTabs: transportDrillTabs.roadDanger },
                { title: '城市公共交通', extra: '', component: RoadPublicTransport, drillTabs: transportDrillTabs.roadPublic }
            ]
        }
    }),
    water: createConfig('water', {
        right: {
            rows: '250px 250px minmax(0, 1fr)',
            modules: [
                { title: '运量分析', selfContained: true, component: WaterVolumeAnalysis, props: { drillTabs: transportDrillTabs.waterVolume }},
                { title: '航运企业各航线货量', extra: '', component: WaterCargoVolume, drillTabs: transportDrillTabs.waterCargo },
                { title: '宁波港域集装箱吞吐量', extra: '', component: WaterPortThroughput, drillTabs: transportDrillTabs.waterPort }
            ]
        }
    }),
    air: createConfig('air', {
        right: {
            rows: '200px 300px minmax(0, 1fr)',
            modules: [
                { title: '运量分析', selfContained: true, component: AirVolumeAnalysis, panelCode: 'industry.air.6a726c2945' },
                { title: '航空货邮吞吐量', selfContained: true, component: AirCargoThroughput },
                { title: '航空旅客吞吐量', selfContained: true, component: AirPassengerThroughput, props: { drillTabs: transportDrillTabs.airPassenger }}
            ]
        }
    }),
    pipeline: createConfig('pipeline', {
        right: {
            rows: '200px 250px minmax(0, 1fr)',
            modules: [
                { title: '管道运输效率分析', selfContained: true, component: PipelineEfficiencyAnalysis },
                { title: '运输类型构成', selfContained: true, component: PipelineTransportComposition },
                { title: '安全事故与维护成本分析', selfContained: true, component: PipelineSafetyCostAnalysis }
            ]
        }
    }),
    multimodal: createConfig('multimodal', {
        right: {
            rows: '200px 320px minmax(0, 1fr)',
            modules: [
                { title: '多式联运 · 总量与占比', selfContained: true, component: MultimodalVolumeOverview },
                { title: '联运总量统计分析', selfContained: true, component: MultimodalVolumeAnalysis },
                { title: '联运量分类型统计', selfContained: true, component: MultimodalTypeStatistics, props: { drillTabs: transportDrillTabs.multimodalType }}
            ]
        }
    }),
    storage: createConfig('storage', {
        right: {
            rows: '200px 320px minmax(0, 1fr)',
            modules: [
                { title: '业务总览', selfContained: true, component: StorageBusinessOverview },
                { title: '仓储量统计分析', selfContained: true, component: StorageCapacityAnalysis },
                { title: '操作量统计分析', selfContained: true, component: StorageOperationAnalysis }
            ]
        }
    }),
    postal: createConfig('postal', {
        right: {
            rows: '200px 320px minmax(0, 1fr)',
            modules: [
                { title: '业务总览', selfContained: true, component: PostalBusinessOverview },
                { title: '快递企业基本情况', selfContained: true, component: ExpressEnterpriseOverview },
                { title: '业务量统计分析', selfContained: true, component: PostalBusinessAnalysis }
            ]
        }
    }),
    other: createConfig('other', {
        right: {
            rows: 'repeat(2, minmax(0, 1fr))',
            modules: [
                {
                    title: '维修 · 驾培 · 检测',
                    selfContained: true,
                    component: OtherServiceOverview,
                    chartTitles: ['维修企业区县占比', '驾培机构区县占比', '检测机构区县占比']
                },
                { title: '投资数据分析', selfContained: true, component: OtherInvestmentAnalysis, panelCode: 'industry.other.a441bbf5ef' }
            ]
        }
    })
}

transportConfigs.road.left.economy.drillTabs = transportDrillTabs.roadEconomy

export const defaultTransportConfig = createConfig('rail')
