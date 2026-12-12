import cargoTruck from '@/assets/page-two/cargo-truck.png'
import cargoFlow from '@/assets/page-two/cargo-flow.png'
import { toNum, hasValue } from '../../../../utils'

export const cargoStats = [
    { key: 'traffic', label: '对外日均交通量', value: '-', unit: '辆', icon: cargoTruck },
    { key: 'flow', label: '集卡省内流向占比', value: '-', unit: '%', icon: cargoFlow }
]

export const cargoChartTitle = '宁波主要对外方向货运流量(日均交通量)'

// 各方向柱体配色顺序（按日均交通量排名分配）
const DIRECTION_COLORS = ['#f0555f', '#ffb033', '#5aa9f5', '#7cbcf7', '#2fbf9b', '#f26d6d']

// 组装方向柱状数据（数据源：/v1/freight/cargo-flows/overview 的 directions）
// TODO 接口仅返回单流向日车次（dailyTrips），无去程/回程拆分，当前按单系列渲染；
// 日车次缺失（null / undefined / 空串）的方向不参与柱状图绘制
export function buildCargoChart(directions = []) {
    const valid = directions
        .filter(item => hasValue(item.dailyTrips))
        .sort((a, b) => toNum(b.dailyTrips) - toNum(a.dailyTrips))
        .slice(0, 8)
    return {
        directions: valid.map(item => (hasValue(item.name) ? item.name : '-')),
        seriesConfig: valid.length ? [
            {
                name: '日均交通量',
                data: valid.map((item, index) => ({
                    value: toNum(item.dailyTrips),
                    color: DIRECTION_COLORS[index % DIRECTION_COLORS.length]
                }))
            }
        ] : []
    }
}

// 横轴上限按数据自适应（步长取整到千）
export function buildCargoAxisMax(seriesConfig) {
    const values = seriesConfig.reduce((result, item) => result.concat(item.data.map(point => point.value)), [])
    const max = Math.max(...values, 3000)
    return Math.ceil(max / 3000) * 3000
}
