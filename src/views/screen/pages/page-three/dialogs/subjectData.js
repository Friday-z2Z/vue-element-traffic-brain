const DISTRICTS = ['海曙区', '鄞州区', '江北区', '北仑区', '镇海区', '奉化区', '余姚市', '慈溪市', '宁海县', '象山县']
const COMPANIES = ['宁波公运集团', '海曙公交公司', '鄞州客运公司', '北仑港通运输', '慈溪汽运公司']

const HEADS = {
    staff: ['工号', '姓名', '性别', '从业资格类别', '所属企业', '所在区县', '状态'],
    vehicle: ['车牌号', '车辆类型', '业户名称', '经营许可证号', '状态'],
    company: ['业户名称', '经营许可证号', '经营范围', '所在区县', '状态'],
    line: ['线路名称', '起终点', '权证类型', '日发班次', '所属企业', '状态']
}

export function subjectHead(dimension) {
    return HEADS[dimension] || HEADS.staff
}

export function subjectRows(dimension, modeName) {
    const count = 12
    return Array.from({ length: count }, (_, index) => {
        const district = DISTRICTS[index % DISTRICTS.length]
        const company = COMPANIES[index % COMPANIES.length]
        const status = index % 7 === 0 ? '停运' : '正常'
        if (dimension === 'vehicle') {
            return [`浙B${2000 + index}`, modeName, company, `330200${10000 + index}`, status]
        }
        if (dimension === 'company') {
            return [`${district}${modeName}公司${index + 1}`, `330200${20000 + index}`, `${modeName}客运`, district, index % 8 === 0 ? '预警' : '正常']
        }
        if (dimension === 'line') {
            return [`${modeName}${index + 1}路`, `${district}—宁波`, '班车客运', `${20 + index}班/日`, company, status]
        }
        return [`CY${330200 + index}`, ['张伟', '李强', '王芳', '刘洋'][index % 4], index % 3 === 2 ? '女' : '男', `${modeName}驾驶员`, company, district, index % 9 === 0 ? '离职' : '在岗']
    })
}
