import PortSmooth from './components/PortSmooth'
import FreightOnline from './components/FreightOnline'
import LogisticsMap from './components/LogisticsMap'

// page-two（物畅其流）的二级页面配置：新增一页只需追加一项 + 新建对应组件
export const tabs = [
    { key: 'port-smooth', label: '甬港畅通', component: PortSmooth },
    { key: 'freight-online', label: '货运车船在线', component: FreightOnline },
    { key: 'logistics-map', label: '物流图谱', component: LogisticsMap }
]

// 默认选中「甬港畅通」
export const defaultTab = 'port-smooth'
