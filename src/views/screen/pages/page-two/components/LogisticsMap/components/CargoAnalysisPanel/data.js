import cargoTruck from '@/assets/page-two/cargo-truck.png'
import cargoFlow from '@/assets/page-two/cargo-flow.png'

export const cargoStats = [
    { key: 'traffic', label: '对外日均交通量', value: '5.54', unit: '辆', icon: cargoTruck },
    { key: 'flow', label: '集卡省内流向占比', value: '65.5', unit: '%', icon: cargoFlow }
]

export const cargoChartTitle = '宁波主要对外方向货运流量(日均交通量)'

export const cargoDirections = ['上海方向', '金华方向', '嘉兴方向', '舟山方向']

// 每个方向两根柱子：上方去程、下方回程，按设计稿使用不同颜色区分方向
export const cargoSeries = [
    {
        name: '去程',
        data: [
            { value: 12800, color: '#f0555f' },
            { value: 7400, color: '#ffb033' },
            { value: 5600, color: '#5aa9f5' },
            { value: 4200, color: '#5aa9f5' }
        ]
    },
    {
        name: '回程',
        data: [
            { value: 9600, color: '#ffb033' },
            { value: 6800, color: '#ffd35c' },
            { value: 5200, color: '#7cbcf7' },
            { value: 3800, color: '#4a90e8' }
        ]
    }
]
