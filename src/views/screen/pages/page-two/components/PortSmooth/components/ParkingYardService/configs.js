import { toNum, toRate, formatNumber } from '../../../../utils'

const BLUE_BAR = 'linear-gradient(90deg, #8ec5ff 0%, #2f7cf5 100%)'
const ORANGE_BAR = 'linear-gradient(90deg, #ff9d5c 0%, #ff7a45 100%)'

// ============================================================
// 分布维度兜底演示数据：
// /v1/freight/parking/overview、/v1/freight/yards/overview 的 distribution
// 以及 /v1/freight/reservations/overview 的 enterpriseRankings，
// 返回的 dimension 为编码，编码 → 名称的映射需字典确认（TODO）。
// 接口分组数据可解析时优先展示接口数据，解析不到时使用以下演示值兜底。
// ============================================================
const FALLBACK_DISTRICTS = [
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

// 停车场业态构成演示数据（dimension 编码映射确认前兜底）
const FALLBACK_PARKING_CHART = [
    { name: '危险运输', value: 10, percent: '17.2%', color: '#2f7cf5' },
    { name: '涉港集卡', value: 9, percent: '15.5%', color: '#1eb57a' },
    { name: '普通货运', value: 15, percent: '25.9%', color: '#6aa9f7' },
    { name: '冷链运输', value: 15, percent: '25.9%', color: '#f5a623' },
    { name: '网络货运', value: 9, percent: '15.5%', color: '#f0475f' }
]

// 堆场类型构成演示数据（dimension 编码映射确认前兜底）
const FALLBACK_YARD_CHART = [
    { name: '集装箱堆场', value: 14, percent: '38.9%', color: '#2f7cf5' },
    { name: '散货堆场', value: 9, percent: '25%', color: '#6aa9f7' },
    { name: '危化品堆场', value: 6, percent: '16.7%', color: '#1eb57a' },
    { name: '空箱堆场', value: 7, percent: '19.4%', color: '#f5a623' }
]

// 预约排名演示数据（enterpriseRankings.dimension 编码映射确认前兜底）
const FALLBACK_PARKING_RESERVATION = [
    { name: '北仑四期停车场', value: 672 },
    { name: '梅山港区停车场', value: 548 },
    { name: '大榭危运停车场', value: 431 },
    { name: '穿山港停车场', value: 386 },
    { name: '甬江物流停车场', value: 335 },
    { name: '镇海化工停车场', value: 238 }
]

const FALLBACK_YARD_RESERVATION = [
    { name: '北仑一期堆场', value: 672 },
    { name: '北仑三期堆场', value: 548 },
    { name: '梅山国际堆场', value: 431 },
    { name: '大榭招商堆场', value: 386 },
    { name: '穿山港区堆场', value: 335 },
    { name: '镇海集装箱堆场', value: 238 }
]

// distribution 分组 → 图例列表；dimension 命中名称字典时用接口数据
// TODO 分组维度 key（如 businessType）待字典确认后替换 DIMENSION_KEY
const DIMENSION_KEY = 'businessType'

function buildChartItems(distribution, fallback, colorList) {
    const groups = distribution && (distribution[DIMENSION_KEY] || Object.values(distribution)[0])
    if (!Array.isArray(groups) || !groups.length) return fallback
    const total = groups.reduce((sum, item) => sum + toNum(item.total), 0)
    return groups.map((item, index) => {
        const value = toNum(item.total)
        return {
            name: String(item.dimension),
            value,
            percent: total ? `${toRate((value / total) * 100).toFixed(1)}%` : '0%',
            color: colorList[index % colorList.length]
        }
    })
}

// enterpriseRankings → 预约排名列表；dimension 为名称时直接展示
function buildRankItems(rankings, fallback) {
    if (!Array.isArray(rankings) || !rankings.length) return fallback
    return rankings.slice(0, 6).map(item => ({
        name: String(item.dimension),
        value: toNum(item.total)
    }))
}

// distribution 区县分组 → 各县区分布列表
function buildDistrictItems(distribution, fallback) {
    const groups = distribution && (distribution.regionCode || distribution.region || Object.values(distribution)[0])
    if (!Array.isArray(groups) || !groups.length) return fallback
    return groups.map(item => ({
        name: String(item.dimension),
        value: toNum(item.total)
    }))
}

// 停车场配置（数据源：/v1/freight/parking/overview + /v1/freight/reservations/overview）
export function buildParkingConfig(overview, reservation) {
    const stat = (overview && overview.overview) || {}
    const reservationStat = (reservation && reservation.overview) || {}
    const distribution = overview && overview.distribution
    return {
        title: '停车场情况',
        stats: [
            { key: 'lots', label: '接入停车场', value: formatNumber(stat.total), unit: '个', tone: 'blue' },
            { key: 'spaces', label: '停车位总数', value: formatNumber(stat.capacity), unit: '个', tone: 'light' },
            { key: 'vacancy', label: '停车空置率', value: String(toRate(stat.vacancyRate)), unit: '%', tone: 'orange' }
        ],
        chartData: buildChartItems(distribution, FALLBACK_PARKING_CHART, ['#2f7cf5', '#1eb57a', '#6aa9f7', '#f5a623', '#f0475f']),
        reservation: {
            note: '停车场今日预约',
            total: formatNumber(reservationStat.reservationCount),
            barGradient: ORANGE_BAR,
            items: buildRankItems(reservation && reservation.enterpriseRankings, FALLBACK_PARKING_RESERVATION)
        },
        district: {
            coverage: buildDistrictItems(distribution, FALLBACK_DISTRICTS).length,
            label: '停车位利用率',
            value: toRate(stat.utilizationRate),
            unit: '%',
            gauge: toRate(stat.utilizationRate),
            gaugeColor: '#2b7cf3',
            subtitle: '各县区接入停车场分布',
            barGradient: BLUE_BAR,
            items: buildDistrictItems(distribution, FALLBACK_DISTRICTS)
        }
    }
}

// 堆场配置（数据源：/v1/freight/yards/overview + /v1/freight/reservations/overview）
// 结构与停车场完全一致，仅文案 / 数据 / 颜色不同
export function buildYardConfig(overview, reservation) {
    const stat = (overview && overview.overview) || {}
    const reservationStat = (reservation && reservation.overview) || {}
    const distribution = overview && overview.distribution
    return {
        title: '设施情况',
        stats: [
            { key: 'yards', label: '接入堆场', value: formatNumber(stat.total), unit: '个', tone: 'blue' },
            // TODO 堆场能力 capacity 的计量单位待接口确认，暂按万TEU展示
            { key: 'capacity', label: '堆场能力', value: String(toRate(stat.capacity)), unit: '万TEU', tone: 'light' },
            { key: 'vacancy', label: '堆场平均空箱率', value: String(toRate(stat.emptyRate)), unit: '%', tone: 'orange' }
        ],
        chartData: buildChartItems(distribution, FALLBACK_YARD_CHART, ['#2f7cf5', '#6aa9f7', '#1eb57a', '#f5a623']),
        reservation: {
            note: '堆场今日预约',
            total: formatNumber(reservationStat.reservationCount),
            barGradient: BLUE_BAR,
            items: buildRankItems(reservation && reservation.enterpriseRankings, FALLBACK_YARD_RESERVATION)
        },
        district: {
            coverage: buildDistrictItems(distribution, FALLBACK_DISTRICTS).length,
            label: '堆场平均周转率',
            // TODO 周转率接口仅返回周转次数（turnoverCount），无次/月口径，展示值待后端确认
            value: toRate(stat.turnoverCount),
            unit: '次/月',
            // 进度环需要百分比，周转次数无对应百分比字段，环形比例暂按演示值兜底
            gauge: 42,
            gaugeColor: '#2b7cf3',
            subtitle: '各县区接入堆场分布',
            barGradient: BLUE_BAR,
            items: buildDistrictItems(distribution, FALLBACK_DISTRICTS)
        }
    }
}
