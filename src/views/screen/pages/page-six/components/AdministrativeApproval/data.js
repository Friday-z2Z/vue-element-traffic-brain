// 审批办件明细（设计稿示例数据）
export const approvalDetailColumns = [
    { key: 'documentNo', label: '许可决定文书号', flex: 2.4 },
    { key: 'applicant', label: '行政相对人名称', flex: 2 },
    { key: 'category', label: '许可类别', flex: 1 },
    { key: 'permitNo', label: '许可编号', flex: 2.4 },
    { key: 'decisionDate', label: '许可决定日期', flex: 1.3 },
    { key: 'validUntil', label: '有效截止', flex: 1.2 },
    { key: 'action', label: '操作', flex: 0.7 }
]

export const approvalDetailPageSize = 10

// 行政处罚案件明细（设计稿示例数据）
export const penaltyDetailColumns = [
    { key: 'caseNo', label: '案件受理号', flex: 2.2 },
    { key: 'reason', label: '案由', flex: 2.5 },
    { key: 'applicant', label: '行政相对人', flex: 1.8 },
    { key: 'agency', label: '执法机构', flex: 1.4 },
    { key: 'caseDate', label: '立案日期', flex: 1.2 },
    { key: 'fine', label: '罚款金额', flex: 1 },
    { key: 'action', label: '操作', flex: 0.7 }
]

export const penaltyDetailPageSize = 10

