/* eslint-env jest */
import { buildAdjustmentRows, buildBonusCard } from '@/views/screen/pages/page-one/components/ProjectOnline/components/CreditSupervise/credit-miss'

describe('信用监管展示', () => {
    it('单位扣分显示关联企业名称及处理状态', () => {
        expect(buildAdjustmentRows([{ enterpriseName: '单位甲', name: '记录', scoreChange: -0.5, processStatus: '已扣分', projectName: '项目甲' }])[0])
            .toEqual({ name: '单位甲', score: '-0.50', status: '已扣分', project: '项目甲' })
    })

    it('附加分各字段来自同一条记录，不累计其他记录', () => {
        expect(buildBonusCard([
            { projectName: '项目甲', scoreChange: 0.2, reason: '原因甲', evidence: '依据甲' },
            { projectName: '项目乙', scoreChange: 1.5, reason: '原因乙' }
        ])).toEqual({ title: '项目甲', score: '+0.2', desc: '原因甲', rule: '加分依据：依据甲' })
    })
})
