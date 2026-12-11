/* eslint-env jest */
import { distributionValues } from '@/views/screen/pages/page-five/constants'

describe('应急分类统计', () => {
    it('按分类代码提取记录数或资源数量', () => {
        const rows = [{ dimension: 'team', total: 3, totalQuantity: 225 }, { dimension: 'expert', total: 1, totalQuantity: 12 }]
        expect(distributionValues(rows)).toEqual({ team: 3, expert: 1 })
        expect(distributionValues(rows, 'totalQuantity')).toEqual({ team: 225, expert: 12 })
        expect(distributionValues(null)).toEqual({})
    })
})
