import {
    getBusArrivals,
    getBusRoutes,
    getDrivingDeclarations,
    getDrivingEvaluations,
    getDrivingSchoolDetail,
    getDrivingSchoolCoaches,
    getDrivingSchoolDeclarations,
    getDrivingSchoolSites,
    getDrivingSchoolVehicles,
    getDrivingSchoolsOverview,
    getHolidayRecords,
    getHolidays,
    getPassengerOverview,
    getPassengerStations,
    getPassengerUrbanRegions,
    getRepairEnterprisesOverview,
    getRepairEvaluationsOverview,
    getRepairPractitionersOverview,
    getRepairVehicleTypesOverview,
    getRepairWasteOverview,
    getStationPassengerTrend,
    getStations,
    getStationsOverview,
    getTravelCapacityOverview,
    getTravelCapacitySubjects,
    getTravelMapFeatures,
    getTravelWarnings,
    getTravelWarningsOverview
} from '@/api/screen/travel'

const COLORS = ['#1E4F8F', '#2D87FF', '#FF8A3D', '#2FBF9B', '#7C5CFF', '#22C6F0', '#1EB57A', '#7FA9F5', '#EF4F6D', '#F5A623', '#9DB4D6']
const GRADE_COLOR = { I: '#117BF4', II: '#5AA6FF', III: '#9CCBFF', AA: '#117BF4', A: '#1EB57A', B: '#5AA6FF', C: '#F5A623', D: '#EF4F6D' }
const GRADE_LABEL = { I: '一级', II: '二级', III: '三级', AA: 'AA级', A: 'A级', B: 'B级', C: 'C级', D: 'D级' }
const STATION_LABEL = { parking: '停车场', bus: '公交站', rail: '轨道站', bike: '公共自行车' }
const INDUSTRY_LABEL = {
    rail: '轨道交通',
    bus: '城市公交',
    taxi: '巡游出租车',
    onlineTaxi: '网约出租车',
    ship: '客运船舶',
    coach: '两客车',
    bike: '互联网租赁自行车(电动车)'
}
const PASSENGER_MODE = {
    rail: { name: '轨道交通', dot: '#1a1a24' },
    metro: { name: '轨道交通', dot: '#1a1a24' },
    bus: { name: '城市公交', dot: '#2b7bff' },
    taxi: { name: '巡游出租车', dot: '#3cb878' },
    online: { name: '网约出租车', dot: '#f97316' },
    lkb: { name: '两客车', dot: '#0ea5e9' },
    bike: { name: '互联网租赁自行车(电动车)', dot: '#5561a3' },
    road: { name: '公路', dot: '#17b5bf' },
    water: { name: '客运船舶', dot: '#a9c8f5' },
    ship: { name: '客运船舶', dot: '#a9c8f5' },
    air: { name: '民航', dot: '#9CCBF7' }
}
// 城市客运区县分布的分方式色板（与原型一致），键序即图例与堆叠顺序。
// 注意：城市客运数据的 transportMode 实际为 rail/road/water（同客运量总览表格口径：
// rail→轨道交通、water→客运船舶），不得沿用城际的「铁路/水路」叫法。
const URBAN_DISTRICT_MODE = {
    metro: { name: '轨道交通', color: '#1B2438' },
    rail: { name: '轨道交通', color: '#1B2438' },
    bus: { name: '城市公交', color: '#2C87FF' },
    road: { name: '公路', color: '#17B5BF' },
    taxi: { name: '巡游出租车', color: '#50CD68' },
    online: { name: '网约出租车', color: '#F97316' },
    lkb: { name: '两客车', color: '#0EA5E9' },
    bike: { name: '互联网租赁自行车(电动车)', color: '#5561A3' },
    water: { name: '客运船舶', color: '#7BA8D4' },
    ship: { name: '客运船舶', color: '#7BA8D4' }
}
const URBAN_DISTRICT_ORDER = ['metro', 'rail', 'bus', 'road', 'taxi', 'online', 'lkb', 'bike', 'water', 'ship']
const INTERCITY_MODE = {
    road: { name: '公路', color: '#2B7BEA' },
    rail: { name: '铁路', color: '#1E5BB8' },
    water: { name: '水路', color: '#57B0F5' },
    air: { name: '民航', color: '#9CCBF7' }
}
const WARNING_TYPE = {
    license: '证照预警',
    annualReview: '道路运输证年审逾期',
    operationCert: '经营许可证逾期',
    permit: '包车超越许可事项',
    filingCheck: '备案核查预警',
    speeding: '超速驾驶',
    fatigue: '疲劳驾驶',
    noSatellite: '卫星定位未正常开启',
    illegalHighway: '违规高速通行',
    video: '视频异常',
    hotWork: '动火作业预警',
    tempPower: '临时用电预警',
    device: '设备异常',
    weather: '恶劣天气预警',
    checkin: '打卡异常',
    virtualLocation: '虚拟定位预警'
}
const WARNING_STATUS = { pending: '未处置', processing: '处置中', disposed: '已处置' }
const STAFF_TYPE = {
    inspector: '检验员',
    manager: '负责人',
    mechanic: '维修员',
    clerk: '业务员',
    other: '其他人员'
}
const STAFF_COLOR = {
    manager: '#1f4e99',
    mechanic: '#3b82f6',
    clerk: '#f5a623',
    other: '#8ecae6',
    inspector: '#22c7a5'
}
const VEHICLE_TYPE = {
    accident: { name: '事故车辆', color: '#EF4F6D' },
    exhaust: { name: '尾气治理', color: '#2D87FF' },
    other: { name: '其他', color: '#9CCBFF' }
}
const HOLIDAY_MODE = {
    road: { name: '公路', color: '#8B5CF6' },
    rail: { name: '铁路', color: '#22B573' },
    water: { name: '水路', color: '#F5892A' },
    air: { name: '民航', color: '#2D7BFF' }
}

const SUBJECT = {
    staff: { subjectType: 'practitioner', unit: '人', label: '从业人员' },
    vehicle: { subjectType: 'vehicle', unit: '辆', label: '备案车辆' },
    company: { subjectType: 'enterprise', unit: '个', label: '营运公司' },
    line: { subjectType: 'route', unit: '条', label: '线路数' }
}

