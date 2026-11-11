import ProjectOnline from './components/ProjectOnline'
import FacilityManager from './components/FacilityManager'
import RoadNetworkEye from './components/RoadNetworkEye'

// page-one 的二级页面配置：新增一页只需追加一项 + 新建对应组件
export const tabs = [
    { key: 'project-online', label: '工程在线', component: ProjectOnline },
    { key: 'facility-manager', label: '设施管家', component: FacilityManager },
    { key: 'road-network-eye', label: '路网慧眼', component: RoadNetworkEye }
]

// 默认选中「工程在线」
export const defaultTab = 'project-online'
