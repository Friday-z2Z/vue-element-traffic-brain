const overviewByIndustry = {
    road: {
        stats: [
            { key: 'registered', label: '注册企业', value: '856', unit: '家', trend: '↑ 同比+3.2%' },
            { key: 'employees', label: '从业人员', value: '2.86', unit: '万人', trend: '↑ 同比+1.8%' },
            { key: 'normal-rate', label: '经营正常率', value: '96.2', unit: '%', trend: '↑ 高于均值0.8pt' },
            { key: 'qualification-rate', label: '资质齐全率', value: '2.86', unit: '万人', trend: '↓ 较上月-0.4pt' }
        ],
        categories: [
            { key: 'maintenance', label: '公路养护', value: 315, unit: '家' },
            { key: 'construction', label: '公路工程建设', value: 294, unit: '家' },
            { key: 'design', label: '公路设计咨询', value: 185, unit: '家' },
            { key: 'operation', label: '公路运营管理', value: 62, unit: '家' }
        ]
    },
    transport: {
        stats: [
            { key: 'registered', label: '注册企业', value: '1,268', unit: '家', trend: '↑ 同比+4.6%' },
            { key: 'employees', label: '从业人员', value: '3.42', unit: '万人', trend: '↑ 同比+2.3%' },
            { key: 'normal-rate', label: '经营正常率', value: '94.8', unit: '%', trend: '↑ 高于均值0.4pt' },
            { key: 'qualification-rate', label: '资质齐全率', value: '98.1', unit: '%', trend: '↓ 较上月-0.2pt' }
        ],
        categories: [
            { key: 'danger', label: '危险品运输', value: 420, unit: '家' },
            { key: 'network', label: '网络货运', value: 386, unit: '家' },
            { key: 'cold-chain', label: '冷链运输', value: 278, unit: '家' },
            { key: 'general', label: '普货运输', value: 184, unit: '家' }
        ]
    },
    port: {
        stats: [
            { key: 'registered', label: '注册企业', value: '342', unit: '家', trend: '↑ 同比+2.1%' },
            { key: 'employees', label: '从业人员', value: '1.24', unit: '万人', trend: '↑ 同比+1.2%' },
            { key: 'normal-rate', label: '经营正常率', value: '97.1', unit: '%', trend: '↑ 高于均值1.2pt' },
            { key: 'qualification-rate', label: '资质齐全率', value: '95.6', unit: '%', trend: '↓ 较上月-0.3pt' }
        ],
        categories: [
            { key: 'logistics', label: '港口物流', value: 132, unit: '家' },
            { key: 'agency', label: '船代货代', value: 96, unit: '家' },
            { key: 'container', label: '集装箱运输', value: 74, unit: '家' },
            { key: 'service', label: '港口服务', value: 40, unit: '家' }
        ]
    },
    vehicle: {
        stats: [
            { key: 'registered', label: '注册企业', value: '986', unit: '家', trend: '↑ 同比+5.4%' },
            { key: 'employees', label: '从业人员', value: '1.68', unit: '万人', trend: '↑ 同比+2.7%' },
            { key: 'normal-rate', label: '经营正常率', value: '95.4', unit: '%', trend: '↑ 高于均值0.6pt' },
            { key: 'qualification-rate', label: '资质齐全率', value: '92.8', unit: '%', trend: '↓ 较上月-0.5pt' }
        ],
        categories: [
            { key: 'repair', label: '机动车维修', value: 412, unit: '家' },
            { key: 'inspect', label: '机动车检测', value: 286, unit: '家' },
            { key: 'training', label: '驾培服务', value: 188, unit: '家' },
            { key: 'rental', label: '车辆租赁', value: 100, unit: '家' }
        ]
    },
    construction: {
        stats: [
            { key: 'registered', label: '注册企业', value: '476', unit: '家', trend: '↑ 同比+3.9%' },
            { key: 'employees', label: '从业人员', value: '2.14', unit: '万人', trend: '↑ 同比+1.5%' },
            { key: 'normal-rate', label: '经营正常率', value: '93.7', unit: '%', trend: '↑ 高于均值0.2pt' },
            { key: 'qualification-rate', label: '资质齐全率', value: '96.4', unit: '%', trend: '↓ 较上月-0.1pt' }
        ],
        categories: [
            { key: 'road-build', label: '公路施工', value: 198, unit: '家' },
            { key: 'municipal', label: '市政道路', value: 142, unit: '家' },
            { key: 'supervision', label: '工程监理', value: 84, unit: '家' },
            { key: 'design', label: '设计咨询', value: 52, unit: '家' }
        ]
    }
}

export const getOverviewData = industry => overviewByIndustry[industry] || overviewByIndustry.road

export const stats = overviewByIndustry.road.stats
export const categories = overviewByIndustry.road.categories