const regionNames = {}

const DRILL_INDUSTRY = {
    metro: 'rail',
    bus: 'bus',
    taxi: 'taxi',
    net: 'onlineTaxi',
    bike: 'bike',
    ebike: 'electricBike',
    pbike: 'publicBike',
    lkb: 'coach',
    lkp: 'charter',
    ship: 'ship'
}
const QUALIFICATION = { normal: '正常', expired: '逾期', added: '新增' }
const QUALIFICATION_CODE = { 正常: 'normal', 逾期: 'expired', 新增: 'added', za: 'normal', lq: 'expired', xz: 'added' }
const GENDER_LABEL = { male: '男', female: '女' }
const OPERATING_LABEL = { on_duty: '在岗', resigned: '离职', normal: '正常', suspended: '停运', warning: '预警' }
const LABEL_INDUSTRY = {
    轨道交通: 'rail',
    城市公交: 'bus',
    公交车: 'bus',
    巡游出租车: 'taxi',
    网约出租车: 'onlineTaxi',
    互联网租赁自行车: 'bike',
    '互联网租赁自行车(电动车)': 'bike',
    互联网租赁电动车: 'electricBike',
    公共自行车: 'publicBike',
    两客车: 'coach',
    两客班车: 'coach',
    两客包车: 'charter',
    客运船舶: 'ship',
    客船: 'ship'
}
export function yearOf(value) {
    const match = String(value || '').match(/(\d{4})/)
    return match ? Number(match[1]) : undefined
}

export function monthOf(value) {
    const match = String(value || '').match(/(\d{4})-(\d{2})/)
    return match ? `${match[1]}-${match[2]}` : undefined
}

// 记录列表里最新的统计月份（YYYY-MM）；用于把页面默认月份对齐到数据批次，
// 避免“默认当前月没有快照记录”时整表空白。
export function latestMonthOf(rows) {
    let latest = ''
    ;(rows || []).forEach(row => {
        const month = monthOf(row && row.recordDate)
        if (month && month > latest) latest = month
    })
    return latest
}

export function countText(value) {
    if (value === null || value === undefined || value === '') return '-'
    const num = Number(value)
    if (Number.isNaN(num)) return '-'
    return num.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
}

export function plainNumber(value) {
    if (value === null || value === undefined || value === '') return null
    const num = Number(value)
    return Number.isNaN(num) ? null : num
}

function clean(params) {
    const result = {}
    Object.keys(params || {}).forEach(key => {
        const value = params[key]
        if (value !== undefined && value !== null && value !== '') result[key] = value
    })
    return result
}

export function pickBoard(res) {
    if (!res || !res.data) return null
    if (res.meta && res.meta.dataState === 'NO_DATA') return null
    if (res.data.dataState === 'NO_DATA') return null
    return res.data
}

function rememberRegion(code, name) {
    if (code && name) regionNames[String(code)] = name
}

export function regionLabel(code, fallback) {
    if (fallback) return fallback
    if (!code) return '-'
    return regionNames[String(code)] || String(code)
}

function dist(board, key) {
    const group = board && board.distribution && board.distribution[key]
    return Array.isArray(group) ? group : []
}

function details(board) {
    const list = board && board.details && board.details.list
    return Array.isArray(list) ? list : []
}

function sumDefined(values) {
    let seen = false
    let total = 0
    values.forEach(value => {
        const num = plainNumber(value)
        if (num === null) return
        seen = true
        total += num
    })
    return seen ? total : null
}

function stock(row) {
    if (!row) return null
    return sumDefined([row.normalCount, row.expiredCount, row.newCount])
}

function percentText(value) {
    const num = plainNumber(value)
    if (num === null) return '-'
    return num.toFixed(2)
}

function colorAt(index) {
    return COLORS[index % COLORS.length]
}

async function fetchPages(request, params) {
    const rows = []
    let page = 1
    let total = Infinity
    while (rows.length < total && page <= 20) {
        const res = await request(clean({ ...params, page, pageSize: 100 }))
        const data = (res && res.data) || {}
        const list = Array.isArray(data.list) ? data.list : []
        total = Number(data.total || 0)
        rows.push(...list)
        if (!list.length) break
        page += 1
    }
    return rows
}

let stationTask = null

export function loadAllStations() {
    if (!stationTask) {
        stationTask = fetchPages(getStations, {}).then(rows => {
            rows.forEach(row => rememberRegion(row.regionCode, row.regionName))
            return rows
        }).catch(error => {
            stationTask = null
            throw error
        })
    }
    return stationTask
}

export async function loadStationOverview(year) {
    const board = pickBoard(await getStationsOverview(clean({ year: yearOf(year) })).catch(() => null))
    const byType = {}
    dist(board, 'type').forEach(item => {
        byType[item.dimension] = plainNumber(item.total)
    })
    return ['parking', 'bus', 'rail', 'bike'].map(key => ({
        key,
        value: countText(board ? byType[key] : null)
    }))
}

export function stationRowsFrom(list) {
    return (list || []).map(row => ({
        id: row.id,
        name: row.name || '-',
        type: row.type || '',
        typeLabel: STATION_LABEL[row.type] || row.type || '-',
        district: row.regionName || regionLabel(row.regionCode),
        longitude: row.longitude,
        latitude: row.latitude,
        capacity: row.capacity,
        status: row.status
    }))
}

export async function loadBusRoutes() {
    const rows = await fetchPages(getBusRoutes, {})
    return rows.map(row => ({
        id: row.id,
        label: row.name || row.id,
        startStation: row.startStation,
        endStation: row.endStation,
        direction: row.direction
    }))
}

export async function loadBusArrivals(filters) {
    const rows = await fetchPages(getBusArrivals, filters)
    return rows.map((row, index) => ({
        key: row.id || index,
        routeId: row.routeId,
        plate: row.plateNo || row.assetId || '-',
        direction: row.direction === 'inbound' ? '下行' : (row.direction === 'outbound' ? '上行' : (row.direction || '-')),
        current: row.currentStopName || '-',
        speed: plainNumber(row.speedKmh) === null ? '-' : String(row.speedKmh),
        next: row.nextStopName || '-',
        distance: plainNumber(row.distanceM) === null ? '-' : `${row.distanceM} m`
    }))
}

