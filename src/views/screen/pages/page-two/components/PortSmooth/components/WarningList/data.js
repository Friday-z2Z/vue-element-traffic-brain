// 预警清单：预警对象 / 所属企业 / 预警类型 / 处置状态
export const warningRows = [
    { plate: '浙B D8F26', company: '宁波港东南物流', type: '超时滞留', status: '已处置' },
    { plate: '浙B K2L19', company: '北仑第四集卡', type: '异常集装', status: '处理中' },
    { plate: '浙B M6Q72', company: '慈溪市公路运输', type: '违规进港', status: '待处置' },
    { plate: '浙B A9T35', company: '镇海石化物流', type: '证件到期', status: '处理中' },
    { plate: '浙B H4P08', company: '宁海万顺货运', type: '超载预警', status: '处理中' },
    { plate: '浙B R7Y61', company: '奉化通达运输', type: '疲劳驾驶', status: '待处置' }
]

// 状态文案到徽标 class 的映射
export const statusClass = {
    已处置: 'is-done',
    处理中: 'is-processing',
    待处置: 'is-pending'
}
