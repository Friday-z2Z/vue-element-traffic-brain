import { toNum, toRate, formatNumberOrDash, formatRateOrDash, hasValue } from '../../../../utils'

const BLUE_BAR = 'linear-gradient(90deg, #8ec5ff 0%, #2f7cf5 100%)'
const ORANGE_BAR = 'linear-gradient(90deg, #ff9d5c 0%, #ff7a45 100%)'

// ============================================================
// 分布维度解析说明：
// /v1/freight/parking/overview、/v1/freight/yards/overview 的 distribution
// 以及 /v1/freight/reservations/overview 的 enterpriseRankings，
// 返回的 dimension 为编码，编码 → 名称的映射需字典确认（TODO）；
// trans-brain (4).md 仍未提供分组 key 与维度编码说明，字典以 (3).md 为准。
// 另：(4).md 不再声明 distribution 分组记录包含与 overview 同名的指标（total），
// 当前按实际返回取值，取不到 / 接口失败时返回空数组，页面对应列表展示空状态。
// ============================================================

// distribution 分组 → 图例列表；dimension 命中名称字典时用接口数据
// TODO 分组维度 key（如 businessType）待字典确认后替换 DIMENSION_KEY
const DIMENSION_KEY = 'businessType'

function buildChartItems(distribution, colorList) {
    const groups = distribution && (distribution[DIMENSION_KEY] || Object.values(distribution)[0])
    if (!Array.isArray(groups) || !groups.length) return []
    const total = groups.reduce((sum, item) => sum + toNum(item.total), 0)
    return groups.map((item, index) => {
        const value = toNum(item.total)
        return {
            name: String(item.dimension),
            value: hasValue(item.total) ? value : '-',
            rawValue: value,
            percent: total ? `${toRate((value / total) * 100).toFixed(1)}%` : '-',
            color: colorList[index % colorList.length]
        }
    })
}

// enterpriseRankings → 预约排名列表；dimension 为名称时直接展示
function buildRankItems(rankings) {
    if (!Array.isArray(rankings) || !rankings.length) return []
    return rankings.slice(0, 6).map(item => ({
        name: hasValue(item.dimension) ? String(item.dimension) : '-',
        // value 数值用于条长计算；text 为行内展示（缺失 '-'）
        value: toNum(item.total),
        text: hasValue(item.total) ? toNum(item.total).toLocaleString() : '-'
    }))
}

// distribution 区县分组 → 各县区分布列表
function buildDistrictItems(distribution) {
    const groups = distribution && (distribution.regionCode || distribution.region || Object.values(distribution)[0])
    if (!Array.isArray(groups) || !groups.length) return []
    return groups.map(item => ({
        name: hasValue(item.dimension) ? String(item.dimension) : '-',
        // value 数值用于条长计算；text 为行内展示（缺失 '-'）
        value: toNum(item.total),
        text: hasValue(item.total) ? toNum(item.total).toLocaleString() : '-'
    }))
}

// 停车场配置（数据源：/v1/freight/parking/overview + /v1/freight/reservations/overview）
export function buildParkingConfig(overview, reservation) {
    const stat = (overview && overview.overview) || {}
    const reservationStat = (reservation && reservation.overview) || {}
    const distribution = overview && overview.distribution
    const districtItems = buildDistrictItems(distribution)
    return {
        title: '停车场情况',
        stats: [
            { key: 'lots', label: '接入停车场', value: formatNumberOrDash(stat.total), unit: '个', tone: 'blue' },
            { key: 'spaces', label: '停车位总数', value: formatNumberOrDash(stat.capacity), unit: '个', tone: 'light' },
            { key: 'vacancy', label: '停车空置率', value: formatRateOrDash(stat.vacancyRate), unit: '%', tone: 'orange' }
        ],
        chartData: buildChartItems(distribution, ['#2f7cf5', '#1eb57a', '#6aa9f7', '#f5a623', '#f0475f']),
        reservation: {
            note: '停车场今日预约',
            total: formatNumberOrDash(reservationStat.reservationCount),
            barGradient: ORANGE_BAR,
            items: buildRankItems(reservation && reservation.enterpriseRankings)
        },
        district: {
            coverage: overview ? districtItems.length : '-',
            label: '停车位利用率',
            value: formatRateOrDash(stat.utilizationRate),
            unit: '%',
            gauge: toRate(stat.utilizationRate),
            gaugeColor: '#2b7cf3',
            subtitle: '各县区接入停车场分布',
            barGradient: BLUE_BAR,
            items: districtItems
        }
    }
}

// 堆场配置（数据源：/v1/freight/yards/overview + /v1/freight/reservations/overview）
// 结构与停车场完全一致，仅文案 / 数据 / 颜色不同
export function buildYardConfig(overview, reservation) {
    const stat = (overview && overview.overview) || {}
    const reservationStat = (reservation && reservation.overview) || {}
    const distribution = overview && overview.distribution
    const districtItems = buildDistrictItems(distribution)
    return {
        title: '设施情况',
        stats: [
            { key: 'yards', label: '接入堆场', value: formatNumberOrDash(stat.total), unit: '个', tone: 'blue' },
            // TODO 堆场能力 capacity 的计量单位接口未定义（(4).md 仍未给出），暂按万TEU展示
            { key: 'capacity', label: '堆场能力', value: formatNumberOrDash(stat.capacity), unit: '万TEU', tone: 'light' },
            { key: 'vacancy', label: '堆场平均空箱率', value: formatRateOrDash(stat.emptyRate), unit: '%', tone: 'orange' }
        ],
        chartData: buildChartItems(distribution, ['#2f7cf5', '#6aa9f7', '#1eb57a', '#f5a623']),
        reservation: {
            note: '堆场今日预约',
            total: formatNumberOrDash(reservationStat.reservationCount),
            barGradient: BLUE_BAR,
            items: buildRankItems(reservation && reservation.enterpriseRankings)
        },
        district: {
            coverage: overview ? districtItems.length : '-',
            label: '堆场平均周转率',
            // (4).md 已明确 turnoverCount 为周转次数（求和口径），仍无“次/月周转率”百分比口径，展示值待后端确认
            value: formatNumberOrDash(stat.turnoverCount),
            unit: '次/月',
            // 进度环需要百分比，周转次数无对应百分比字段，待后端确认口径前环形比例不填充
            gauge: 0,
            gaugeColor: '#2b7cf3',
            subtitle: '各县区接入堆场分布',
            barGradient: BLUE_BAR,
            items: districtItems
        }
    }
}