function gradeLabel(code) {
    if (!code) return '-'
    return GRADE_LABEL[code] || String(code)
}

export async function loadDrivingSchool(year) {
    const board = pickBoard(await getDrivingSchoolsOverview(clean({ year: yearOf(year) })).catch(() => null))
    const overview = (board && board.overview) || {}
    const rows = details(board)
    rows.forEach(row => rememberRegion(row.regionCode, row.regionName))
    // 区县名称优先取本批次明细里的 regionName，避免兜底显示成地区代码
    const namesByCode = {}
    rows.forEach(row => {
        if (row.regionCode && row.regionName) namesByCode[String(row.regionCode)] = row.regionName
    })
    const levels = dist(board, 'grade').map(item => ({
        key: item.dimension,
        label: gradeLabel(item.dimension),
        value: plainNumber(item.total) || 0,
        color: GRADE_COLOR[item.dimension] || '#117BF4'
    }))
    return {
        total: countText(board ? overview.total : null),
        levels,
        regions: dist(board, 'regionCode').map(item => ({
            name: item.dimensionLabel || namesByCode[String(item.dimension)] || regionLabel(item.dimension),
            value: plainNumber(item.total) || 0
        })).filter(item => item.value > 0),
        // 区县学员数：regionCode 分组行里同样带了 studentCount 合计
        regionStudents: dist(board, 'regionCode').map(item => ({
            name: item.dimensionLabel || namesByCode[String(item.dimension)] || regionLabel(item.dimension),
            value: plainNumber(item.studentCount) || 0
        })).filter(item => item.value > 0),
        indicators: {
            coach: countText(board ? overview.coachCount : null),
            car: countText(board ? overview.vehicleCount : null),
            site: countText(board ? overview.siteCount : null),
            student: countText(board ? overview.studentCount : null)
        },
        companies: rows.map(schoolRecord)
    }
}

// 驾培学员变化趋势：SNAPSHOT 口径每年一期批次，按年份逐次查询后拼成
// 近七年（endYear-6 ~ endYear）学员总数序列，只保留有数据的年份。
export async function loadDrivingStudentTrend(endYear) {
    const end = yearOf(endYear) || new Date().getFullYear()
    const years = []
    for (let year = end - 6; year <= end; year++) years.push(year)
    const boards = await Promise.all(years.map(year =>
        getDrivingSchoolsOverview(clean({ year }))
            .then(res => pickBoard(res))
            .catch(() => null)
    ))
    return years
        .map((year, index) => {
            const overview = (boards[index] && boards[index].overview) || {}
            return { year, value: plainNumber(overview.studentCount) }
        })
        .filter(item => item.value !== null)
}

// 驾培学员月度趋势：数据集为 SNAPSHOT 口径（每年一期年度批次），没有真实
// 月度序列；用上一年年末与当年年末两期学员总数做线性插值，生成当年
// 1~12 月的演示曲线，供"月度"口径的趋势图使用。
export async function loadDrivingStudentMonthly(year) {
    const end = yearOf(year) || new Date().getFullYear()
    const [prev, current] = await Promise.all([
        getDrivingSchoolsOverview(clean({ year: end - 1 }))
            .then(res => pickBoard(res))
            .catch(() => null),
        getDrivingSchoolsOverview(clean({ year: end }))
            .then(res => pickBoard(res))
            .catch(() => null)
    ])
    const endValue = plainNumber(current && current.overview && current.overview.studentCount)
    if (endValue === null) return []
    const startValue = plainNumber(prev && prev.overview && prev.overview.studentCount)
    return Array.from({ length: 12 }, (_, index) => {
        const month = index + 1
        // 缺上一年批次时退化为当年年末值的平稳曲线
        const value = startValue === null
            ? endValue
            : Math.round(startValue + (endValue - startValue) * month / 12)
        return { month: `${month}月`, value }
    })
}

function schoolRecord(row) {
    return {
        name: row.name || '-',
        district: row.regionName || regionLabel(row.regionCode),
        level: gradeLabel(row.grade),
        cars: plainNumber(row.vehicleCount),
        coaches: plainNumber(row.coachCount),
        students: plainNumber(row.studentCount),
        status: row.operatingStatus || '-',
        creditCode: row.creditCode || '-',
        address: row.address || '-',
        filingStatus: row.filingStatus || '',
        schoolId: row.id,
        fields: [],
        vehicles: [],
        teachers: [],
        hours: [],
        lng: row.longitude,
        lat: row.latitude,
        code: row.id || row.recordCode
    }
}

export function evaluationCompany(row) {
    const grade = row.evaluationGrade
    const tone = grade === 'yellow' ? 'orange' : (grade || 'blue')
    const code = grade === 'blue' ? '蓝码' : (grade === 'green' ? '绿码' : (grade === 'yellow' ? '黄码' : (grade || '-')))
    return {
        name: row.name || '-',
        district: row.regionName || regionLabel(row.regionCode),
        level: code,
        code,
        tone,
        rate: plainNumber(row.passRate),
        creditCode: row.recordCode || '-',
        address: '-',
        students: '-',
        coaches: '-',
        cars: '-',
        status: '-',
        // 关联驾培企业的钥匙：详情弹窗用它拉取企业档案和四类明细。
        schoolId: row.schoolId || '',
        fields: [],
        vehicles: [],
        teachers: [],
        hours: [],
        lng: row.longitude,
        lat: row.latitude,
        codeId: row.id
    }
}

export async function loadDrivingEvaluations(params) {
    const grade = params && params.evaluationGrade
    const rows = await fetchPages(getDrivingEvaluations, clean({
        year: yearOf(params && params.year),
        month: monthOf(params && params.month),
        evaluationGrade: grade === 'orange' ? 'yellow' : grade,
        keyword: params && params.keyword
    })).catch(() => [])
    rows.forEach(row => rememberRegion(row.regionCode, row.regionName))
    return rows.map((row, index) => ({
        ...evaluationCompany(row),
        recordDate: row.recordDate || '',
        key: row.id || index,
        seq: index + 1
    }))
}

const DECLARATION_STAGE = { subjectOne: '科目一', subjectTwo: '科目二', subjectThree: '科目三' }
const DECLARATION_STATUS = { pending: '待审核', done: '已审核', invalid: '已作废' }

