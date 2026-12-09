import galleryImage1 from '@/assets/page-six/gallery-1.jpg'
import galleryImage2 from '@/assets/page-six/gallery-2.jpg'
import galleryImage3 from '@/assets/page-six/gallery-3.jpg'
import modelExcellentIcon from '@/assets/page-six/model-excellent.png'
import modelIndustryIcon from '@/assets/page-six/model-industry.png'
import modelDemoIcon from '@/assets/page-six/model-demo.png'
import brandUnitLogo from '@/assets/page-six/brand-dialog-avatar-logo.png'

export const orgSummary = '基层党组织103个，其中党委8个，党总支4个，党支部91个，党员人数1270人'

export const gallerySlides = [
    { key: 'team', tone: 'red', caption: '爱心帮车队启动仪式', image: galleryImage1 },
    { key: 'meeting', tone: 'blue', caption: '开路先锋 · 模范机关创建动员大会', image: galleryImage2 },
    { key: 'brand', tone: 'teal', caption: '党建品牌成果展示', image: galleryImage3 }
]

export const orgBureauBranches = [
    { key: 1, name: '办公室党支部', secretary: '张建国', count: 8 },
    { key: 2, name: '组织人事处党支部', secretary: '王海峰', count: 10 },
    { key: 3, name: '财务审计处党支部', secretary: '李明华', count: 12 },
    { key: 4, name: '综合运输处党支部', secretary: '陈志强', count: 9 },
    { key: 5, name: '公路管理处党支部', secretary: '周文斌', count: 11 },
    { key: 6, name: '港航管理处党支部', secretary: '吴晓东', count: 8 },
    { key: 7, name: '运输管理处党支部', secretary: '徐国强', count: 10 },
    { key: 8, name: '安全监督处党支部', secretary: '孙立平', count: 12 },
    { key: 9, name: '科技信息处党支部', secretary: '胡建军', count: 9 },
    { key: 10, name: '政策法规处党支部', secretary: '朱伟民', count: 11 },
    { key: 11, name: '规划发展处党支部', secretary: '林志远', count: 8 },
    { key: 12, name: '建设管理处党支部', secretary: '何春雷', count: 10 },
    { key: 13, name: '铁路管理处党支部', secretary: '罗建平', count: 12 },
    { key: 14, name: '民航管理处党支部', secretary: '韩振宇', count: 9 },
    { key: 15, name: '邮政管理处党支部', secretary: '童卫东', count: 11 },
    { key: 16, name: '机关党委党支部', secretary: '邵明', count: 10 },
    { key: 17, name: '纪检监察室党支部', secretary: '郑敏', count: 11 }
]

const orgSecretaries = ['张建国', '王海峰', '李明华', '陈志强', '周文斌', '吴晓东', '徐国强', '孙立平', '胡建军', '朱伟民']

const orgSubordinateCounts = [12, 13, 14, 13]
const orgEnterpriseCounts = [13, 13, 13, 13, 13, 12]

export const orgSubordinateBranches = Array.from({ length: 48 }, (_, index) => ({
    key: index + 1,
    name: `${['市公路管理局', '市港航管理中心', '市道路运输管理中心', '市交通工程管理中心', '市交通研究中心', '市渔船检验中心', '市交通执法队', '市轨道交通中心'][index % 8]}${['机关党支部', '业务党支部', '服务党支部', '一线党支部'][Math.floor(index / 8) % 4]}`,
    secretary: orgSecretaries[index % orgSecretaries.length],
    count: orgSubordinateCounts[index % orgSubordinateCounts.length]
}))

export const orgEnterpriseBranches = Array.from({ length: 37 }, (_, index) => ({
    key: index + 1,
    name: `${['宁波交运集团', '市公交集团', '宁波港股份', '明州客运', '甬安物流', '华通建设', '三江运输', '东钱湖旅游'][index % 8]}${['机关党支部', '运营党支部', '服务党支部', '一线党支部', '联合党支部'][Math.floor(index / 8) % 5]}`,
    secretary: orgSecretaries[index % orgSecretaries.length],
    count: orgEnterpriseCounts[index % orgEnterpriseCounts.length]
}))

