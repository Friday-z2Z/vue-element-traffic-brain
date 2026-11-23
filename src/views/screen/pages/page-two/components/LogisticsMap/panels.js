import FreightFacilityPanel from './components/FreightFacilityPanel'
import DistrictSharePanel from './components/DistrictSharePanel'
import FreightVolumePanel from './components/FreightVolumePanel'
import TurnoverAnalysisPanel from './components/TurnoverAnalysisPanel'
import CargoAnalysisPanel from './components/CargoAnalysisPanel'

// 物流图谱左侧面板清单：第一个为货运场地统计，第二个为各区县场地占比
export const leftPanels = [
    { key: 'freight-facility', component: FreightFacilityPanel },
    { key: 'district-share', component: DistrictSharePanel }
]

// 物流图谱右侧面板清单：货运量分析、周转量分析、货运分析
export const rightPanels = [
    { key: 'freight-volume', component: FreightVolumePanel },
    { key: 'turnover-analysis', component: TurnoverAnalysisPanel },
    { key: 'cargo-analysis', component: CargoAnalysisPanel }
]
