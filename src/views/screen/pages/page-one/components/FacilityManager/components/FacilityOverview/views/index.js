import RoadMileage from './RoadMileage'
import RoadFacility from './RoadFacility'
import RoadStructure from './RoadStructure'
import PortMileage from './PortMileage'
import PortStructure from './PortStructure'
import Placeholder from './Placeholder'

// 视图注册表：键 = `${category}-${module}`
// 新增「港航」的设施设备/重点结构物，只需新增视图文件并在此登记一项。
const registry = {
    'road-mileage': RoadMileage,
    'road-facility': RoadFacility,
    'road-structure': RoadStructure,
    'port-mileage': PortMileage,
    // 港航-设施设备与公路-设施设备保持一致，直接复用同一视图
    'port-facility': RoadFacility,
    'port-structure': PortStructure
}

export const resolveView = (category, module) => registry[`${category}-${module}`] || Placeholder
