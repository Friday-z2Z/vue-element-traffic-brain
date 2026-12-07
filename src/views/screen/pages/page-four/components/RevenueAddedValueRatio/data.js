const colors = ['#2f7cf3', '#12b886', '#f5a623', '#8b5cf6', '#f04867']

const buildPie = (values, percentages) => values.map((value, index) => ({
    name: [
        '道路运输业',
        '水上运输业',
        '其他',
        '仓储业',
        '仓储业'
    ][index],
    value,
    color: colors[index],
    percent: `${percentages[index]}%`
}))

export const revenueRatio = {
    total: '90.3',
    unit: '亿元',
    label: '营收',
    pie: buildPie([23.8, 20.7, 15.0, 10.7, 9.6], [23.8, 20.7, 15.0, 10.7, 9.6])
}

export const addedValueRatio = {
    total: '29.3',
    unit: '亿元',
    label: '增加值',
    pie: buildPie([22.1, 19.9, 14.5, 11.1, 9.7], [22.1, 19.9, 14.5, 11.1, 9.7])
}
