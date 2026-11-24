export const approvalStructure = [
    { name: '公路政改', value: 22290, text: '22,290', percent: '56.1%', color: '#2B7CF3' },
    { name: '道路运输', value: 8385, text: '8,385', percent: '21.1%', color: '#5AA6FF' },
    { name: '渔检', value: 8660, text: '8,660', percent: '21.8%', color: '#8EC5FF' },
    { name: '港检', value: 17, text: '17', percent: '1.0%', color: '#BED9F7' },
    { name: '质监', value: 5, text: '5', percent: '0.1%', color: '#8FA8C8' }
]

export const approvalStructureCenter = {
    value: '39,718',
    label: '累计件数'
}

export const approvalStructureTotal = '15,359 件'

export const approvalWorkload = {
    names: ['市本级', '鄞州', '北仑', '慈溪', '余姚', '海曙', '奉化', '宁海', '象山', '镇海', '江北', '前湾', '高新'],
    values: [2200, 3000, 1500, 3400, 1900, 2600, 1400, 1900, 1100, 2200, 1100, 1900, 1900]
}

export const approvalTrend = {
    years: ['2020', '2021', '2022', '2023', '2024'],
    areaGradient: false,
    series: [
        { name: '公路政改', color: '#5B6FE8', data: [5000, 600, 600, 7000, 2000] },
        { name: '道路运输', color: '#22C7A5', data: [11000, 8000, 1000, 13000, 7000] },
        { name: '渔检', color: '#2F9BFF', data: [16500, 16000, 15500, 13000, 19000] },
        { name: '港检', color: '#C77DFF', data: [12000, 10500, 8000, 8500, 11000] },
        { name: '质监', color: '#FF8B6B', data: [15000, 13500, 11000, 13500, 13500] }
    ]
}

// 行政处罚：处罚量结构
export const penaltyStructure = [
    { name: '公路领域', value: 11040, text: '11,040', percent: '71.9%', color: '#4087E9' },
    { name: '道路运输领域', value: 4282, text: '4,282', percent: '27.9%', color: '#38A1FF' },
    { name: '港口水运领域', value: 20, text: '20', percent: '0.1%', color: '#81AEEF' },
    { name: '交通工程领域', value: 17, text: '17', percent: '0.1%', color: '#F28D34' }
]

export const penaltyStructureCenter = {
    value: '15,359',
    label: '累计案件数'
}

export const penaltyStructureTotal = '15,359 件'

// 行政处罚：执法主体分布
export const penaltyWorkload = {
    names: ['市本级', '鄞州区', '慈溪市', '奉化区', '余姚市', '象山县', '宁海县', '海曙区', '江北区', '镇海区', '前湾'],
    values: [2630, 2500, 1800, 1620, 1550, 1460, 1400, 1350, 1090, 360, 160],
    color: '#4D8BFF',
    max: 3000,
    interval: 750,
    unit: '件'
}

// 行政处罚：案件趋势
export const penaltyTrend = {
    years: ['2020', '2021', '2022', '2023', '2024'],
    series: [
        { name: '公路领域', color: '#7C6CF5', data: [5000, 600, 500, 7000, 2000] },
        { name: '道路运输领域', color: '#22C7A5', data: [11000, 8000, 1000, 13000, 7000] },
        { name: '港口水运领域', color: '#F07C5B', data: [16500, 16000, 15500, 13000, 13500] },
        { name: '交通工程领域', color: '#38C3D6', data: [15000, 13500, 11000, 13500, 19000] }
    ]
}
