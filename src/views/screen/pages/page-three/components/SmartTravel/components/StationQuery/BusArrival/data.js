export const routeOptions = [
    { label: '线路', value: '' },
    { label: '15路', value: '15' },
    { label: '2路', value: '2' },
    { label: '6路', value: '6' }
]

export const arrivalInfo = {
    route: '15路',
    direction: '往望春站方向（望春站-白鹤新村站）',
    count: 4
}

// 设计稿示例：同一线路的在途车辆
export const arrivalRows = Array.from({ length: 7 }, (_, index) => ({
    key: index,
    plate: '浙B·6283D',
    direction: '望春站-白鹤新村站',
    current: '灵桥东站',
    speed: '36km/h',
    next: '兴宁桥站',
    distance: '60m'
}))
