export const rankModes = [
    { label: '按预警数', value: 'warning' },
    { label: '按办结率', value: 'rate' }
]

export const defaultRankMode = 'warning'

const districtRows = [
    { district: '慈溪市', warning: 20, red: 2, rate: '25%', rateValue: 25 },
    { district: '北仑区', warning: 17, red: 3, rate: '23.5%', rateValue: 23.5 },
    { district: '宁海县', warning: 15, red: 0, rate: '6.3%', rateValue: 6.3 },
    { district: '余姚市', warning: 15, red: 0, rate: '26.7%', rateValue: 26.7 },
    { district: '江北区', warning: 14, red: 0, rate: '14.3%', rateValue: 14.3 },
    { district: '象山县', warning: 14, red: 2, rate: '7.1%', rateValue: 7.1 },
    { district: '镇海区', warning: 13, red: 2, rate: '7.7%', rateValue: 7.7 },
    { district: '奉化区', warning: 11, red: 0, rate: '27.3%', rateValue: 27.3 },
    { district: '鄞州区', warning: 10, red: 2, rate: '40%', rateValue: 40 },
    { district: '海曙区', warning: 9, red: 1, rate: '33.3%', rateValue: 33.3 }
]

export function getRankRows(mode) {
    const sortKey = mode === 'rate' ? 'rateValue' : 'warning'

    return [...districtRows]
        .sort((a, b) => b[sortKey] - a[sortKey] || b.warning - a.warning)
        .map((item, index) => ({ ...item, rank: index + 1 }))
}