export const modelRows = [
    {
        key: 1,
        tone: 'orange',
        badge: '两优一先',
        text: '【2025年】中共宁波市委关于表彰宁波市优秀共产党员、宁...'
    },
    {
        key: 2,
        tone: 'orange',
        badge: '两优一先',
        text: '1. 中共浙江省交通运输行业委员会关于公布2023年度全省交通...'
    },
    {
        key: 3,
        tone: 'red',
        badge: '行业先进',
        text: '2. 中共浙江省交通运输行业委员会关于公布2024年度全省交通...'
    },
    {
        key: 4,
        tone: 'blue',
        badge: '示范点',
        text: '【2026】22号 关于全市机关党建品牌示范点推荐结果的通知...'
    }
]

export const modelDetailGroups = [
    {
        key: 'excellent',
        title: '两优一先',
        icon: modelExcellentIcon,
        items: [
            {
                key: 1,
                tone: 'blue',
                icon: 'el-icon-document',
                title: '2025 年机关优秀共产党员、优秀党务工作者和先进基层党组织',
                desc: '市直机关工委表彰，市港航中心党委获评先进基层党组织',
                meta: '甬机党〔2025〕· 市直机关党委'
            },
            {
                key: 2,
                tone: 'blue',
                icon: 'el-icon-document',
                title: '2023 年机关优秀共产党员、优秀党务工作者和先进基层党组织',
                desc: '市直机关工委表彰，市公路中心党委获评先进基层党组织',
                meta: '甬机党〔2023〕17号 · 市直机关党委'
            },
            {
                key: 3,
                tone: 'blue',
                icon: 'el-icon-star-on',
                title: '2025 年宁波市优秀共产党员、优秀党务工作者、先进基层党组织',
                desc: '市级层面表彰，交通系统多名党员与基层组织入选',
                meta: '中共宁波市委 · 交通系统党委'
            },
            {
                key: 4,
                tone: 'blue',
                icon: 'el-icon-trophy',
                title: '2025 年交通系统“两优一先”表彰',
                desc: '系统内集中表彰优秀共产党员、优秀党务工作者与先进基层党组织',
                meta: '机关党委 · 表彰现场'
            }
        ]
    },
    {
        key: 'industry',
        title: '行业先进',
        icon: modelIndustryIcon,
        items: [
            {
                key: 5,
                tone: 'teal',
                icon: 'el-icon-star-on',
                title: '2024 年度全省交通运输行业“三个先进”名单',
                desc: '公报全省交通运输行业先进基层党组织、优秀共产党员、优秀党务工作者',
                meta: '省交通运输行业党委 · 2024 年度'
            },
            {
                key: 6,
                tone: 'teal',
                icon: 'el-icon-star-on',
                title: '2023 年度全省交通运输行业“三个先进”',
                desc: '系统内单位与个人获得行业先进',
                meta: ''
            }
        ]
    },
    {
        key: 'demo',
        title: '示范点',
        icon: modelDemoIcon,
        items: [
            {
                key: 7,
                tone: 'purple',
                icon: 'el-icon-collection-tag',
                title: '“开路先锋 · 利创红”志愿服务队组建',
                desc: '“开路先锋 · 利创红”志愿服务队组建',
                meta: '市交通运输执法队党委'
            },
            {
                key: 8,
                tone: 'purple',
                icon: 'el-icon-collection-tag',
                title: '机关党建品牌示范点：小蜜蜂先锋队',
                desc: '市直机关党建品牌示范点名单结果',
                meta: '〔2026〕22号 · 市公路运输管理中心党委'
            }
        ]
    }
]

export const brandDialogTabs = [
    { key: 'main', badge: '1', label: '总品牌', count: '' },
    { key: 'unit', badge: 'N', label: '局属单位品牌', count: '7' },
    { key: 'branch', badge: 'X', label: '支部品牌', count: '39' }
]

