import galleryImage1 from '@/assets/page-six/gallery-1.jpg'
import galleryImage2 from '@/assets/page-six/gallery-2.jpg'
import galleryImage3 from '@/assets/page-six/gallery-3.jpg'
import modelExcellentIcon from '@/assets/page-six/model-excellent.png'
import modelIndustryIcon from '@/assets/page-six/model-industry.png'
import modelDemoIcon from '@/assets/page-six/model-demo.png'

export const orgSummary = '基层党组织103个，其中党委8个，党总支4个，党支部91个，党员人数1270人'

export const gallerySlides = [
    { key: 'team', tone: 'red', caption: '爱心帮车队启动仪式', image: galleryImage1 },
    { key: 'meeting', tone: 'blue', caption: '开路先锋 · 模范机关创建动员大会', image: galleryImage2 },
    { key: 'brand', tone: 'teal', caption: '党建品牌成果展示', image: galleryImage3 }
]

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
