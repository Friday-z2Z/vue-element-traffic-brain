import { toNum, toRate } from '../../../../utils'

// 页面 tab 与接口 type 枚举的映射（全部 = 全类型，不传 type）
export const shareTabs = [
    { key: 'all', label: '全部', type: '' },
    { key: 'road', label: '公路', type: 'road' },
    { key: 'water', label: '水路', type: 'water' },
    { key: 'rail', label: '铁路', type: 'rail' },
    { key: 'air', label: '民航', type: 'air' },
    { key: 'postal', label: '邮政', type: 'postal' }
]

const palette = [
    '#2f7cf3',
    '#00c48c',
    '#ff9a2e',
    '#6aa5f5',
    '#ef4b5b',
    '#2f6a75',
    '#3f7fe0',
    '#7f9be8',
    '#9b6fe8',
    '#35c8c8'
]

// 组装单个 tab 的占比数据（数据源：/v1/freight/facilities/districts）
export function buildShareData(data = {}) {
    const items = (data.items || []).map((item, index) => ({
        name: item.name,
        value: toLocale(item.value),
        percent: `${toRate(item.share).toFixed(2)}%`,
        // 3D 环图直接按真实数量渲染扇区比例
        chartValue: toNum(item.value),
        color: palette[index % palette.length]
    }))
    return {
        total: toNum(data.total),
        unit: '场站',
        items
    }
}

function toLocale(value) {
    return toNum(value).toLocaleString()
}
