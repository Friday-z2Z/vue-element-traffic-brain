// 信用监管（对应设计稿）

// 顶部三个统计卡
export const stats = [
    { key: 'enterprise', label: '参评企业', value: '156', unit: '家', theme: 'primary' },
    { key: 'detail', label: '扣分明细', value: '11', unit: '条', theme: 'primary' },
    { key: 'total', label: '扣分总额', value: '-19.4', unit: '分', theme: 'danger' }
]

// 企业信用等级：五个等级 + 数量
export const levels = [
    { key: 'aa', code: 'AA', name: '最优', value: 134, unit: '家', theme: 'aa' },
    { key: 'a', code: 'A', name: '良好', value: 11, unit: '家', theme: 'a' },
    { key: 'b', code: 'B', name: '一般', value: 5, unit: '家', theme: 'b' },
    { key: 'c', code: 'C', name: '较差', value: 5, unit: '家', theme: 'c' },
    { key: 'd', code: 'D', name: '差', value: 1, unit: '家', theme: 'd' }
]

export const levelTotal = 156

export const remark = '按公路水运建设市场信用评价规则评定，年度认定并公示'

// 底部三列
export const deductions = [
    { key: 'org', label: '从业单位扣分', value: '5', unit: '条', theme: 'danger' },
    { key: 'staff', label: '从业人员扣分', value: '6', unit: '条', theme: 'danger' },
    { key: 'bonus', label: '信用附加分', value: '+0.2', unit: '分', theme: 'success' }
]
