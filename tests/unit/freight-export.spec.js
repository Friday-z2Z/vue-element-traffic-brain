/* eslint-env jest */
import ExportButton from '@/views/screen/pages/page-two/components/FreightDrill/FreightExportButton.vue'
import { getToken } from '@/utils/auth'

jest.mock('@/utils/auth', () => ({ getToken: jest.fn() }))

describe('货运表格导出', () => {
    beforeEach(() => { global.fetch = jest.fn(); getToken.mockReset() })

    it('空表提示并且不请求后端', async() => {
        const context = { rows: [], $message: { info: jest.fn() }}
        await ExportButton.methods.download.call(context)
        expect(context.$message.info).toHaveBeenCalledWith('暂无可导出的数据')
        expect(global.fetch).not.toHaveBeenCalled()
    })

    it('将显示的列和行发送给后端并下载 CSV', async() => {
        jest.useFakeTimers()
        URL.createObjectURL = jest.fn(() => 'blob:test')
        URL.revokeObjectURL = jest.fn()
        const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
        global.fetch.mockResolvedValue({ ok: true, headers: { get: () => 'text/csv' }, blob: async() => new Blob(['csv']) })
        getToken.mockReturnValue('test-token')
        const context = { columns: ['名称', '状态'], rows: [['一', { text: '正常' }, { internal: 1 }]], filename: '清单', $message: { error: jest.fn() }}
        await ExportButton.methods.download.call(context)
        expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/v1/freight/exports/table'), expect.objectContaining({ method: 'POST', headers: { 'Content-Type': 'application/json', token: 'test-token' }, body: JSON.stringify({ columns: ['名称', '状态'], rows: [['一', '正常']] }) }))
        expect(click).toHaveBeenCalled()
        expect(context.loading).toBe(false)
        jest.runAllTimers()
        click.mockRestore()
        jest.useRealTimers()
    })
})
