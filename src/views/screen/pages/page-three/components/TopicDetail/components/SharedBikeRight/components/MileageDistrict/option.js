import { axisLabel, categoryAxis, grid, splitLine, tooltip, valueAxis } from '@/views/screen/utils/chartOption'
import { bar3DSeries } from '@/views/screen/utils/bar3d'

const districts = ['海曙区', '鄞州区', '镇海区', '江北区', '北仑区', '奉化区', '余姚市', '慈溪市', '宁海县', '象山县']
const bike = [18, 15, 14, 13, 12, 10, 21, 16, 20, 17]
const electric = [14, 8, 14, 14, 10, 8, 14, 13, 14, 12]

const SERIES = {
    bike: { name: '单车', data: bike, color: '#2D7CFF' },
    electric: { name: '电单车', data: electric, color: '#FFA730' }
}

const visibleKeys = activeType => activeType === 'total'
    ? ['bike', 'electric']
    : [activeType].filter(key => SERIES[key])

export function buildMileageDistrictOption(activeType = 'total') {
    const keys = visibleKeys(activeType)
    const series = []
    keys.forEach(key => {
        const item = SERIES[key]
        series.push(bar3DSeries({
            name: item.name,
            data: item.data,
            base: key === 'electric' && activeType === 'total' ? bike : undefined,
            color: item.color,
            barWidth: 18,
            solid: true,
            z: keys.length === 1 ? 2 : (key === 'bike' ? 2 : 3)
        }))
    })
    return {
        animationDuration: 600,
        grid: grid({ left: 0, right: 4, top: 16, bottom: 0, containLabel: true }),
        tooltip: tooltip({
            axisPointer: { type: 'shadow' },
            formatter: params => {
                const rows = params
                    .filter(item => ['单车', '电单车'].includes(item.seriesName))
                    .map(item => {
                        const value = Array.isArray(item.value) ? item.value[2] : item.value
                        return `${item.marker}${item.seriesName}：${value}万公里`
                    })
                return `${params[0].axisValue}<br />${rows.join('<br />')}`
            }
        }),
        xAxis: categoryAxis(districts, {
            axisLabel: axisLabel({ fontSize: 11, rotate: 35, margin: 12, interval: 0 })
        }),
        yAxis: valueAxis({
            min: 0,
            max: 57,
            interval: 14.25,
            axisLabel: axisLabel({ formatter: value => Math.round(value) }),
            splitLine: splitLine('rgba(148, 180, 220, 0.3)')
        }),
        series
    }
}
