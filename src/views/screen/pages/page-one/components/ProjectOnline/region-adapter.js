import { optionStore } from './optionStore'

const REGION_NAMES = {
    北仑: '北仑区',
    宁海: '宁海县',
    余姚: '余姚市',
    慈溪: '慈溪市',
    海曙: '海曙区',
    镇海: '镇海区',
    奉化: '奉化区',
    象山: '象山县',
    鄞州: '鄞州区',
    前湾: '前湾新区'
}

export function toRegionName(value) {
    if (!value || value === 'all' || value === '全市' || value === '全部区域') return undefined
    const option = optionStore.regionOptions.find(item =>
        item.value === value || item.name === value || item.label === value || item.code === value
    )
    return option ? (option.name || option.label) : (REGION_NAMES[value] || value)
}

export function toRegionCode(value) {
    if (!value || value === 'all' || value === '全市' || value === '全部区域') return undefined
    const option = optionStore.regionOptions.find(item =>
        item.value === value || item.name === value || item.label === value || item.code === value
    )
    return option && option.code ? option.code : undefined
}
