import StationOverview from './components/StationOverview'
import StationQuery from './components/StationQuery'
import DistrictStat from './components/DistrictStat'
import DistrictTypeSelect from './components/DistrictStat/TypeSelect'
import DrivingService from './components/DrivingService'

// 甬智畅行左侧面板清单（对应设计稿位置，从上到下）
export const leftPanels = [
    { key: 'station-overview', title: '场站总览', component: StationOverview, autoHeight: true },
    { key: 'station-query', title: '', component: StationQuery, autoHeight: true, bodyPadding: 12 },
    { key: 'district-stat', title: '区县市统计分析', extra: DistrictTypeSelect, component: DistrictStat, fill: true }
]

// 甬智畅行右侧整体面板：无标题，内部承载驾培/维修服务等小模块
export const rightPanels = [
    { key: 'driving-service', title: '', component: DrivingService, fill: true }
]
