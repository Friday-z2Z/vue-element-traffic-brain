// 信用监管详情面板（按设计稿：宁波信用总览 / 信用等级 / 从业单位扣分 / 从业人员扣分 / 企业附加分）

// 宁波信用总览
export const overview = {
    title: '宁波信用总览',
    tag: '交通工程',
    stats: [
        { label: '参评企业', value: '156', unit: '家', theme: 'primary' },
        { label: '加分审定', value: '11', unit: '家', theme: 'primary' },
        { label: '扣分总数', value: '-19.4', unit: '分', theme: 'danger' }
    ],
    foot: '口径: 所属地区 · 宁波市（浙江省交通运输信用管理与服务系统 · 扣分管理）'
}

// 信用等级五档
export const levels = [
    { key: 'aa', code: 'AA', value: 134, unit: '家', name: '信用最优', theme: 'aa' },
    { key: 'a', code: 'A', value: 11, unit: '家', name: '信用良好', theme: 'a' },
    { key: 'b', code: 'B', value: 5, unit: '家', name: '信用一般', theme: 'b' },
    { key: 'c', code: 'C', value: 5, unit: '家', name: '信用较差', theme: 'c' },
    { key: 'd', code: 'D', value: 1, unit: '家', name: '信用差', theme: 'd' }
]

export const levelFoot = '按公路水运建设市场从业单位信用评价细则评定，等级按半年度认定并公示；未数据按宁波真实分档比例折算'

// 从业单位扣分
export const orgDeductions = [
    { name: '中交隧道工程局有限公司', score: '-4.00', status: '扣分审核中', project: 'S202镇海庄俞公路至澥浦北段公路工程（镇海一期）' },
    { name: '北京公科飞达交通工程发展有限公司', score: '-0.50', status: '已扣分', project: 'S309省道鄞州区东钱湖段新建工程（机电工程标段）' },
    { name: '中交上海航道局有限公司', score: '-0.20', status: '已扣分', project: '228国道慈溪庵东至余姚梨洲段工程（余慈大道城市北环至周浒公路段）' },
    { name: '浙江交工集团股份有限公司', score: '-0.60', status: '已扣分', project: 'G9221杭甬高速宁波段三期工程威海路至柴桥段' }
]

// 从业人员扣分
export const staffDeductions = [
    { name: '郑连乔', score: '-8.00', status: '扣分审核中', project: 'S202镇海庄俞公路至澥浦北路（镇海一期）· SG07-1标段' },
    { name: '李亚辉', score: '-4.00', status: '扣分审核中', project: 'S202镇海庄俞公路至澥浦北路（镇海一期）· SG07-1标段' },
    { name: '何晓峰', score: '-0.50', status: '扣分审核中', project: 'S202镇海庄俞公路至澥浦北路（镇海一期）· SG07-1标段' }
]

// 企业附加分
export const bonus = {
    title: 'G9221杭甬高速宁波段三期工程威海路至柴桥段',
    score: '+0.2',
    desc: '列入平安百年品质工程示范创建示范项目，省级加0.2分/项',
    rule: '加分奖励: 平安百年品质工程示范 0.2分/项 · 省级示范 0.5分 · 李春奖 1分'
}
