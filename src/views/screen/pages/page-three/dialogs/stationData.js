export const stationNames = ['宁波汽车东站', '宁波汽车南站', '宁波汽车北站', '宁波客运中心']

const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

function seriesOf(name, year) {
    let seed = 0
    const text = `${name}${year}`
    for (let index = 0; index < text.length; index += 1) seed = (seed * 31 + text.charCodeAt(index)) % 9973
    return MONTHS.map((_, index) => Number((((180 + (seed * (index + 3)) % 220) / 100)).toFixed(2)))
}

export function stationFlow(name) {
    return {
        months: MONTHS,
        current: seriesOf(name, 2024),
        previous: seriesOf(name, 2023)
    }
}