// 驾培企业档案 + 四类明细（教练车/教学场地/教练员/学时申报），
// 装配成驾培企业详情弹窗需要的完整模型；档案不存在时返回 null。
export async function loadDrivingSchoolProfile(schoolId) {
    const id = plainNumber(schoolId)
    if (id === null) return null
    const archive = pickBoard(await getDrivingSchoolDetail(id, {}).catch(() => null))
    if (!archive) return null
    const related = request => fetchPages(params => request(id, params), {})
    const [vehicles, coaches, sites, declarations] = await Promise.all([
        related(getDrivingSchoolVehicles).catch(() => []),
        related(getDrivingSchoolCoaches).catch(() => []),
        related(getDrivingSchoolSites).catch(() => []),
        related(getDrivingSchoolDeclarations).catch(() => [])
    ])
    ;[...vehicles, ...coaches, ...sites, ...declarations].forEach(row =>
        rememberRegion(row.regionCode, row.regionName))
    return {
        name: archive.name || '-',
        creditCode: archive.creditCode || '-',
        address: archive.address || '-',
        level: gradeLabel(archive.grade),
        students: plainNumber(archive.studentCount),
        coaches: plainNumber(archive.coachCount),
        cars: plainNumber(archive.vehicleCount),
        sites: plainNumber(archive.siteCount),
        status: archive.operatingStatus || '-',
        filingStatus: archive.filingStatus || '',
        district: archive.regionName || regionLabel(archive.regionCode),
        lng: archive.longitude == null ? undefined : Number(archive.longitude),
        lat: archive.latitude == null ? undefined : Number(archive.latitude),
        code: String(archive.id || schoolId),
        vehicles: vehicles.map(row => ({
            plate: row.plateNumber || '-',
            color: row.plateColor || '-',
            model: row.trainingModel || '-',
            scrap: row.scrapStatus || '-',
            record: row.filingStatus || '-'
        })),
        fields: sites.map(row => ({
            code: row.recordCode || '-',
            name: row.name || '-',
            area: row.area,
            main: row.mainSite === '是',
            status: row.status || '-',
            school: archive.name || '-',
            district: row.regionName || regionLabel(row.regionCode),
            level: gradeLabel(row.grade),
            address: row.address || '-',
            cars: plainNumber(row.vehicleCount),
            updatedAt: row.recordDate || '',
            lng: row.longitude == null ? undefined : Number(row.longitude),
            lat: row.latitude == null ? undefined : Number(row.latitude)
        })),
        teachers: coaches.map(row => ({
            code: row.recordCode || '-',
            name: row.name || '-',
            gender: GENDER_LABEL[row.gender] || row.gender || '-',
            record: row.filingStatus || '-'
        })),
        hours: declarations.map(row => ({
            name: row.studentName || '-',
            code: row.studentNumber || '-',
            part: DECLARATION_STAGE[row.stage] || row.stage || '-',
            hours: row.hours == null ? '-' : row.hours,
            model: row.trainingModel || '-',
            status: DECLARATION_STATUS[row.status] || row.status || '-',
            sendDate: row.submittedOn || '-',
            auditDate: row.reviewedOn || '-',
            result: row.reviewResult || '-'
        }))
    }
}

export async function loadStudyStage(month) {
    const board = pickBoard(await getDrivingDeclarations(clean({
        year: yearOf(month),
        month: monthOf(month)
    })).catch(() => null))
    const names = {}
    details(board).forEach(row => {
        if (row.schoolId && !names[String(row.schoolId)]) names[String(row.schoolId)] = row.name
    })
    const rows = dist(board, 'schoolId').map(item => ({
        name: names[String(item.dimension)] || `驾校${item.dimension}`,
        total: countText(item.total),
        pending: countText(item.pendingCount),
        done: countText(item.doneCount),
        invalid: countText(item.invalidCount)
    }))
    return {
        total: countText(board && board.overview ? board.overview.total : null),
        rows,
        // 数据批次所在月份，供页面把默认月份对齐到实际有申报记录的月份。
        month: latestMonthOf(details(board))
    }
}

export async function loadRepairEnterprises(year, grain) {
    const [enterprise, waste] = await Promise.all([
        getRepairEnterprisesOverview(clean({ year: yearOf(year), grain: grain || 'month' })).catch(() => null),
        getRepairWasteOverview(clean({ year: yearOf(year) })).catch(() => null)
    ])
    const board = pickBoard(enterprise)
    const wasteBoard = pickBoard(waste) || (board && board.waste)
    const overview = (board && board.overview) || {}
    const levels = dist(board, 'grade').map(item => ({
        key: item.dimension,
        label: gradeLabel(item.dimension),
        value: plainNumber(item.total) || 0,
        color: GRADE_COLOR[item.dimension] || '#117BF4'
    }))
    const trend = (board && board.trend) || []
    const wasteTypes = dist(wasteBoard, 'wasteType').map((item, index) => ({
        name: item.dimension || '-',
        value: plainNumber(item.quantity),
        unit: '吨',
        color: colorAt(index)
    })).filter(item => item.value !== null)
    return {
        total: countText(board ? overview.total : null),
        sample: countText(board ? overview.modelShopCount : null),
        levels,
        trend: trend.map(item => plainNumber(item.total)).filter(item => item !== null),
        trendLabels: trend.map(item => String(item.dimension || '')),
        wasteTypes,
        companies: details(board).map(row => ({
            name: row.name || '-',
            district: row.regionName || regionLabel(row.regionCode),
            level: gradeLabel(row.grade),
            scope: '-',
            platform: '-',
            status: row.status === 'normal' ? '正常' : (row.status === 'inactive' ? '停业' : (row.status || '-')),
            staff: plainNumber(row.employeeCount),
            creditCode: row.recordCode || '-',
            licenseNo: '-',
            companyType: '-',
            legalPerson: '-',
            newEnergy: '-',
            sample: row.modelShop ? '样板店' : '-',
            address: '-',
            owner: '-',
            phone: '-',
            yearlyVolume: '-',
            updatedAt: row.recordDate || '-',
            score: '-',
            ratedAt: '-',
            audit: '-',
            pass: null,
            credit: gradeLabel(row.grade),
            recordDate: row.recordDate || '-',
            lng: row.longitude,
            lat: row.latitude,
            code: row.id
        }))
    }
}

