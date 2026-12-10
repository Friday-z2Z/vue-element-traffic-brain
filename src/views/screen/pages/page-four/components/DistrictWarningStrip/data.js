/** 统一去掉「区/市/县」后缀，便于区县名互相对齐 */
export const shortDistrict = name => String(name || '').replace(/[区市县]$/, '')
