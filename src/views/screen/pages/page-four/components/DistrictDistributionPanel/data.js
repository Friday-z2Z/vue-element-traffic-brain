const districtNames = [
    '北仑区', '鄞州区', '海曙区', '慈溪市', '余姚市',
    '镇海区', '奉化区', '江北区', '宁海县', '象山县'
]

const districtTrends = [
    '+5.2%', '+3.8%', '+2.4%', '+4.1%', '+1.6%',
    '-0.8%', '+6.3%', '+2.9%', '+0.7%', '-1.2%'
]

const districtValuesByIndustry = {
    road: [833, 764, 464, 439, 402, 396, 309, 306, 220, 192],
    transport: [612, 548, 486, 421, 388, 352, 297, 264, 208, 176],
    port: [286, 254, 208, 186, 164, 142, 118, 96, 78, 64],
    vehicle: [428, 386, 342, 296, 258, 224, 196, 168, 132, 108],
    construction: [318, 286, 242, 208, 186, 158, 132, 108, 86, 64]
}

export const getDistrictRows = industry => {
    const values = districtValuesByIndustry[industry] || districtValuesByIndustry.road
    return districtNames.map((name, index) => ({
        rank: index + 1,
        name,
        value: values[index],
        trend: districtTrends[index],
        tone: districtTrends[index].startsWith('-') ? 'down' : 'up'
    }))
}

export const districts = getDistrictRows('road')