// 汽修企业数-数量趋势图：随「月度/年度」下拉联动。
// 月度返回所选年度近几个月的期末企业数，年度返回 2020 年起逐年期末企业数。
export async function loadRepairEnterpriseTrend(year, grain) {
    const board = pickBoard(await getRepairEnterprisesOverview(clean({
        year: yearOf(year),
        grain: grain || 'month'
    })).catch(() => null))
    const trend = (board && board.trend) || []
    return {
        trend: trend.map(item => plainNumber(item.total)).filter(item => item !== null),
        trendLabels: trend.map(item => String(item.dimension || ''))
    }
}

// 维修车辆数-数量趋势图：按维修车辆类型台账的月度/年度维修辆次联动。
export async function loadRepairVehicleTrend(year, grain) {
    const board = pickBoard(await getRepairVehicleTypesOverview(clean({
        year: yearOf(year),
        grain: grain || 'month'
    })).catch(() => null))
    const trend = (board && board.trend) || []
    return {
        trend: trend.map(item => plainNumber(item.vehicleCount)).filter(item => item !== null),
        trendLabels: trend.map(item => String(item.dimension || ''))
    }
}

export async function loadRepairEvaluation(params) {
    // 信用评价(credit)与服务质量评价(quality)共用同一数据集，
    // 必须按 evaluationType 拆分口径，否则饼图/趋势会把两类评价混在一起。
    const options = typeof params === 'string' ? { month: params } : (params || {})
    const board = pickBoard(await getRepairEvaluationsOverview(clean({
        year: yearOf(options.month),
        month: monthOf(options.month),
        evaluationType: options.evaluationType
    })).catch(() => null))
    const grades = dist(board, 'grade').map(item => ({
        name: gradeLabel(item.dimension),
        value: plainNumber(item.total) || 0,
        percent: `${percentText(item.share)}%`,
        color: GRADE_COLOR[item.dimension] || colorAt(0)
    }))
    const trend = (board && board.trend) || []
    return {
        grades,
        trend: trend.map(item => plainNumber(item.score)).filter(item => item !== null),
        labels: trend.map(item => String(item.dimension || ''))
    }
}

// 维修车辆类型分布：月份口径的事故车辆/尾气治理/其他维修辆次，
// 供「维修车辆数-维修车辆类型」饼图按月联动查询。
// 同时返回年内有数据的最新月份（grain=month 趋势的最后一个点），
// 供页面把默认月份对齐到实际批次月份，避免默认当前月无快照导致整图空白。
export async function loadRepairVehicleTypes(month) {
    const year = yearOf(month)
    const [monthRes, trendRes] = await Promise.all([
        getRepairVehicleTypesOverview(clean({ year, month: monthOf(month) })).catch(() => null),
        getRepairVehicleTypesOverview(clean({ year, grain: 'month' })).catch(() => null)
    ])
    const board = pickBoard(monthRes)
    const types = dist(board, 'vehicleType').map((item, index) => {
        const meta = VEHICLE_TYPE[item.dimension]
        return {
            name: meta ? meta.name : item.dimension || '-',
            value: plainNumber(item.vehicleCount) || 0,
            unit: '辆次',
            color: meta ? meta.color : colorAt(index)
        }
    }).filter(item => item.value !== null)
    const latest = ((pickBoard(trendRes) && pickBoard(trendRes).trend) || [])
        .map(item => String(item.dimension || ''))
        .filter(dim => /^\d{4}-\d{2}$/.test(dim))
        .sort()
        .pop() || null
    return { types, latest }
}

export async function loadRepairStaff(month) {
    const board = pickBoard(await getRepairPractitionersOverview(clean({
        year: yearOf(month),
        month: monthOf(month)
    })).catch(() => null))
    const trend = (board && board.trend) || []
    return {
        trend: trend.map(item => ({
            value: plainNumber(item.personnelCount != null ? item.personnelCount : item.total),
            mom: item.monthOnMonth != null ? item.monthOnMonth : item.chainRatio,
            yoy: item.yearOnYear,
            registered: plainNumber(item.newCount != null ? item.newCount : item.registeredCount)
        })),
        labels: trend.map(item => String(item.dimension || '')),
        types: dist(board, 'type').map((item, index) => ({
            name: STAFF_TYPE[item.dimension] || item.dimension || '-',
            value: plainNumber(item.personnelCount != null ? item.personnelCount : item.total) || 0,
            unit: '人',
            color: STAFF_COLOR[item.dimension] || colorAt(index)
        }))
    }
}

function capacityCategories(board) {
    return dist(board, 'industryCode').map((item, index) => ({
        key: item.dimension,
        name: INDUSTRY_LABEL[item.dimension] || item.dimension || '-',
        color: colorAt(index)
    }))
}

function formatSlices(board) {
    const rows = dist(board, 'industryCode')
    return rows.map((item, index) => {
        const value = stock(item)
        const share = item.shares && plainNumber(item.shares.normalCount) != null
            ? item.shares.normalCount
            : item.share
        return {
            name: INDUSTRY_LABEL[item.dimension] || item.dimension || '-',
            key: item.dimension,
            value: value || 0,
            color: colorAt(index),
            percent: percentText(share)
        }
    })
}

