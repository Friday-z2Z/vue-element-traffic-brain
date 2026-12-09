import { bar3DSeries } from '@/views/screen/utils/bar3d'

export function createTrendSeries({ totals, inProgress, completed }, selected = {}) {
    return [
        // 总数柱在两段堆叠柱后方，图例控制背景柱及柱顶总数。
        bar3DSeries({
            name: '总数', data: totals, color: '#c9d9ee', legendColor: '#c9d9ee',
            label: { formatter: raw => raw }, z: 1
        }),
        bar3DSeries({ name: '进行中', data: inProgress, color: '#2D87FF', legendColor: '#2D87FF', z: 2 }),
        bar3DSeries({ name: '已办结', data: completed, base: selected['进行中'] === false ? null : inProgress, color: '#FFC13F', legendColor: '#FFC13F', z: 3 })
    ]
}
