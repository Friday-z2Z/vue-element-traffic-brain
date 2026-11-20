// 港航 - 重点结构物视图数据

export { portTop5 } from '../PortMileage/portMileage'

// 船闸与待泊区概览
export const structureOverview = [
    { key: 'lock', value: '2', unit: '座', label: '船闸' },
    { key: 'area', value: '2', unit: '处', label: '待泊区', tone: 'red' },
    { key: 'berth', value: '16', unit: '个', label: '待泊泊位', tone: 'red' },
    { key: 'pass', value: '12,344', unit: '艘次', label: '过闸船舶' }
]

// 船闸运行情况
export const shipLocks = [
    {
        code: 'shushan-1',
        name: '蜀山船闸',
        grade: 'IV级',
        status: '正常通航',
        location: '余姚·凤山街道蜀山村',
        chamber: '200×12×2.5',
        builtYear: '2006',
        lastRepair: '2024-03 大修'
    },
    {
        code: 'shushan-2',
        name: '蜀山船闸',
        grade: 'IV级',
        status: '正常通航',
        location: '余姚·凤山街道蜀山村',
        chamber: '200×12×2.5',
        builtYear: '2006',
        lastRepair: '2024-03 大修'
    },
    {
        code: 'shushan-3',
        name: '蜀山船闸',
        grade: 'IV级',
        status: '正常通航',
        location: '余姚·凤山街道蜀山村',
        chamber: '200×12×2.5',
        builtYear: '2006',
        lastRepair: '2024-03 大修'
    },
    {
        code: 'shushan-4',
        name: '蜀山船闸',
        grade: 'IV级',
        status: '正常通航',
        location: '余姚·凤山街道蜀山村',
        chamber: '200×12×2.5',
        builtYear: '2006',
        lastRepair: '2024-03 大修'
    }
]

// 待泊区·区县分布
export const berthAreas = [
    { name: '余姚市', detail: '1处 16个泊位', value: 50, percent: '50', color: '#2b7cf3' },
    { name: '江北区', detail: '1处 16个泊位', value: 50, percent: '50', color: '#22c7a5' }
]
