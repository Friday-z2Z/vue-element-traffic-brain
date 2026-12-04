import busIcon from '@/assets/page-three/icon-station-bus.png'
import railIcon from '@/assets/page-three/icon-station-rail.png'
import parkingIcon from '@/assets/page-three/icon-station-parking.png'
import bikeIcon from '@/assets/page-three/icon-station-bike.png'

// 场站总览的四项统计，图标取 src/assets/page-three 下的 4 张背景图
export const stationStats = [
    { key: 'parking', label: '停车场总数', value: '1,286', unit: '个', icon: parkingIcon },
    { key: 'bus', label: '公交车站总数', value: '2,000', unit: '个', icon: busIcon },
    { key: 'rail', label: '轨道站点总数', value: '168', unit: '个', icon: railIcon },
    { key: 'bike', label: '公共自行车服务网点数', value: '1,450', unit: '个', icon: bikeIcon }
]
