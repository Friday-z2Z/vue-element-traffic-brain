import { pointNear } from '../mapLocate'

const DISTRICTS = ['海曙区', '鄞州区', '江北区', '北仑区', '镇海区', '奉化区', '余姚市', '慈溪市', '宁海县', '象山县']
const LEVELS = ['一级', '二级', '三级']
const REPAIR_LEVELS = ['一类', '二类', '三类']
const JP_NAMES = ['宁波公运驾校', '海曙安达驾校', '鄞州通达驾校', '江北明州驾校', '北仑港通驾校', '镇海蛟川驾校', '奉化银凤驾校', '余姚舜江驾校', '慈溪浒山驾校', '宁海跃龙驾校', '象山丹城驾校', '宁波东方驾校']
const WX_NAMES = ['海曙捷修汽修', '鄞州顺达维修', '江北明州汽修', '北仑港湾维修', '镇海蛟川汽修', '奉化银凤维修', '余姚舜江汽修', '慈溪新城维修', '宁海跃龙汽修', '象山丹城维修', '宁波公运维修', '鄞州东湖汽修']
const SCOPES = ['一类汽车维修（大中型客车、货车）', '二类汽车维修（小型客车）', '三类汽车维修（汽车美容装潢）', '三类汽车维修（轮胎动平衡、钣金）']
const NAMES = ['张伟', '李强', '王芳', '刘洋', '陈明', '赵磊', '孙倩', '周涛']

export const companyDistricts = DISTRICTS

function pad(value) {
    return value < 10 ? `0${value}` : String(value)
}

export function drivingCompanies() {
    return JP_NAMES.map((name, index) => {
        const level = LEVELS[index % 3]
        const district = DISTRICTS[index % DISTRICTS.length]
        const place = pointNear(district, index)
        const fields = Array.from({ length: 2 + (index % 3) }, (_, fieldIndex) => {
            const spot = pointNear(district, index, fieldIndex + 3)
            return {
                code: `CD${330200 + index * 10 + fieldIndex}`,
                name: `${name.replace('驾校', '')}${['训练场', '教练基地', '科目二场地'][fieldIndex % 3]}`,
                school: name,
                district,
                level,
                address: `浙江省宁波市${district}训练路${10 + index * 3 + fieldIndex}号`,
                area: 6000 + index * 800 + fieldIndex * 500,
                cars: 8 + fieldIndex * 4,
                main: fieldIndex === 0,
                status: fieldIndex === 2 && index % 4 === 0 ? '停用' : '正常',
                lng: spot.lng,
                lat: spot.lat
            }
        })
        return {
            name,
            district,
            lng: place.lng,
            lat: place.lat,
            level,
            cars: 20 + index * 3,
            coaches: 30 + index * 2,
            students: 800 + index * 120,
            status: index % 5 === 0 ? '预警' : '正常',
            creditCode: `913302${100000 + index * 17}MA2DQ${index}XX`,
            address: `浙江省宁波市${district}XX路${100 + index}号`,
            fields,
            vehicles: Array.from({ length: 6 }, (_, row) => ({
                plate: `浙B·${2000 + index * 10 + row}学`,
                color: ['蓝色', '黄色', '白色', '渐变绿'][row % 4],
                model: ['C1', 'C2', 'A2', 'B2'][row % 4],
                scrap: row === 3 ? '已报废' : '未报废',
                record: row === 3 ? '未备案' : '已备案'
            })),
            teachers: NAMES.slice(0, 6).map((person, row) => ({
                code: `JX${330200 + index * 8 + row}`,
                name: person,
                gender: row % 3 === 2 ? '女' : '男',
                record: row === 4 ? '待备案' : '已备案'
            })),
            hours: NAMES.slice(0, 5).map((person, row) => ({
                name: person,
                code: `XY${20260000 + index * 20 + row}`,
                part: row % 2 ? '科目三' : '科目二',
                hours: row % 2 ? 24 : 16,
                model: 'C1',
                status: ['已审核', '待审核', '不通过'][row % 3],
                sendDate: `2026-10-${pad(10 + row)}`,
                auditDate: row % 3 === 1 ? '—' : `2026-10-${pad(12 + row)}`,
                result: ['通过', '—', '材料不全，退回'][row % 3]
            }))
        }
    })
}

export function repairCompanies() {
    return WX_NAMES.map((name, index) => {
        const level = REPAIR_LEVELS[index % 3]
        const district = DISTRICTS[(index + 2) % DISTRICTS.length]
        const place = pointNear(district, index, 2)
        const address = `浙江省宁波市${district}新城大道南路${700 + index}号`
        const score = index % 4 === 0 ? 820 + index : 860 + index
        return {
            name,
            district,
            lng: place.lng,
            lat: place.lat,
            level,
            scope: SCOPES[index % SCOPES.length],
            platform: index % 2 ? '已入驻' : '未入驻',
            status: '营业',
            sample: index % 3 === 0 ? '是' : '否',
            creditCode: `923302${100000 + index * 19}MADG${index}Q69Q`,
            licenseNo: `330282${701800 + index}`,
            recordDate: `2026-10-${pad(10 + (index % 10))}`,
            companyType: ['个体经营', '有限责任公司', '个人独资'][index % 3],
            legalPerson: index % 3 === 0 ? '—' : '李某某',
            newEnergy: index % 4 === 0 ? '是' : '否',
            address,
            owner: NAMES[index % NAMES.length],
            phone: `17****${10 + index}`,
            staff: 12 + index,
            yearlyVolume: 8000 + index * 600,
            updatedAt: '2026-07-10 15:30',
            score,
            audit: ['市已审核', '区已审核', '企业自评'][index % 3],
            pass: score >= 850 && index % 4 !== 0,
            credit: ['AA', 'A', 'B'][index % 3],
            ratedAt: '2026-06-10'
        }
    })
}

export function companyFromQuality(row, index) {
    const sample = drivingCompanies()[index % drivingCompanies().length]
    const place = pointNear(row.district, index, 4)
    return Object.assign({}, sample, {
        code: `quality-${row.name}-${index}`,
        name: row.name,
        district: row.district,
        address: `浙江省宁波市${row.district}XX路${100 + index}号`,
        lng: place.lng,
        lat: place.lat,
        fields: sample.fields.map((field, fieldIndex) => Object.assign({}, field, pointNear(row.district, index, fieldIndex + 6), {
            school: row.name,
            district: row.district,
            address: `浙江省宁波市${row.district}训练路${10 + index + fieldIndex}号`
        }))
    })
}