export const brandDialogDetails = {
    main: {
        name: '开路先锋',
        org: '市交通运输局党组 · 总品牌',
        desc: '以“开路先锋”为总品牌，统领 N 个局属单位品牌与 X 个支部品牌，形成“1+N+X”党建品牌矩阵，实现一单位一品牌、一支部一特色。'
    },
    unit: {
        name: '局属单位品牌',
        org: '7 个局属单位品牌 · 品牌矩阵',
        desc: '局属单位围绕中心工作打造特色品牌，形成可复制、可推广的党建与业务融合成果。'
    },
    branch: {
        name: '支部品牌',
        org: '39 个支部品牌 · 一支部一特色',
        desc: '基层党支部结合自身业务特点创建特色品牌，推动党建工作向一线延伸、向岗位扎根。'
    }
}

export const brandUnitItems = [
    { key: 1, name: '开路先锋 · 利剑红', org: '市交通执法队党委', unit: '市交通执法队', logo: brandUnitLogo },
    { key: 2, name: '红脊梁', org: '市高建中心党总支', unit: '市高建中心', logo: brandUnitLogo },
    { key: 3, name: '小蜜蜂先锋队', org: '市公路运输中心党委', unit: '市公路运输中心', logo: brandUnitLogo },
    { key: 4, name: '红小智', org: '市交通研究中心党支部', unit: '市交通研究中心', logo: brandUnitLogo },
    { key: 5, name: '“啄木鸟”服务小分队', org: '市交通工程中心党支部', unit: '市交通工程中心', logo: brandUnitLogo },
    { key: 6, name: '“心渔”党员服务队', org: '市渔船检验中心党支部', unit: '市渔船检验中心', logo: brandUnitLogo },
    { key: 7, name: '鱼水情系连心梦', org: '市机场迁建工程指挥部党支部', unit: '市机场迁建工程指挥部', logo: brandUnitLogo }
]

const branchOrgs = [
    '交通局办公室党支部',
    '交通局组人处党支部',
    '交通局法规处党支部',
    '交通局规划处党支部',
    '交通局财务处党支部',
    '交通局建管处党支部',
    '交通局设施处党支部',
    '交通局交通处党支部',
    '交通局运输处党支部',
    '交通局港口处党支部',
    '交通局安监处党支部',
    '交通局科技处党支部'
]

const branchNames = [
    '政通',
    '锋叶',
    '法治护航先锋队',
    '“启明星”党员服务队',
    '方圆',
    '甬路先锋',
    '甬路坦途',
    '铁链',
    '青松',
    '强港安澜',
    '平安结',
    '数智护航'
]

export const brandBranchItems = Array.from({ length: 39 }, (_, index) => ({
    key: index + 1,
    seq: index + 1,
    logo: brandUnitLogo,
    org: branchOrgs[index] || `交通局基层党支部 ${index + 1}`,
    name: branchNames[index] || `支部品牌 ${index + 1}`
}))

export const brandMatrix = [
    {
        key: 'main',
        badge: '1',
        title: '开路先锋',
        subtitle: '总品牌 · 市交通运输局党组',
        count: ''
    },
    {
        key: 'unit',
        badge: 'N',
        title: '局属单位品牌',
        subtitle: '高建中心',
        count: '7'
    },
    {
        key: 'branch',
        badge: 'X',
        title: '支部品牌',
        subtitle: '交通相关企业·支部品牌',
        count: '39'
    }
]

export const orgUnits = [
    {
        key: 'bureau',
        title: '局机关党组织',
        count: '18',
        items: [
            { label: '党委', value: '1' },
            { label: '党总支', value: '0' },
            { label: '党支部', value: '17' },
            { label: '党员', value: '171人' }
        ]
    },
    {
        key: 'subordinate',
        title: '局属单位党组织',
        count: '48',
        items: [
            { label: '党委', value: '3' },
            { label: '党总支', value: '2' },
            { label: '党支部', value: '43' },
            { label: '党员', value: '624人' }
        ]
    },
    {
        key: 'enterprise',
        title: '交通相关企业党组织',
        count: '37',
        items: [
            { label: '党委', value: '4' },
            { label: '党总支', value: '2' },
            { label: '党支部', value: '31' },
            { label: '党员', value: '475人' }
        ]
    }
]