// 原页面示例数据，仅供参考，不参与接口调用。
// export const approvalStructure = [
//     { name: '公路政改', value: 22290, text: '22,290', percent: '56.1%', color: '#2B7CF3' },
//     { name: '道路运输', value: 8385, text: '8,385', percent: '21.1%', color: '#5AA6FF' },
//     { name: '渔检', value: 8660, text: '8,660', percent: '21.8%', color: '#8EC5FF' },
//     { name: '港检', value: 17, text: '17', percent: '1.0%', color: '#BED9F7' },
//     { name: '质监', value: 5, text: '5', percent: '0.1%', color: '#8FA8C8' }
// ]
//
// export const approvalStructureCenter = {
//     value: '39,718',
//     label: '累计件数'
// }
//
// export const approvalStructureTotal = '15,359 件'
//
// export const approvalWorkload = {
//     names: ['市本级', '鄞州', '北仑', '慈溪', '余姚', '海曙', '奉化', '宁海', '象山', '镇海', '江北', '前湾', '高新'],
//     values: [2200, 3000, 1500, 3400, 1900, 2600, 1400, 1900, 1100, 2200, 1100, 1900, 1900]
// }
//
// export const approvalTrend = {
//     years: ['2020', '2021', '2022', '2023', '2024'],
//     areaGradient: false,
//     series: [
//         { name: '公路政改', color: '#5B6FE8', data: [5000, 600, 600, 7000, 2000] },
//         { name: '道路运输', color: '#22C7A5', data: [11000, 8000, 1000, 13000, 7000] },
//         { name: '渔检', color: '#2F9BFF', data: [16500, 16000, 15500, 13000, 19000] },
//         { name: '港检', color: '#C77DFF', data: [12000, 10500, 8000, 8500, 11000] },
//         { name: '质监', color: '#FF8B6B', data: [15000, 13500, 11000, 13500, 13500] }
//     ]
// }
//
// // 行政处罚：处罚量结构
// export const penaltyStructure = [
//     { name: '公路领域', value: 11040, text: '11,040', percent: '71.9%', color: '#4087E9' },
//     { name: '道路运输领域', value: 4282, text: '4,282', percent: '27.9%', color: '#38A1FF' },
//     { name: '港口水运领域', value: 20, text: '20', percent: '0.1%', color: '#81AEEF' },
//     { name: '交通工程领域', value: 17, text: '17', percent: '0.1%', color: '#F28D34' }
// ]
//
// export const penaltyStructureCenter = {
//     value: '15,359',
//     label: '累计案件数'
// }
//
// export const penaltyStructureTotal = '15,359 件'
//
// // 行政处罚：执法主体分布
// export const penaltyWorkload = {
//     names: ['市本级', '鄞州区', '慈溪市', '奉化区', '余姚市', '象山县', '宁海县', '海曙区', '江北区', '镇海区', '前湾'],
//     values: [2630, 2500, 1800, 1620, 1550, 1460, 1400, 1350, 1090, 360, 160],
//     color: '#4D8BFF',
//     max: 3000,
//     interval: 750,
//     unit: '件'
// }
//
// // 行政处罚：案件趋势
// export const penaltyTrend = {
//     years: ['2020', '2021', '2022', '2023', '2024'],
//     series: [
//         { name: '公路领域', color: '#7C6CF5', data: [5000, 600, 500, 7000, 2000] },
//         { name: '道路运输领域', color: '#22C7A5', data: [11000, 8000, 1000, 13000, 7000] },
//         { name: '港口水运领域', color: '#F07C5B', data: [16500, 16000, 15500, 13000, 13500] },
//         { name: '交通工程领域', color: '#38C3D6', data: [15000, 13500, 11000, 13500, 19000] }
//     ]
// }
//
// // 审批办件明细（设计稿示例数据）
// export const approvalDetailColumns = [
//     { key: 'documentNo', label: '许可决定文书号', flex: 2.4 },
//     { key: 'applicant', label: '行政相对人名称', flex: 2 },
//     { key: 'category', label: '许可类别', flex: 1 },
//     { key: 'permitNo', label: '许可编号', flex: 2.4 },
//     { key: 'decisionDate', label: '许可决定日期', flex: 1.3 },
//     { key: 'validUntil', label: '有效截止', flex: 1.2 },
//     { key: 'action', label: '操作', flex: 0.7 }
// ]
//
// export const approvalDetailRows = [
//     { documentNo: '甬交许（2025）30001号', applicant: '宁波交运集团', category: '普通', permitNo: '甬交路许字2025第20001号', decisionDate: '2025-01-01', validUntil: '2025-02-01' },
//     { documentNo: '甬交许（2026）30008号', applicant: '甬安物流有限公司', category: '特许', permitNo: '甬交运许字2026第20012号', decisionDate: '2026-04-02', validUntil: '2026-06-02' },
//     { documentNo: '甬交许（2026）30015号', applicant: '市港航建设公司', category: '认可', permitNo: '甬交港许字2026第20023号', decisionDate: '2026-07-03', validUntil: '2026-10-03' },
//     { documentNo: '甬交许（2026）30022号', applicant: '宁波公交集团', category: '核准', permitNo: '甬交质许字2026第20034号', decisionDate: '2026-10-04', validUntil: '2026-11-04' },
//     { documentNo: '甬交许（2026）30029号', applicant: '三江运输有限公司', category: '登记', permitNo: '甬交路许字2026第20045号', decisionDate: '2026-01-05', validUntil: '2026-03-05' },
//     { documentNo: '甬交许（2026）30036号', applicant: '明州客运公司', category: '普通', permitNo: '甬交运许字2026第20056号', decisionDate: '2026-04-06', validUntil: '2026-07-06' },
//     { documentNo: '甬交许（2026）30043号', applicant: '东钱湖旅游客运', category: '特许', permitNo: '甬交港许字2026第20067号', decisionDate: '2026-07-07', validUntil: '2026-08-07' },
//     { documentNo: '甬交许（2026）30050号', applicant: '宁波港股份', category: '认可', permitNo: '甬交质许字2026第20078号', decisionDate: '2026-10-08', validUntil: '2026-12-08' },
//     { documentNo: '甬交许（2026）30057号', applicant: '华通工程建设', category: '核准', permitNo: '甬交路许字2026第20089号', decisionDate: '2026-01-09', validUntil: '2026-04-09' },
//     { documentNo: '甬交许（2025）30064号', applicant: '四明山客运站', category: '登记', permitNo: '甬交港许字2025第20100号', decisionDate: '2025-04-10', validUntil: '2025-05-10' },
//     { documentNo: '甬交许（2026）30071号', applicant: '宁波交运集团', category: '普通', permitNo: '甬交路许字2026第20111号', decisionDate: '2026-07-11', validUntil: '2026-09-11' },
//     { documentNo: '甬交许（2026）30078号', applicant: '甬安物流有限公司', category: '特许', permitNo: '甬交质许字2026第20122号', decisionDate: '2026-10-12', validUntil: '2027-01-12' }
// ]
//
// export const approvalDetailTotal = 10165
// export const approvalDetailPageSize = 10
//
// // 行政处罚案件明细（设计稿示例数据）
// export const penaltyDetailColumns = [
//     { key: 'caseNo', label: '案件受理号', flex: 2.2 },
//     { key: 'reason', label: '案由', flex: 2.5 },
//     { key: 'applicant', label: '行政相对人', flex: 1.8 },
//     { key: 'agency', label: '执法机构', flex: 1.4 },
//     { key: 'caseDate', label: '立案日期', flex: 1.2 },
//     { key: 'fine', label: '罚款金额', flex: 1 },
//     { key: 'action', label: '操作', flex: 0.7 }
// ]
//
// export const penaltyDetailRows = [
//     { caseNo: '甬交受罚〔2025〕50001号', reason: '未按规定进行车辆维护', applicant: '王某', agency: '市本级', caseDate: '2025-01-01', fine: '0.20 万' },
//     { caseNo: '甬交受罚〔2026〕50014号', reason: '超越许可范围从事道路运输经营', applicant: '宁波三江运输公司', agency: '海曙执法大队', caseDate: '2026-06-02', fine: '1.50 万' },
//     { caseNo: '甬交受罚〔2026〕50027号', reason: '未取得从业资格证驾驶道路货物运输车辆', applicant: '华通工程建设有限公司', agency: '鄞州执法大队', caseDate: '2026-11-03', fine: '2.80 万' },
//     { caseNo: '甬交受罚〔2026〕50040号', reason: '货运车辆违法超限运输', applicant: '陈某', agency: '北仑执法大队', caseDate: '2026-04-04', fine: '4.10 万' },
//     { caseNo: '甬交受罚〔2026〕50053号', reason: '危险货物运输车辆未按规定线路行驶', applicant: '明州客运有限公司', agency: '慈溪执法大队', caseDate: '2026-09-05', fine: '5.40 万' },
//     { caseNo: '甬交受罚〔2026〕50066号', reason: '未按规定投保承运人责任险', applicant: '南安物流有限公司', agency: '余姚执法大队', caseDate: '2026-02-06', fine: '6.70 万' },
//     { caseNo: '甬交受罚〔2026〕50079号', reason: '客运车辆站外揽客', applicant: '李某', agency: '市本级', caseDate: '2026-07-07', fine: '8.00 万' },
//     { caseNo: '甬交受罚〔2026〕50092号', reason: '码头未按规定配置防治污染设施', applicant: '华通工程建设有限公司', agency: '海曙执法大队', caseDate: '2026-12-08', fine: '9.30 万' },
//     { caseNo: '甬交受罚〔2026〕50105号', reason: '公路建筑控制区内违法建设', applicant: '宁波港股份有限公司', agency: '鄞州执法大队', caseDate: '2026-05-09', fine: '10.60 万' },
//     { caseNo: '甬交受罚〔2026〕50118号', reason: '出租汽车无正当理由拒载', applicant: '刘某', agency: '北仑执法大队', caseDate: '2026-10-10', fine: '11.90 万' },
//     { caseNo: '甬交受罚〔2026〕50131号', reason: '未按规定进行车辆维护', applicant: '南安物流有限公司', agency: '慈溪执法大队', caseDate: '2026-03-11', fine: '13.20 万' },
//     { caseNo: '甬交受罚〔2025〕50144号', reason: '超越许可范围从事道路运输经营', applicant: '宁波三江运输公司', agency: '余姚执法大队', caseDate: '2025-08-12', fine: '14.50 万' }
// ]
//
// export const penaltyDetailTotal = 10165
// export const penaltyDetailPageSize = 10
// export const penaltyDetailDisplayTotalPages = 12