export async function loadCapacitySubject(key, year) {
    const meta = SUBJECT[key] || SUBJECT.vehicle
    const params = clean({ year: yearOf(year), subjectType: meta.subjectType })
    const board = pickBoard(await getTravelCapacityOverview(params).catch(() => null))
    if (!board) {
        return {
            total: '-',
            unit: meta.unit,
            label: meta.label,
            format: [],
            districts: [],
            categories: [],
            trend: []
        }
    }
    const regions = dist(board, 'regionCode')
    const regionBoards = await Promise.all(regions.map(async item => {
        const child = pickBoard(await getTravelCapacityOverview(clean({
            ...params,
            regionCode: item.dimension
        })).catch(() => null))
        details(child).forEach(row => rememberRegion(row.regionCode, row.regionName))
        return { code: item.dimension, row: item, board: child }
    }))
    details(board).forEach(row => rememberRegion(row.regionCode, row.regionName))
    const categories = capacityCategories(board)
    const districts = regionBoards.map(item => {
        const byCode = {}
        dist(item.board, 'industryCode').forEach(slice => {
            byCode[slice.dimension] = stock(slice) || 0
        })
        const segments = categories.map(category => ({
            key: category.key,
            color: category.color,
            value: byCode[category.key] || 0
        }))
        const total = stock(item.row) || 0
        const segmentSum = segments.reduce((sum, part) => sum + part.value, 0)
        if (!segmentSum && total && segments.length) segments[0].value = total
        return {
            name: regionLabel(item.code),
            total,
            segments
        }
    })
    const trend = (board.trend || []).map(item => ({
        label: String(item.dimension || ''),
        normal: plainNumber(item.normalCount) || 0,
        expired: plainNumber(item.expiredCount) || 0,
        added: plainNumber(item.newCount) || 0
    }))
    return {
        total: countText(stock(board.overview)),
        unit: meta.unit,
        label: meta.label,
        format: formatSlices(board),
        districts,
        categories,
        trend
    }
}

function textOrDash(value) {
    if (value === null || value === undefined || value === '') return '-'
    return String(value)
}

function industryCodeOf(modeKey, modeName) {
    if (modeKey && modeKey !== 'all' && DRILL_INDUSTRY[modeKey]) return DRILL_INDUSTRY[modeKey]
    if (modeName && LABEL_INDUSTRY[modeName]) return LABEL_INDUSTRY[modeName]
    return undefined
}

function tripText(value) {
    const num = plainNumber(value)
    return num === null ? '-' : `${num} 班/日`
}

function capacityRow(row, dimension) {
    const industry = row.industryCode
    const company = textOrDash(row.enterpriseName || (dimension === 'company' ? row.name : ''))
    return {
        name: textOrDash(dimension === 'vehicle' ? (row.plateNo || row.name) : row.name),
        company,
        mode: INDUSTRY_LABEL[industry] || textOrDash(industry),
        modeKey: industry || '',
        vehicleType: textOrDash(row.vehicleType),
        cert: textOrDash(row.certificateName),
        expire: textOrDash(row.validUntil),
        status: QUALIFICATION[row.qualificationStatus] || '-',
        district: textOrDash(row.regionName),
        scope: textOrDash(row.businessScope),
        origin: textOrDash(row.originDestination),
        frequency: tripText(row.dailyTrips),
        validityRule: row.validityRule || '',
        overdueRule: row.overdueRule || '',
        approvedCapacity: row.approvedCapacity,
        vehicleCount: row.vehicleCount,
        mileage: row.mileage,
        archiveNo: row.archiveNo || ''
    }
}

function capacityPeriod(month, year) {
    const raw = String(month == null ? '' : month)
    const full = raw.match(/(\d{4})-(\d{1,2})/)
    if (full) {
        return {
            year: Number(full[1]),
            month: `${full[1]}-${String(full[2]).padStart(2, '0')}`
        }
    }
    const only = raw.match(/^(0?[1-9]|1[0-2])$/)
    const pickedYear = yearOf(year)
    if (only && pickedYear) {
        return {
            year: pickedYear,
            month: `${pickedYear}-${String(only[1]).padStart(2, '0')}`
        }
    }
    return { year: pickedYear, month: undefined }
}

export async function loadCapacityDrillRows({ dimension, modeKey, modeName, district, status, year, month } = {}) {
    const subject = SUBJECT[dimension] || SUBJECT.staff
    const qualification = QUALIFICATION_CODE[status]
    const period = capacityPeriod(month, year)
    const rows = await fetchPages(getTravelCapacitySubjects, clean({
        subjectType: subject.subjectType,
        industryCode: industryCodeOf(modeKey, modeName),
        regionName: district,
        qualificationStatus: qualification,
        year: period.year,
        month: period.month
    })).catch(() => [])
    return rows.map(row => capacityRow(row, dimension))
}

export async function loadCapacitySubjectRows({ dimension, modeName, year } = {}) {
    const subject = SUBJECT[dimension] || SUBJECT.staff
    const rows = await fetchPages(getTravelCapacitySubjects, clean({
        subjectType: subject.subjectType,
        industryCode: industryCodeOf('', modeName),
        year: yearOf(year)
    })).catch(() => [])
    return rows.map(row => {
        const operating = OPERATING_LABEL[row.operatingStatus] || QUALIFICATION[row.qualificationStatus] || '-'
        const gender = GENDER_LABEL[row.gender] || '-'
        if (dimension === 'vehicle') {
            return [textOrDash(row.plateNo), textOrDash(row.vehicleType), textOrDash(row.enterpriseName), textOrDash(row.licenseNo), operating]
        }
        if (dimension === 'company') {
            return [textOrDash(row.name), textOrDash(row.licenseNo), textOrDash(row.businessScope), textOrDash(row.regionName), operating]
        }
        if (dimension === 'line') {
            return [textOrDash(row.name), textOrDash(row.originDestination), textOrDash(row.warrantType), tripText(row.dailyTrips), textOrDash(row.enterpriseName), operating]
        }
        return [textOrDash(row.employeeNo), textOrDash(row.name), gender, textOrDash(row.qualificationCategory), textOrDash(row.enterpriseName), textOrDash(row.regionName), operating]
    })
}

function warningTime(value) {
    if (!value) return '-'
    return String(value).replace('T', ' ').replace(/\.\d+(Z)?$/, '').replace(/Z$/, '')
}

