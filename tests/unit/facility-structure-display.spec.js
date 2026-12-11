/* eslint-env jest */
import { formatCount, formatShare } from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/constants'
import { buildDeviceOverview, buildDeviceDistribution, buildOnlineData } from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/views/RoadFacility/facility'
import { buildStructureOverview as buildPortOverview } from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/views/PortStructure/structure'
import { buildStructureOverview, buildStructureSections } from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/views/RoadStructure/structure'
import { buildBridgeRows, buildIndicators, buildExcellence } from '@/views/screen/pages/page-one/components/FacilityManager/components/InspectionContent/inspection'
import { getAllCreditPages, buildCreditStats, buildGradeCounts } from '@/views/screen/pages/page-one/components/ProjectOnline/components/CreditSupervise/credit-miss'

jest.mock('@/api/facilityManager/facilityOverview', () => ({ getSharedRegions: jest.fn() }))

describe('设施设备与结构物展示', () => {
    it('区分未知值和真实零值，并读取联网数', () => {
        expect(formatCount('')).toBe('-')
        expect(formatCount(0)).toBe('0')
        expect(formatShare(null)).toBe('')
        expect(buildDeviceOverview({ knownNetworkCount: 4, networkedCount: 3 }, 1)[2].value).toBe(3)
        expect(buildDeviceOverview({ knownNetworkCount: 0, networkedCount: 0 }, 1)[2].value).toBe('')
    })
    it('使用接口路线名称，不将缺失的同比数据当作零', () => {
        expect(buildBridgeRows([{ routeName: '宁波市绕城高速', name: '桥梁' }, { routeName: null }]).map(row => row.route)).toEqual(['宁波市绕城高速', ''])
        expect(buildIndicators({}, { pqi: null })[0].change).toBe('')
        expect(buildIndicators({ pqi: 92.41033592, pci: 0, rqi: null }, {}).map(item => item.value)).toEqual(['92.41', '0.00', ''])
        expect(buildExcellence({ goodRateChangePoints: null }).yoy).toBe('')
        expect(buildExcellence({ goodRateChangePoints: 0 }).yoy).toContain('0')
    })
    it('保留多个区县，并从无数据的港航统计生成空值', () => {
        expect(buildDeviceDistribution([{ dimension: 'a', total: 3 }, { dimension: 'b', total: 2 }], {}).length).toBe(2)
        const missing = { dataState: 'NO_DATA', overview: { total: 0 }}
        expect(buildPortOverview(missing, missing).map(item => item.value)).toEqual(['', '', '', ''])
    })
    it('总览和区县在线率均按当前在线数量计算，缺少总数不显示零', () => {
        expect(buildOnlineData({ total: 10, onlineCount: 8, averageOnlineRate: 0 }).onlineRate).toBe('80.00')
        expect(buildDeviceDistribution([{ dimension: 'a', total: 10, onlineCount: 8, averageOnlineRate: 0 }, { dimension: 'b', total: 0, onlineCount: 0 }], {}).map(item => item.percent)).toEqual(['80.00', ''])
        expect(buildOnlineData({ total: 0, onlineCount: 0 }).onlineRate).toBe('')
    })
    it('将总量、重点数量和对应类型等级分开展示', () => {
        const dist = { facilityType: [{ dimension: 'bridge', total: 383 }] }
        const details = { bridge: { distribution: { conditionGrade: [{ dimension: 'II', total: 375, share: 97.91 }] }}}
        expect(buildStructureOverview(dist, { bridge: 11 })[0]).toMatchObject({ value: 383, focus: 11 })
        expect(buildStructureSections(dist, details)[0].data[0]).toMatchObject({ name: 'II级', value: 375, percent: 97.91 })
    })
    it('信用统计读取完整分页和总览嵌套字段', async() => {
        const fetcher = jest.fn(({ page }) => Promise.resolve({
            meta: { dataVersion: 'v1' },
            data: { total: 101, list: Array.from({ length: page === 1 ? 100 : 1 }, () => ({ grade: 'AA' })) }
        }))
        const result = await getAllCreditPages(fetcher, {})
        expect(fetcher).toHaveBeenCalledTimes(2)
        expect(fetcher.mock.calls[1][0].dataVersion).toBe('v1')
        expect(buildGradeCounts(result.data.list).aa).toBe(101)
        expect(buildCreditStats({ overview: { participatingEnterprises: 27 }}, 0, 0, 0)[0].value).toBe('27')
    })
})
