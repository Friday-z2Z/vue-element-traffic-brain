const PLATES = ['浙BA1024', '浙BB3381', '浙BC7720', '浙BD1906', '浙BE5528', '浙BF8841']
const COMPANIES = ['宁波公运出租', '宁波海运集团', '宁波城际客运', '象山客运公司', '慈溪汽运公司', '余姚运输公司', '宁海客运中心', '北仑公交客运', '镇海运输公司']
const DISTRICTS = ['海曙区', '鄞州区', '镇海区', '江北区', '北仑区', '奉化区', '余姚市', '慈溪市', '宁海县', '象山县']
const STATUSES = ['已处置', '处置中', '未处置']

export function buildWarningEvents({ type = '', company = '', district = '', status = '' } = {}) {
    return Array.from({ length: 18 }, (_, index) => {
        const itemType = type || ['客运车辆道路运输证逾期且营运', '客运包车超越许可事项经营', '营运客车凌晨2-5点违规不停驶', '出租司机不安全驾驶行为'][index % 4]
        const itemStatus = status || STATUSES[index % 3]
        const day = String(1 + (index % 28)).padStart(2, '0')
        return {
            plate: PLATES[index % PLATES.length],
            company: company || COMPANIES[index % COMPANIES.length],
            district: district || DISTRICTS[index % DISTRICTS.length],
            type: itemType,
            time: `2026-05-${day} ${String(8 + (index % 12)).padStart(2, '0')}:20`,
            status: itemStatus
        }
    })
}

export const warningStatusOptions = ['已处置', '处置中', '未处置']