export async function loadWarnings(month) {
    await loadAllStations().catch(() => [])
    const params = clean({
        year: yearOf(month),
        month
    })
    const board = pickBoard(await getTravelWarningsOverview(params).catch(() => null))
    const overview = (board && board.overview) || {}
    details(board).forEach(row => rememberRegion(row.regionCode, row.regionName))
    const events = await fetchPages(getTravelWarnings, params).catch(() => [])
    events.forEach(row => rememberRegion(row.regionCode, row.regionName))
    const types = dist(board, 'type').map((item, index) => ({
        name: WARNING_TYPE[item.dimension] || item.dimension || '-',
        value: plainNumber(item.total) || 0,
        color: colorAt(index)
    }))
    const rankings = ((board && board.enterpriseRankings) || []).map(item => ({
        name: item.enterpriseName || '-',
        enterpriseId: item.dimension,
        value: plainNumber(item.total) || 0,
        percent: percentText(item.share),
        rank: item.rank,
        tone: 'blue'
    }))
    const registration = dist(board, 'registrationRegionCode').map(item => ({
        name: regionLabel(item.dimension),
        code: item.dimension,
        value: plainNumber(item.total) || 0
    }))
    return {
        total: countText(board ? overview.total : null),
        disposed: countText(board ? overview.disposedCount : null),
        overdue: countText(board ? overview.overdueCount : null),
        pending: countText(board ? overview.pendingCount : null),
        types,
        rankings,
        registration,
        events: events.map(row => ({
            ...row,
            plate: textOrDash(row.plate),
            company: textOrDash(row.enterpriseName),
            enterpriseId: row.enterpriseId || '',
            district: regionLabel(row.registrationRegionCode, row.regionName),
            regionCode: row.registrationRegionCode || '',
            type: WARNING_TYPE[row.type] || row.type || row.name || '-',
            time: warningTime(row.triggeredAt || row.recordDate),
            status: WARNING_STATUS[row.status] || row.status || '-',
            dueDate: row.dueDate || '',
            overdue: row.overdue === true
        }))
    }
}

export async function loadMapFeatures() {
    const rows = await fetchPages(getTravelMapFeatures, {}).catch(() => [])
    return rows.filter(row => plainNumber(row.longitude) !== null && plainNumber(row.latitude) !== null).map(row => ({
        code: `asset-${row.id}`,
        name: row.name || row.registrationNo || '车船',
        lng: Number(row.longitude),
        lat: Number(row.latitude),
        color: row.assetType === 'ship' ? '#22C6F0' : (row.assetType === 'bike' ? '#F97316' : '#2C87FF'),
        iconShape: 'pin',
        tooltip: `<b>${row.name || ''}</b><br/>${row.regionName || ''} · ${row.registrationNo || ''}`
    }))
}

function modeRows(board) {
    return dist(board, 'transportMode').map(item => {
        const meta = PASSENGER_MODE[item.dimension] || { name: item.dimension || '-', dot: '#7FA9F5' }
        return {
            name: meta.name,
            dot: meta.dot,
            volume: countText(item.passengerVolume),
            trips: countText(item.tripCount),
            mileage: countText(item.mileage)
        }
    })
}

export async function loadPassengerVolume({ scope, year, month, transportMode }) {
    const board = pickBoard(await getPassengerOverview(clean({
        scope,
        year: yearOf(year || month),
        month: monthOf(month),
        transportMode
    })).catch(() => null))
    const overview = (board && board.overview) || {}
    const yoy = (board && board.yearOnYear) || {}
    details(board).forEach(row => rememberRegion(row.regionCode, row.regionName))
    return {
        board,
        summary: {
            volume: countText(board ? overview.passengerVolume : null),
            mileage: countText(board ? overview.mileage : null)
        },
        rows: modeRows(board),
        yoy: plainNumber(yoy.passengerVolume),
        overview
    }
}

/** 城市客运区县分布：区县 × 分方式（后端 /passenger/urban/regions 已按方式拆分）。 */
export async function loadPassengerDistricts({ year, month } = {}) {
    const empty = { categories: [], districts: [], unit: '人次' }
    const res = await getPassengerUrbanRegions(clean({
        year: yearOf(month || year),
        month: monthOf(month)
    })).catch(() => null)
    const vo = pickBoard(res)
    const regions = (vo && vo.regions) || []
    if (!regions.length) return empty
    // 只把有数值的方式纳入图例与堆叠；出现未知方式时兜底取名补色，排尾
    const present = []
    const valuesOf = {}
    const names = {}
    regions.forEach(region => {
        const values = {}
        ;(region.modes || []).forEach(mode => {
            const num = plainNumber(mode.passengerVolume)
            if (num === null) return
            if (!present.includes(mode.transportMode)) present.push(mode.transportMode)
            values[mode.transportMode] = num
            if (mode.modeName) names[mode.transportMode] = mode.modeName
        })
        valuesOf[region.regionCode || region.regionName] = values
    })
    const keys = URBAN_DISTRICT_ORDER.filter(key => present.includes(key))
        .concat(present.filter(key => !URBAN_DISTRICT_ORDER.includes(key)).sort())
    if (!keys.length) return empty
    const categories = keys.map(key => {
        const meta = URBAN_DISTRICT_MODE[key]
        // 色板里的名称（总览表格口径）优先，避免后端 modeName 把城市客运的 rail/water 叫成「铁路/水路」
        return {
            key,
            name: (meta && meta.name) || names[key] || key,
            color: (meta && meta.color) || '#7FA9F5'
        }
    })
    const districts = regions.map(region => {
        const values = valuesOf[region.regionCode || region.regionName] || {}
        return {
            name: region.regionName || regionLabel(region.regionCode),
            total: plainNumber(region.passengerVolume) || 0,
            segments: categories.map(category => ({
                key: category.key,
                color: category.color,
                value: values[category.key] || 0
            }))
        }
    })
    return { categories, districts, unit: (vo && vo.passengerVolumeUnit) || '人次' }
}

// 客运站点列表（道路客运站 type=coach）。keyword 走后端名称模糊搜索，接口异常或空结果返回兜底名单。
export async function loadCoachStations(keyword) {
    const rows = await fetchPages(getPassengerStations, clean({ type: 'coach', keyword: keyword || '' }))
    return rows.map(row => ({
        id: row.id,
        name: row.name || '-',
        type: row.type || 'coach',
        regionName: row.regionName || regionLabel(row.regionCode),
        longitude: row.longitude,
        latitude: row.latitude,
        capacity: row.capacity
    }))
}

// 站点旅客发送量趋势（当年 + 上年同期双线）。grain: month | year，接口异常返回 null。
export async function loadStationTraffic(stationId, { year, grain } = {}) {
    const res = await getStationPassengerTrend(stationId, clean({ year: yearOf(year), grain: grain || 'month' })).catch(() => null)
    const vo = pickBoard(res)
    if (!vo) return null
    return {
        stationId: vo.stationId,
        stationName: vo.stationName || '',
        year: Number(vo.year) || yearOf(year),
        grain: vo.grain || grain || 'month',
        unit: vo.unit || '人次',
        labels: vo.labels || [],
        current: vo.current || [],
        previous: vo.previous || []
    }
}

