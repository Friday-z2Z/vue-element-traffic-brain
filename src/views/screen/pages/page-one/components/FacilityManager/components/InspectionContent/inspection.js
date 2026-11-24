export const roadTypes = [
    { label: '高速公路', value: 'expressway' },
    { label: '普通国省道', value: 'national' },
    { label: '农村公路', value: 'rural' }
]

const bridgeRows = [
    { no: 1, route: 'G15沈海高速', bridge: '涵江特大桥', type: '常规检测', status: '已完成' },
    { no: 2, route: 'S1甬台温高速', bridge: '白峰大桥', type: '常规检测', status: '已完成' },
    { no: 3, route: 'G228国道', bridge: '萧浦卫大桥', type: '常规检测', status: '已完成' },
    { no: 4, route: 'S203省道', bridge: '峡江大桥', type: '常规检测', status: '已完成' },
    { no: 5, route: 'G228国道', bridge: '九水湾大桥', type: '常规检测', status: '已完成' },
    { no: 6, route: 'G228国道', bridge: '九水湾大桥', type: '常规检测', status: '已完成' },
    { no: 7, route: 'G228国道', bridge: '九水湾大桥', type: '常规检测', status: '已完成' },
    { no: 8, route: 'G228国道', bridge: '九水湾大桥', type: '常规检测', status: '已完成' },
    { no: 9, route: 'G228国道', bridge: '九水湾大桥', type: '常规检测', status: '已完成' },
    { no: 10, route: 'X011县道', bridge: '鄞江桥', type: '常规检测', status: '已完成' }
]

export const inspectionData = {
    expressway: {
        indicators: [
            { key: 'pqi', code: 'PQI', name: '路面使用性能指数', value: 93.4, change: '0.8', trend: 'up', accent: '#2b7cf3' },
            { key: 'pci', code: 'PCI', name: '路面损坏状况指数', value: 91.1, change: '1.2', trend: 'down', accent: '#12b886' },
            { key: 'rqi', code: 'RQI', name: '路面行驶质量指数', value: 92.5, change: '0.8', trend: 'up', accent: '#8b5cf6' }
        ],
        excellence: { value: 92.6, yoy: '+1.2个百分点' },
        bridge: {
            period: '2026 年第二季度',
            updated: '2026-06-30',
            stats: [
                { key: 'self', label: '应检', value: 324, unit: '座', theme: 'orange' },
                { key: 'done', label: '已检', value: 324, unit: '座', theme: 'blue' },
                { key: 'rate', label: '完成率', value: 100, unit: '%', theme: 'cyan' }
            ],
            rows: bridgeRows
        }
    },
    national: {
        indicators: [
            { key: 'pqi', code: 'PQI', name: '路面使用性能指数', value: 90.8, change: '0.6', trend: 'up', accent: '#2b7cf3' },
            { key: 'pci', code: 'PCI', name: '路面损坏状况指数', value: 89.5, change: '0.9', trend: 'down', accent: '#12b886' },
            { key: 'rqi', code: 'RQI', name: '路面行驶质量指数', value: 91.2, change: '0.5', trend: 'up', accent: '#8b5cf6' }
        ],
        excellence: { value: 90.3, yoy: '+0.8个百分点' },
        bridge: {
            period: '2026 年第二季度',
            updated: '2026-06-30',
            stats: [
                { key: 'self', label: '应检', value: 276, unit: '座', theme: 'orange' },
                { key: 'done', label: '已检', value: 268, unit: '座', theme: 'blue' },
                { key: 'rate', label: '完成率', value: 97.1, unit: '%', theme: 'cyan' }
            ],
            rows: bridgeRows.slice(0, 8)
        }
    },
    rural: {
        indicators: [
            { key: 'pqi', code: 'PQI', name: '路面使用性能指数', value: 88.6, change: '1.1', trend: 'up', accent: '#2b7cf3' },
            { key: 'pci', code: 'PCI', name: '路面损坏状况指数', value: 87.9, change: '0.7', trend: 'down', accent: '#12b886' },
            { key: 'rqi', code: 'RQI', name: '路面行驶质量指数', value: 89.3, change: '0.9', trend: 'up', accent: '#8b5cf6' }
        ],
        excellence: { value: 88.7, yoy: '+1.5个百分点' },
        bridge: {
            period: '2026 年第二季度',
            updated: '2026-06-30',
            stats: [
                { key: 'self', label: '应检', value: 412, unit: '座', theme: 'orange' },
                { key: 'done', label: '已检', value: 389, unit: '座', theme: 'blue' },
                { key: 'rate', label: '完成率', value: 94.4, unit: '%', theme: 'cyan' }
            ],
            rows: bridgeRows.slice(2, 10)
        }
    }
}
