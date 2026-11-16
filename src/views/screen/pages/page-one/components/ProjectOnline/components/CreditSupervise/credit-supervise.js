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

// 企业信用等级认定弹窗（节选：A 档按设计稿 10 条，其余档位补充示例）
export const creditLevelRows = [
    { id: 1, grade: 'A', name: '中交公路规划设计院有限公司', type: '设计', region: '北京市', score: null, date: '2025-12-10' },
    { id: 2, grade: 'A', name: '中交一公局第五工程有限公司', type: '施工', region: '北京市', score: 1000, date: '2025-12-08' },
    { id: 3, grade: 'A', name: '上海市政养护管理有限公司', type: '施工', region: '上海市闵行区', score: null, date: '2025-12-05' },
    { id: 4, grade: 'A', name: '苏交科集团股份有限公司', type: '设计', region: '江苏省南京市建邺区', score: 1000, date: '2025-12-05' },
    { id: 5, grade: 'A', name: '华设设计集团股份有限公司', type: '设计', region: '江苏省南京市', score: null, date: '2025-12-05' },
    { id: 6, grade: 'A', name: '中交公路规划设计院有限公司', type: '设计', region: '北京市', score: null, date: '2025-12-10' },
    { id: 7, grade: 'A', name: '中交一公局第五工程有限公司', type: '施工', region: '北京市', score: 1000, date: '2025-12-08' },
    { id: 8, grade: 'A', name: '上海市政养护管理有限公司', type: '施工', region: '上海市闵行区', score: null, date: '2025-12-05' },
    { id: 9, grade: 'A', name: '苏交科集团股份有限公司', type: '设计', region: '江苏省南京市建邺区', score: 1000, date: '2025-12-05' },
    { id: 10, grade: 'A', name: '华设设计集团股份有限公司', type: '设计', region: '江苏省南京市', score: null, date: '2025-12-05' },
    { id: 11, grade: 'AA', name: '浙江省交通规划设计研究院有限公司', type: '设计', region: '浙江省杭州市', score: 1200, date: '2025-12-10' },
    { id: 12, grade: 'AA', name: '宁波市交通规划设计研究院有限公司', type: '设计', region: '浙江省宁波市', score: 1150, date: '2025-12-08' },
    { id: 13, grade: 'B', name: '宁波路桥建设有限公司', type: '施工', region: '浙江省宁波市', score: 820, date: '2025-11-28' },
    { id: 14, grade: 'B', name: '浙江海港建设有限公司', type: '施工', region: '浙江省宁波市', score: 800, date: '2025-11-26' },
    { id: 15, grade: 'C', name: '宁波兴港交通工程有限公司', type: '施工', region: '浙江省余姚市', score: 690, date: '2025-11-20' },
    { id: 16, grade: 'D', name: '浙江远通建设集团有限公司', type: '施工', region: '浙江省慈溪市', score: 560, date: '2025-11-18' }
]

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