export function trendFromBoard(board) {
    const points = ((board && board.trend) || []).slice().sort((a, b) => String(a.dimension || '').localeCompare(String(b.dimension || ''))).slice(-6)
    const volume = points.map(item => plainNumber(item.passengerVolume) || 0)
    const peak = Math.max(1, ...volume, 1)
    const max = Math.ceil(peak * 1.15)
    return {
        volume,
        yoy: points.map(() => null),
        categories: points.map(item => String(item.dimension || '')),
        max,
        interval: Math.ceil(max / 4) || 1,
        unit: '人次'
    }
}

export function intercityView(payload) {
    const board = payload && payload.board
    const overview = (payload && payload.overview) || {}
    const rows = dist(board, 'transportMode').map(item => {
        const meta = INTERCITY_MODE[item.dimension] || { name: item.dimension || '-', color: '#7FA9F5' }
        return {
            name: meta.name,
            color: meta.color,
            value: plainNumber(item.passengerVolume) || 0,
            percent: percentText(item.share),
            yoyText: '-'
        }
    })
    const yoy = payload && payload.yoy
    return {
        totalWan: countText(board ? overview.passengerVolume : null),
        totalYoyText: yoy === null || yoy === undefined ? '-' : `${yoy > 0 ? '+' : ''}${yoy}%`,
        rows
    }
}

export async function loadIntercityAnalysis(mode, year, metric) {
    const board = pickBoard(await getPassengerOverview(clean({
        scope: 'intercity',
        year: yearOf(year),
        transportMode: mode
    })).catch(() => null))
    const overview = (board && board.overview) || {}
    const field = metric === 'turnover' ? 'turnover' : 'passengerVolume'
    const unit = field === 'turnover' ? '人公里' : '人次'
    const rows = dist(board, 'regionCode').map(item => ({
        name: regionLabel(item.dimension),
        value: plainNumber(item[field]) || 0
    }))
    const peak = Math.max(1, ...rows.map(item => item.value), 1)
    if (mode === 'air') {
        const trend = (board && board.trend) || []
        const values = trend.length
            ? trend.map(item => plainNumber(item.passengerVolume) || 0)
            : [plainNumber(overview.passengerVolume) || 0]
        const categories = trend.length
            ? trend.map(item => String(item.dimension))
            : [`${yearOf(year) || ''}年`]
        return {
            mode,
            stats: [{ label: '运输总量', value: countText(overview.passengerVolume), unit: '人次' }],
            rows: [],
            line: { categories, values },
            chartMax: 0
        }
    }
    if (mode === 'water') {
        const totalField = metric === 'turnover' ? 'turnover' : 'passengerVolume'
        const inlandField = metric === 'turnover' ? 'inlandTurnover' : 'inlandPassengers'
        const coastalField = metric === 'turnover' ? 'coastalTurnover' : 'coastalPassengers'
        return {
            mode,
            stats: [
                { label: '合计', value: countText(overview[totalField]), unit },
                { label: '内河', value: countText(overview[inlandField]), unit },
                { label: '沿海', value: countText(overview[coastalField]), unit }
            ],
            rows,
            line: null,
            chartMax: Math.ceil(peak * 1.15)
        }
    }
    if (mode === 'rail') {
        return {
            mode,
            stats: [
                { label: '旅客到发量', value: countText(overview.passengerVolume), unit: '人次' },
                { label: '旅客发送量', value: countText(overview.railDepartures), unit: '人次' },
                { label: '旅客到达量', value: countText(overview.railArrivals), unit: '人次' }
            ],
            rows,
            line: null,
            chartMax: Math.ceil(peak * 1.15)
        }
    }
    return {
        mode: 'road',
        stats: [
            { label: '客运量', value: countText(overview.passengerVolume), unit: '人次' },
            { label: '周转量', value: countText(overview.turnover), unit: '人公里' }
        ],
        rows,
        line: null,
        chartMax: Math.ceil(peak * 1.15)
    }
}

export async function loadHolidayOptions() {
    const rows = await fetchPages(getHolidays, {}).catch(() => [])
    return rows.map(row => ({ label: row.name || row.id, value: String(row.id) }))
}

export async function loadHolidayFlow(holidayId) {
    const rows = await fetchPages(getHolidayRecords, { holidayId }).catch(() => [])
    const matched = holidayId ? rows.filter(row => String(row.holidayId) === String(holidayId)) : rows
    const dayMap = {}
    const modeTotals = {}
    matched.forEach(row => {
        const day = row.recordDate || '-'
        const mode = row.transportMode || 'road'
        if (!dayMap[day]) dayMap[day] = {}
        dayMap[day][mode] = (dayMap[day][mode] || 0) + (plainNumber(row.passengerVolume) || 0)
        modeTotals[mode] = (modeTotals[mode] || 0) + (plainNumber(row.passengerVolume) || 0)
    })
    const days = Object.keys(dayMap).sort()
    const modes = Object.keys(HOLIDAY_MODE).filter(key => modeTotals[key] != null && days.some(day => dayMap[day][key] != null))
    const items = (modes.length ? modes : Object.keys(modeTotals)).map(key => {
        const meta = HOLIDAY_MODE[key] || { name: key, color: '#7FA9F5' }
        return {
            name: meta.name,
            color: meta.color,
            total: modeTotals[key] || 0,
            values: days.map(day => dayMap[day][key] || 0)
        }
    })
    const grand = items.reduce((sum, item) => sum + item.total, 0)
    return {
        days,
        items,
        grand: matched.length ? grand : null,
        unit: '人次'
    }
}

export function emptyCapacityBundle() {
    return {
        staff: { total: '-', unit: '人', label: '从业人员', format: [], districts: [], categories: [], trend: [] },
        vehicle: { total: '-', unit: '辆', label: '备案车辆', format: [], districts: [], categories: [], trend: [] },
        company: { total: '-', unit: '个', label: '营运公司', format: [], districts: [], categories: [], trend: [] },
        line: { total: '-', unit: '条', label: '线路数', format: [], districts: [], categories: [], trend: [] }
    }
}
