const colors = ['#2fbe8b', '#12b36b', '#63c8f5', '#ff8a3d', '#2b7cf3']

const toTypes = rows => rows.map((row, index) => ({ ...row, color: colors[index % colors.length] }))

const typeDataByIndustry = {
    road: {
        total: 4325,
        types: toTypes([
            { name: '公路', value: 856 },
            { name: '运输', value: 1103 },
            { name: '港航', value: 1286 },
            { name: '机动车服务', value: 438 },
            { name: '交通工程建设', value: 624 }
        ])
    },
    transport: {
        total: 2860,
        types: toTypes([
            { name: '危险运输', value: 620 },
            { name: '网络货运', value: 780 },
            { name: '冷链运输', value: 420 },
            { name: '普货运输', value: 860 },
            { name: '涉港集卡', value: 180 }
        ])
    },
    port: {
        total: 1240,
        types: toTypes([
            { name: '港口物流', value: 420 },
            { name: '船代货代', value: 286 },
            { name: '集装箱运输', value: 318 },
            { name: '港口服务', value: 126 },
            { name: '危货作业', value: 90 }
        ])
    },
    vehicle: {
        total: 1580,
        types: toTypes([
            { name: '机动车维修', value: 620 },
            { name: '检测机构', value: 320 },
            { name: '驾培机构', value: 410 },
            { name: '车辆租赁', value: 230 }
        ])
    },
    construction: {
        total: 940,
        types: toTypes([
            { name: '公路施工', value: 380 },
            { name: '市政道路', value: 240 },
            { name: '工程监理', value: 180 },
            { name: '设计勘察', value: 140 }
        ])
    }
}

export const getEnterpriseTypeData = industry => typeDataByIndustry[industry] || typeDataByIndustry.road

export const enterpriseTotal = typeDataByIndustry.road.total
export const enterpriseTypes = typeDataByIndustry.road.types
