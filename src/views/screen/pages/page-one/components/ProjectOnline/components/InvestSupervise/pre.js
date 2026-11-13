// 「前期进度」页签数据（对应设计稿静态口径）
// 说明：项目台账 battleData.js 只含挂图作战在建/促开工项目，不含前期谋划库，
// 因此这里按设计稿单独维护一份前期谋划项目清单。
import iconProject from '@/assets/page-one/icon-pre-project.png'
import iconProjectDelete from '@/assets/page-one/icon-pre-project-delete.png'

// 顶部四个指标
export const preStats = [
    { key: 'count', value: '44', unit: '个', label: '前期谋划项目' },
    { key: 'invest', value: '3435.7', unit: '亿元', label: '总投资' },
    { key: 'fields', value: '6', unit: '类', label: '覆盖领域' },
    { key: 'hundred', value: '14', unit: '个', label: '百亿级项目' }
]

// 领域分布（环形图 + 图例），共 44 个
export const preDomains = [
    { key: 'urban', name: '城市快速路', value: 18, percent: 41, color: '#2b6cf6' },
    { key: 'highway', name: '高速公路', value: 12, percent: 27, color: '#46a8f5' },
    { key: 'port', name: '港口水运', value: 8, percent: 18, color: '#18b96d' },
    { key: 'railway', name: '铁路', value: 3, percent: 7, color: '#8a5cf6' },
    { key: 'post', name: '邮政物流', value: 2, percent: 5, color: '#f5a623' },
    { key: 'airport', name: '机场', value: 1, percent: 2, color: '#8fa8c8' }
]

export const preDomainTotal = 44

// 投资规模分布（横条按设计稿基准归一）
export const preScaleBarRef = 33
export const preScales = [
    { key: 'gt100', label: '≥100亿', value: 14, color: '#f2647e' },
    { key: '50to100', label: '50-100亿', value: 10, color: '#f59522' },
    { key: '10to50', label: '10-50亿', value: 13, color: '#f7c33f' },
    { key: 'lt10', label: '<10亿', value: 7, color: '#22b573' }
]

// 前期谋划项目清单（前 12 个；status: stock 在库 / delete 待删除）
const RAW_PROJECTS = [
    { seq: '01', name: '金甬高铁', amount: 410, tags: ['铁路'], org: '宁波市 · 市综合枢纽建设中心', status: 'stock' },
    { seq: '02', name: '中环快速路北线工程', amount: 410, tags: ['水运', '城市快速路'], org: '江北·镇海市 · 镇海市住建局', status: 'stock' },
    { seq: '03', name: '象山至六横疏港高速', amount: 410, tags: ['铁路', '高速公路'], org: '象山 · 市交通局', status: 'stock' },
    {
        seq: '04',
        name: '宁波疏港环线高速西线北段',
        amount: 180,
        tags: ['铁路', '高速公路'],
        org: '象山 · 市交通局',
        status: 'delete',
        feedback: '建议删除'
    },
    { seq: '05', name: '公园大道西延（梁周线至上虞段）', amount: 190, tags: ['公路', '高速公路'], org: '余姚 · 市住建局', status: 'stock' },
    { seq: '06', name: '公园大道西延（梁周线至上虞段）', amount: 190, tags: ['铁路', '高速公路'], org: '余姚 · 市住建局', status: 'stock' },
    { seq: '07', name: '公园大道西延（梁周线至上虞段）', amount: 190, tags: ['铁路', '高速公路'], org: '余姚 · 市住建局', status: 'stock' },
    { seq: '08', name: '机场路快速化改造工程', amount: 165, tags: ['城市快速路', '公路'], org: '海曙 · 市住建局', status: 'stock' },
    {
        seq: '09',
        name: '梅山港区疏港高速连接线',
        amount: 150,
        tags: ['港口水运', '高速公路'],
        org: '北仑 · 市交通局',
        status: 'delete',
        feedback: '建议删除'
    },
    { seq: '10', name: '甬金高速改扩建宁波段', amount: 135, tags: ['高速公路'], org: '海曙 · 市交通局', status: 'stock' },
    {
        seq: '11',
        name: '北仑支线复线及场站工程',
        amount: 120,
        tags: ['铁路', '港口水运'],
        org: '北仑 · 市综合枢纽建设中心',
        status: 'delete',
        feedback: '建议合并'
    },
    {
        seq: '12',
        name: '栎社机场货运区配套道路',
        amount: 98,
        tags: ['机场', '公路'],
        org: '海曙 · 市住建局',
        status: 'delete',
        feedback: '建议删除'
    }
]

export function buildPreProjects() {
    return RAW_PROJECTS.map(item => ({
        ...item,
        key: item.seq,
        icon: item.status === 'delete' ? iconProjectDelete : iconProject,
        statusText: item.status === 'delete' ? '待删除' : '在库',
        isDelete: item.status === 'delete'
    }))
}
