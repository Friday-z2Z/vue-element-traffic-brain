/* eslint-env jest */
import { getPortRecords } from '@/api/screen/freight'
import { loadFacilityData, rate } from '@/views/screen/pages/page-two/components/FreightDrill/facilityData'

jest.mock('@/api/screen/freight', () => ({ getPortRecords: jest.fn() }))

describe('港口设施真实观测', () => {
    beforeEach(() => getPortRecords.mockReset())

    it('按设施和同一发布版本读取档案与历史观测', async() => {
        getPortRecords.mockResolvedValueOnce({ records: [{ address: '地址' }] })
        getPortRecords.mockResolvedValueOnce({ records: [{ periodType: 'month', occupied: 10 }] })
        getPortRecords.mockResolvedValueOnce({ records: [{ boxType: '20GP', boxCount: 3 }] })
        const data = await loadFacilityData({ facilityId: '13', recordDate: '2026-12-10', dataVersion: 'v1' }, 'yard')
        expect(data.profile.address).toBe('地址')
        expect(data.observations[0].occupied).toBe(10)
        expect(data.boxes[0].boxCount).toBe(3)
        expect(getPortRecords.mock.calls[1][1]).toMatchObject({ facilityId: '13', dataVersion: 'v1', dateFrom: '2026-01-01', dateTo: '2026-12-11' })
    })

    it('缺少分子或分母时不构造百分比', () => {
        expect(rate(null, 100)).toBe('-')
        expect(rate(1, 0)).toBe('-')
        expect(rate(0, 100)).toBe('0.0%')
    })
})
