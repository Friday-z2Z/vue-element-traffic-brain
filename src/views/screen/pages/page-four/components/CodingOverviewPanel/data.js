export const codingOverviewByCode = {
    'port-safety': {
        pie: [
            { name: '红码', value: 8, color: '#ef4c60' },
            { name: '黄码', value: 34, color: '#ff9a3d' },
            { name: '绿码', value: 344, color: '#16b886' }
        ],
        center: '10.9%',
        stats: [
            { key: 'red', label: '红码', value: '8', unit: '家', extra: '2.1%' },
            { key: 'yellow', label: '黄码', value: '34', unit: '家', extra: '8.8%' },
            { key: 'green', label: '绿码', value: '344', unit: '家', extra: '89.1%' },
            { key: 'stay', label: '平均滞留', value: '12.4', unit: '天' },
            { key: 'rate', label: '整改完成率', value: '86.2%' },
            { key: 'review', label: '待复核', value: '3', unit: '家' }
        ]
    },
    dangerous: {
        pie: [
            { name: '红码', value: 12, color: '#ef4c60' },
            { name: '黄码', value: 42, color: '#ff9a3d' },
            { name: '绿码', value: 160, color: '#16b886' }
        ],
        center: '25.2%',
        stats: [
            { key: 'red', label: '红码', value: '12', unit: '家', extra: '5.6%' },
            { key: 'yellow', label: '黄码', value: '42', unit: '家', extra: '19.6%' },
            { key: 'green', label: '绿码', value: '160', unit: '家', extra: '74.8%' },
            { key: 'stay', label: '平均滞留', value: '9.6', unit: '天' },
            { key: 'rate', label: '整改完成率', value: '82.4%' },
            { key: 'review', label: '待复核', value: '2', unit: '家' }
        ]
    },
    'construction-credit': {
        pie: [
            { name: '红码', value: 18, color: '#ef4c60' },
            { name: '黄码', value: 86, color: '#ff9a3d' },
            { name: '绿码', value: 538, color: '#16b886' }
        ],
        center: '16.2%',
        stats: [
            { key: 'red', label: '红码', value: '18', unit: '家', extra: '2.8%' },
            { key: 'yellow', label: '黄码', value: '86', unit: '家', extra: '13.4%' },
            { key: 'green', label: '绿码', value: '538', unit: '家', extra: '83.8%' },
            { key: 'stay', label: '平均滞留', value: '7.8', unit: '天' },
            { key: 'rate', label: '整改完成率', value: '91.6%' },
            { key: 'review', label: '待复核', value: '5', unit: '家' }
        ]
    },
    repair: {
        pie: [
            { name: '红码', value: 6, color: '#ef4c60' },
            { name: '黄码', value: 38, color: '#ff9a3d' },
            { name: '绿码', value: 394, color: '#16b886' }
        ],
        center: '10.0%',
        stats: [
            { key: 'red', label: '红码', value: '6', unit: '家', extra: '1.4%' },
            { key: 'yellow', label: '黄码', value: '38', unit: '家', extra: '8.7%' },
            { key: 'green', label: '绿码', value: '394', unit: '家', extra: '89.9%' },
            { key: 'stay', label: '平均滞留', value: '6.2', unit: '天' },
            { key: 'rate', label: '整改完成率', value: '93.1%' },
            { key: 'review', label: '待复核', value: '1', unit: '家' }
        ]
    }
}

export const getCodingOverviewData = code => codingOverviewByCode[code] || codingOverviewByCode['port-safety']
