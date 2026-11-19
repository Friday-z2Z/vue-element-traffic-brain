import SmartTravel from './components/SmartTravel'
import PassengerOnline from './components/PassengerOnline'
import PassengerPerspective from './components/PassengerPerspective'

// page-three 的二级页面配置：新增一页只需追加一项 + 新建对应组件
export const tabs = [
    { key: 'smart-travel', label: '甬智畅行', component: SmartTravel },
    { key: 'passenger-online', label: '客运车船在线', component: PassengerOnline },
    { key: 'passenger-perspective', label: '客运透视镜', component: PassengerPerspective }
]

// 默认选中「甬智畅行」
export const defaultTab = 'smart-travel'
