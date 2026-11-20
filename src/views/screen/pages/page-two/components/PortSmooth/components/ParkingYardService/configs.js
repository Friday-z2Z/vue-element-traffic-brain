// 各县区分布（停车场与堆场共用）
const districts = [
    { name: '北仑区', value: 14 },
    { name: '镇海区', value: 9 },
    { name: '鄞州区', value: 7 },
    { name: '慈溪市', value: 7 },
    { name: '余姚市', value: 6 },
    { name: '江北区', value: 5 },
    { name: '奉化区', value: 3 },
    { name: '海曙区', value: 3 },
    { name: '象山县', value: 2 },
    { name: '宁海县', value: 2 }
]

const BLUE_BAR = 'linear-gradient(90deg, #8ec5ff 0%, #2f7cf5 100%)'
const ORANGE_BAR = 'linear-gradient(90deg, #ff9d5c 0%, #ff7a45 100%)'

// 停车场配置
export const parkingConfig = {
    title: '停车场情况',
    stats: [
        { key: 'lots', label: '接入停车场', value: '58', unit: '个', tone: 'blue' },
        { key: 'spaces', label: '停车位总数', value: '23,680', unit: '个', tone: 'light' },
        { key: 'vacancy', label: '停车空置率', value: '28', unit: '%', tone: 'orange' }
    ],
    chartData: [
        { name: '危险运输', value: 10, percent: '17.2%', color: '#2f7cf5' },
        { name: '涉港集卡', value: 9, percent: '15.5%', color: '#1eb57a' },
        { name: '普通货运', value: 15, percent: '25.9%', color: '#6aa9f7' },
        { name: '冷链运输', value: 15, percent: '25.9%', color: '#f5a623' },
        { name: '网络货运', value: 9, percent: '15.5%', color: '#f0475f' }
    ],
    reservation: {
        note: '停车场今日预约',
        total: '2,860',
        barGradient: ORANGE_BAR,
        items: [
            { name: '北仑四期停车场', value: 672 },
            { name: '梅山港区停车场', value: 548 },
            { name: '大榭危运停车场', value: 431 },
            { name: '穿山港停车场', value: 386 },
            { name: '甬江物流停车场', value: 335 },
            { name: '镇海化工停车场', value: 238 }
        ]
    },
    district: {
        coverage: 10,
        label: '停车位利用率',
        value: 72,
        unit: '%',
        gauge: 72,
        gaugeColor: '#2b7cf3',
        subtitle: '各县区接入停车场分布',
        barGradient: BLUE_BAR,
        items: districts
    }
}

// 堆场配置：结构与停车场完全一致，仅文案 / 数据 / 颜色不同
export const yardConfig = {
    title: '设施情况',
    stats: [
        { key: 'yards', label: '接入堆场', value: '36', unit: '个', tone: 'blue' },
        { key: 'capacity', label: '堆场能力', value: '28.6', unit: '万TEU', tone: 'light' },
        { key: 'vacancy', label: '堆场平均空箱率', value: '51.3', unit: '%', tone: 'orange' }
    ],
    chartData: [
        { name: '集装箱堆场', value: 14, percent: '38.9%', color: '#2f7cf5' },
        { name: '散货堆场', value: 9, percent: '25%', color: '#6aa9f7' },
        { name: '危化品堆场', value: 6, percent: '16.7%', color: '#1eb57a' },
        { name: '空箱堆场', value: 7, percent: '19.4%', color: '#f5a623' }
    ],
    reservation: {
        note: '堆场今日预约',
        total: '1,357',
        barGradient: BLUE_BAR,
        items: [
            { name: '北仑一期堆场', value: 672 },
            { name: '北仑三期堆场', value: 548 },
            { name: '梅山国际堆场', value: 431 },
            { name: '大榭招商堆场', value: 386 },
            { name: '穿山港区堆场', value: 335 },
            { name: '镇海集装箱堆场', value: 238 }
        ]
    },
    district: {
        coverage: 10,
        label: '堆场平均周转率',
        value: 4.2,
        unit: '次/月',
        gauge: 42,
        gaugeColor: '#2b7cf3',
        subtitle: '各县区接入停车场分布',
        barGradient: BLUE_BAR,
        items: districts
    }
}
