/* eslint-env jest */
import request from '@/utils/request'
import { getFacilitySnapshots, getReservationRecords, getPortRecords } from '@/api/screen/freight'

jest.mock('@/utils/request', () => jest.fn())

describe('设施快照分页', () => {
    beforeEach(() => request.mockReset())

    it('固定发布版本并读取全部分页', async() => {
        request.mockResolvedValueOnce({ meta: { dataVersion: 'v1' }, data: { total: 2, list: [{ id: 1 }] }})
        request.mockResolvedValueOnce({ meta: { dataVersion: 'v1' }, data: { total: 2, list: [{ id: 2 }] }})
        const rows = await getFacilitySnapshots('yard', { year: 2026 })
        expect(rows.map(row => row.id)).toEqual([1, 2])
        expect(request.mock.calls[1][0].params).toMatchObject({ page: 2, dataVersion: 'v1' })
    })

    it('跨页版本不一致时不返回不完整清单', async() => {
        request.mockResolvedValueOnce({ meta: { dataVersion: 'v1' }, data: { total: 2, list: [{ id: 1 }] }})
        request.mockResolvedValueOnce({ meta: { dataVersion: 'v2' }, data: { total: 2, list: [{ id: 2 }] }})
        await expect(getFacilitySnapshots('parking', {})).rejects.toThrow('发布版本')
    })
})

describe('港口业务记录分页', () => {
    beforeEach(() => request.mockReset())

    it('固定版本并在跨版本时拒绝混合数据', async() => {
        request.mockResolvedValueOnce({ meta: { dataVersion: 'v1' }, data: { total: 2, list: [{ id: 1 }] }})
        request.mockResolvedValueOnce({ meta: { dataVersion: 'v2' }, data: { total: 2, list: [{ id: 2 }] }})
        await expect(getPortRecords('/v1/freight/port/waybills', {})).rejects.toThrow('发布版本')
        expect(request.mock.calls[1][0].params.dataVersion).toBe('v1')
    })

    it('无正式批次时返回空结果', async() => {
        request.mockResolvedValueOnce({ meta: { dataState: 'NO_DATA' }, data: { list: [], total: 0 }})
        expect((await getPortRecords('/v1/freight/port/waybills', {})).records).toEqual([])
    })
})

describe('预约明细分页', () => {
    beforeEach(() => request.mockReset())

    it('沿用列表发布版本读取全部记录', async() => {
        request.mockResolvedValueOnce({ meta: { dataVersion: 'v1' }, data: { total: 2, list: [{ id: 1 }] }})
        request.mockResolvedValueOnce({ meta: { dataVersion: 'v1' }, data: { total: 2, list: [{ id: 2 }] }})
        const rows = await getReservationRecords({ facilityId: '13', type: 'parking', dataVersion: 'v1' })
        expect(rows.map(row => row.id)).toEqual([1, 2])
        expect(request.mock.calls[1][0].params).toMatchObject({ page: 2, facilityId: '13', dataVersion: 'v1' })
    })

    it('分页缺失时拒绝返回部分数据', async() => {
        request.mockResolvedValueOnce({ meta: { dataVersion: 'v1' }, data: { total: 2, list: [{ id: 1 }] }})
        request.mockResolvedValueOnce({ meta: { dataVersion: 'v1' }, data: { total: 2, list: [] }})
        await expect(getReservationRecords({})).rejects.toThrow('分页不完整')
    })
})
