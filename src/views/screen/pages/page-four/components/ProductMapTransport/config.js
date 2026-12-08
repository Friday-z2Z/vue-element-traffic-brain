import { coreBusinessMetrics } from '../CoreBusinessMetrics/data'
import EnterpriseEconomicAnalysis from '../EnterpriseEconomicAnalysis'
import RailwayVolume from '../RailwayVolume'
import RailwayThroughputTrend from '../RailwayThroughputTrend'
import RailwayStationTrend from '../RailwayStationTrend'

const defaultRightRows = 'repeat(3, minmax(0, 1fr))'

const defaultRightModules = [
    { title: '模块一', placeholder: true },
    { title: '模块二', placeholder: true },
    { title: '模块三', placeholder: true }
]

// 非总览运输方式统一配置：左侧布局固定、数据随 tab 变化；右侧每个 tab 独立配置模块与行比例。
// 右侧模块形如 { title, component, props, placeholder }，component 留空时渲染 TabPlaceholder。
const createConfig = (overrides = {}) => ({
    left: {
        metrics: overrides.left && overrides.left.metrics ? overrides.left.metrics : coreBusinessMetrics,
        // 企业经济分析内容：上 经济运行指标；下 1.5:1 三等分（财务指标 / 运营效率 / 人效指标）
        economy: overrides.left && overrides.left.economy
            ? overrides.left.economy
            : { component: EnterpriseEconomicAnalysis }
    },
    right: {
        rows: overrides.right && overrides.right.rows ? overrides.right.rows : defaultRightRows,
        modules: overrides.right && overrides.right.modules ? overrides.right.modules : defaultRightModules
    }
})

export const transportConfigs = {
    rail: createConfig({
        right: {
            modules: [
                { title: '铁路客货运量', extra: '年 / 月 / 旬 累计 · 客运与货运对照', component: RailwayVolume },
                { title: '运输吞吐趋势', selfContained: true, component: RailwayThroughputTrend },
                { title: '市域各车站吞吐趋势', selfContained: true, component: RailwayStationTrend }
            ]
        }
    }),
    road: createConfig(),
    water: createConfig(),
    air: createConfig(),
    pipeline: createConfig(),
    multimodal: createConfig(),
    storage: createConfig(),
    postal: createConfig(),
    other: createConfig()
}

export const defaultTransportConfig = createConfig()
