/* eslint-env jest */
import InspectionContent from '@/views/screen/pages/page-one/components/FacilityManager/components/InspectionContent/index.vue'
import OverviewExtra from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/OverviewExtra.vue'
import { getMaintenanceOverview } from '@/api/facilityManager/inspectionContent'

jest.mock('@/api/facilityManager/inspectionContent', () => ({
    getMaintenanceOverview: jest.fn(),
    getBridgePlansList: jest.fn()
}))
jest.mock('@/api/facilityManager/facilityOverview', () => ({ getSharedRegions: jest.fn() }))
jest.mock('@/views/screen/components', () => ({ ScreenSegmenter: {}}))
jest.mock('@/views/screen/pages/page-one/components/ProjectOnline/components/OverviewSegmenter', () => ({}))

describe('设施管家区域口径', () => {
    it('全市选项传递空区域，并作为初始值', () => {
        expect(OverviewExtra.data().region).toBe('')
        const emit = jest.fn()
        OverviewExtra.watch.region.call({ $emit: emit }, '')
        expect(emit).toHaveBeenCalledWith('region-change', '')
    })
    it('只有道路类型切换刷新全市优良率，区县切换仍刷新其他统计', async() => {
        const ctx = { fetchOverview: jest.fn(), fetchExcellence: jest.fn(), fetchBridgeRows: jest.fn() }
        InspectionContent.watch.regionCode.call(ctx)
        expect(ctx.fetchOverview).toHaveBeenCalledTimes(1)
        expect(ctx.fetchBridgeRows).toHaveBeenCalledTimes(1)
        expect(ctx.fetchExcellence).not.toHaveBeenCalled()
        InspectionContent.watch.roadType.call(ctx)
        expect(ctx.fetchExcellence).toHaveBeenCalledTimes(1)
        getMaintenanceOverview.mockResolvedValue({ data: { roadAssessments: { overview: { goodRate: 96.07 }}}})
        const view = { roadType: 'national', regionCode: '330203', excellenceVersion: 0, viewData: {}}
        InspectionContent.methods.fetchExcellence.call(view)
        await Promise.resolve()
        expect(getMaintenanceOverview).toHaveBeenCalledWith({ roadType: 'national' })
        expect(view.viewData.excellence.value).toBe(96.07)
    })
})
