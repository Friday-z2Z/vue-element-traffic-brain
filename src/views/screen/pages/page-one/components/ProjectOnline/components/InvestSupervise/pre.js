// 「前期进度」页签数据
// 数据来源：《规划计划项目.xlsx》宁波市综合交通高质量发展实施方案项目表
// 口径：「(三) 前期谋划类项目」清单，共 107 个项目、10 个领域、总投资 7348.7 亿元（金额单位：亿元）
import iconProject from '@/assets/page-one/icon-pre-project.png'
import iconProjectDelete from '@/assets/page-one/icon-pre-project-delete.png'

// 顶部四个指标
export const preStats = [
    { key: 'count', value: '107', unit: '个', label: '前期谋划项目' },
    { key: 'invest', value: '7348.7', unit: '亿元', label: '总投资' },
    { key: 'fields', value: '10', unit: '类', label: '覆盖领域' },
    { key: 'hundred', value: '20', unit: '个', label: '百亿级项目' }
]

// 领域分布（环形图 + 图例），共 107 个
export const preDomains = [
    { key: 'urban', name: '城市快速路', value: 32, percent: 30, color: '#2b6cf6' },
    { key: 'highway', name: '高速公路', value: 20, percent: 19, color: '#46a8f5' },
    { key: 'provincial', name: '省道', value: 18, percent: 17, color: '#16c1a3' },
    { key: 'port', name: '港口水运', value: 11, percent: 10, color: '#8a5cf6' },
    { key: 'national', name: '国道', value: 10, percent: 9, color: '#18b96d' },
    { key: 'railway', name: '铁路', value: 8, percent: 7, color: '#f5a623' },
    { key: 'post', name: '邮政物流', value: 4, percent: 4, color: '#f7c33f' },
    { key: 'transit', name: '城市公共交通', value: 2, percent: 2, color: '#f2647e' },
    { key: 'airport', name: '机场', value: 1, percent: 1, color: '#8fa8c8' },
    { key: 'lowAltitude', name: '低空新基建', value: 1, percent: 1, color: '#4dc9e6' }
]

export const preDomainTotal = 107

// 投资规模分布（横条按最大档位归一）
export const preScaleBarRef = 39
export const preScales = [
    { key: 'gt100', label: '≥100亿', value: 20, color: '#f2647e' },
    { key: '50to100', label: '50-100亿', value: 16, color: '#f59522' },
    { key: '10to50', label: '10-50亿', value: 39, color: '#f7c33f' },
    { key: 'lt10', label: '<10亿', value: 32, color: '#22b573' }
]

// 前期谋划项目清单（全量 107 个，按总投资从高到低；status: stock 在库 / delete 待删除）
const RAW_PROJECTS = [
    { seq: '01', name: '宁波市城市轨道交通第四期建设项目', amount: 978.1, tags: ['城市公共交通'], org: '宁波市 · 轨道交通集团', status: 'stock' },
    { seq: '02', name: '甬台温高铁(宁波段)', amount: 736, tags: ['铁路'], org: '宁波市 · 市综合枢纽建设中心', status: 'stock' },
    { seq: '03', name: '甬金高铁', amount: 410, tags: ['铁路'], org: '宁波市 · 市综合枢纽建设中心', status: 'stock' },
    { seq: '04', name: '中环快速路北线工程', amount: 400, tags: ['城市快速路'], org: '江北区、镇海区 · 市住建局', status: 'stock' },
    { seq: '05', name: '镇海至余姚高速公路', amount: 300, tags: ['高速公路'], org: '镇海区、慈溪市、余姚市 · 市交通局', status: 'stock' },
    { seq: '06', name: '象山港二通道', amount: 260, tags: ['高速公路'], org: '鄞州区、奉化区、象山县 · 市交通局', status: 'stock' },
    { seq: '07', name: '宁波至余慈市域(郊)铁路工程', amount: 220, tags: ['铁路'], org: '慈溪市、余姚市 · 轨道交通集团', status: 'stock' },
    { seq: '08', name: '象山至六横疏港高速', amount: 200, tags: ['高速公路'], org: '象山县 · 市交通局', status: 'stock' },
    { seq: '09', name: '公园大道(胜陆高架-机场路)', amount: 196.6, tags: ['城市快速路'], org: '余姚市、江北区 · 市住建局', status: 'stock' },
    { seq: '10', name: '宁波疏港环线高速西线北段', amount: 190, tags: ['高速公路'], org: '奉化区、海曙区、江北区 · 市交通局', status: 'stock' },
    { seq: '11', name: '象山至宁海高速公路', amount: 160, tags: ['高速公路'], org: '宁海县、象山县 · 市交通局', status: 'stock' },
    { seq: '12', name: '杭州湾货运铁路(宁波段)', amount: 142, tags: ['铁路'], org: '宁波市 · 市综合枢纽建设中心', status: 'stock' },
    { seq: '13', name: '明港至南田高速', amount: 140, tags: ['高速公路'], org: '象山县 · 市交通局', status: 'stock' },
    { seq: '14', name: '宁波疏港环线高速北线', amount: 130, tags: ['高速公路'], org: '江北区、镇海区 · 市交通局', status: 'stock' },
    { seq: '15', name: '规划南线快速路(环城南路东延-大昆线)', amount: 126.5, tags: ['城市快速路'], org: '北仑区 · 市住建局', status: 'stock' },
    { seq: '16', name: '宁波市域(郊)铁路象山线石浦延伸线', amount: 120.9, tags: ['铁路'], org: '象山县 · 轨道交通集团', status: 'stock' },
    { seq: '17', name: '宁海联络线', amount: 120, tags: ['高速公路'], org: '宁海县、象山县 · 市交通局', status: 'stock' },
    { seq: '18', name: 'G15沈海高速宁波庵东至附海段扩容', amount: 115, tags: ['高速公路'], org: '前湾新区、慈溪市 · 市交通局', status: 'stock' },
    { seq: '19', name: '公园大道(南雷南路-胜陆高架)', amount: 101, tags: ['城市快速路'], org: '余姚市 · 余姚市政府、市住建局', status: 'stock' },
    { seq: '20', name: '中环快速路西线二期工程', amount: 100, tags: ['城市快速路'], org: '江北区、海曙区 · 市住建局', status: 'stock' },
    { seq: '21', name: '鄞城大道(秋实路-明辉路)', amount: 85, tags: ['城市快速路'], org: '海曙区、鄞州区、奉化区 · 市住建局', status: 'stock' },
    { seq: '22', name: '鄞州大道(秋实路-机场路)', amount: 74.4, tags: ['城市快速路'], org: '海曙区 · 市住建局', status: 'stock' },
    { seq: '23', name: '机场路南延(岳林中路至沿海中线)', amount: 74, tags: ['城市快速路'], org: '奉化区 · 市住建局', status: 'stock' },
    { seq: '24', name: '通途路西延(机场路-杭甬高速)', amount: 71.6, tags: ['城市快速路'], org: '海曙区、余姚市 · 市住建局', status: 'stock' },
    { seq: '25', name: '南北大道快速化改造', amount: 70, tags: ['城市快速路'], org: '鄞州区 · 市住建局', status: 'stock' },
    { seq: '26', name: '富春江路(环城南路-进港路)', amount: 69.98, tags: ['城市快速路'], org: '北仑区 · 市住建局', status: 'stock' },
    { seq: '27', name: '十一塘高速公路工程(二期)', amount: 66.8, tags: ['高速公路'], org: '前湾新区 · 前湾新区管委会', status: 'stock' },
    { seq: '28', name: 'G15沈海高速附海至前洋段扩容', amount: 64, tags: ['高速公路'], org: '慈溪市、江北区 · 市交通局', status: 'stock' },
    { seq: '29', name: '通途路东延(东外环-规划南线)', amount: 63.8, tags: ['城市快速路'], org: '鄞州区、高新区、北仑区 · 市住建局', status: 'stock' },
    { seq: '30', name: '329国道慈溪沈海高速至龙山互通段改建工程', amount: 61.4, tags: ['国道'], org: '慈溪市 · 慈溪市政府', status: 'stock' },
    { seq: '31', name: '329国道慈溪慈余界至科六路段改建工程', amount: 56, tags: ['国道'], org: '慈溪市 · 慈溪市政府', status: 'stock' },
    { seq: '32', name: '秋实路(鄞州大道-鄞城大道)工程一期(鄞州大道-文港路)', amount: 51.7, tags: ['城市快速路'], org: '海曙区 · 市住建局', status: 'stock' },
    { seq: '33', name: '宁波舟山港金港铁公水多式联运中心项目', amount: 50, tags: ['港口水运'], org: '余姚市 · 宁波舟山港集团、市交通局、余姚市政府', status: 'stock' },
    { seq: '34', name: '杭甬运河宁波段航道提升工程', amount: 50, tags: ['港口水运'], org: '余姚市 · 宁波舟山港集团、市交通局、余姚市政府', status: 'stock' },
    { seq: '35', name: '奉化大道东延', amount: 50, tags: ['城市快速路'], org: '鄞州区、奉化区 · 市住建局', status: 'stock' },
    { seq: '36', name: '奉化大道西延', amount: 50, tags: ['城市快速路'], org: '奉化区 · 市住建局', status: 'stock' },
    { seq: '37', name: '宁波大道(鄞城大道-奉化大道)', amount: 49, tags: ['城市快速路'], org: '海曙区、奉化区 · 市住建局', status: 'stock' },
    { seq: '38', name: '广德湖南路(泰康西路-景江路)', amount: 48.4, tags: ['城市快速路'], org: '鄞州区 · 市住建局', status: 'stock' },
    { seq: '39', name: '镇浦路过江通道(北环东路-江南路)', amount: 45.5, tags: ['城市快速路'], org: '镇海区、北仑区 · 市住建局', status: 'stock' },
    { seq: '40', name: '世纪大道快速路(沙河互通-解浦收费站)工程', amount: 44.7, tags: ['城市快速路'], org: '镇海区 · 市住建局', status: 'stock' },
    { seq: '41', name: '329国道慈溪龙山互通至慈镇界段改建工程', amount: 43.9, tags: ['国道'], org: '慈溪市 · 慈溪市政府', status: 'stock' },
    { seq: '42', name: '北环快速路东延(东外环-杭甬高速复线)', amount: 43.3, tags: ['城市快速路'], org: '镇海区 · 市住建局', status: 'stock' },
    { seq: '43', name: 'S309鄞州至开化公路鄞州区俞塘至沿海中线段改建工程', amount: 43.1, tags: ['省道'], org: '鄞州区 · 鄞州区政府', status: 'stock' },
    { seq: '44', name: '邱隘至云龙货运外绕线', amount: 43, tags: ['铁路'], org: '宁波市 · 市综合枢纽建设中心', status: 'stock' },
    { seq: '45', name: '福海大道快速路二期工程(韩天线-沿海中线)', amount: 42, tags: ['城市快速路'], org: '鄞州区 · 鄞州区政府', status: 'stock' },
    { seq: '46', name: '秋实路(鄞州大道-鄞城大道)工程二期(文港路-鄞城大道)', amount: 41.6, tags: ['城市快速路'], org: '海曙区 · 市住建局', status: 'stock' },
    { seq: '47', name: '杭甬高速公路宁波高桥至大朱家段智慧化改造及安全提升工程', amount: 40, tags: ['高速公路'], org: '海曙区、鄞州区 · 市交通局', status: 'stock' },
    { seq: '48', name: '宁仙高速', amount: 40, tags: ['高速公路'], org: '宁海县 · 市交通局', status: 'stock' },
    { seq: '49', name: '世纪大道南延二期(鄞州大道-鄞州南收费站)', amount: 36.6, tags: ['城市快速路'], org: '鄞州区 · 市住建局', status: 'stock' },
    { seq: '50', name: 'S203省道长街至越溪群英塘段公路工程', amount: 36, tags: ['省道'], org: '宁海县 · 宁海县政府', status: 'stock' },
    { seq: '51', name: '228国道宁海桥头胡至一市段改建工程', amount: 35, tags: ['国道'], org: '宁海县 · 宁海县政府', status: 'stock' },
    { seq: '52', name: '鄞州大道西延(G228-秋实路)', amount: 32.19, tags: ['城市快速路'], org: '海曙区 · 市住建局', status: 'stock' },
    { seq: '53', name: 'S202象山沿海南线改道工程(丹城至石浦快速通道)', amount: 32, tags: ['省道'], org: '象山县 · 象山县政府', status: 'stock' },
    { seq: '54', name: '慈岱作业区一期码头工程', amount: 30, tags: ['港口水运'], org: '慈溪市、岱山县 · 宁波舟山港集团', status: 'stock' },
    { seq: '55', name: '余慈大道', amount: 30, tags: ['城市快速路'], org: '前湾新区、余姚市 · 前湾新区管委会、余姚市政府', status: 'stock' },
    { seq: '56', name: 'S307北仑至上虞公路余姚胜陆公路至东环北路段改建工程(余丈路至东环北路段)', amount: 26, tags: ['省道'], org: '余姚市 · 余姚市政府', status: 'stock' },
    { seq: '57', name: 'G527国道宁海深圳至新昌界段改建工程', amount: 25, tags: ['国道'], org: '宁海县 · 宁海县政府', status: 'stock' },
    { seq: '58', name: '228国道海曙段工程(鄞县大道-荷梁线)', amount: 24, tags: ['国道'], org: '海曙区 · 海曙区政府', status: 'stock' },
    { seq: '59', name: '机场快速路南延工程北段一期(鄞州大道-光文路)', amount: 20.2, tags: ['城市快速路'], org: '海曙区 · 市住建局', status: 'stock' },
    { seq: '60', name: 'S202鄞州鄞县大道至沿海中线段扩建工程', amount: 19.4, tags: ['省道'], org: '鄞州区 · 鄞州区政府', status: 'stock' },
    { seq: '61', name: 'S314象山至天台公路泗洲头至胡陈段改建工程', amount: 16.4, tags: ['省道'], org: '宁海县、象山县 · 宁海县政府、象山县政府', status: 'stock' },
    { seq: '62', name: '机场快速路南延工程北段二期(光文路-景江路)', amount: 15.6, tags: ['城市快速路'], org: '海曙区、鄞州区 · 市住建局', status: 'stock' },
    { seq: '63', name: '甬台温高速公路宁波五乡至姜山段智慧化改造及安全提升工程', amount: 15.3, tags: ['高速公路'], org: '鄞州区 · 市交通局', status: 'stock' },
    { seq: '64', name: '宁波沈海高速公路增设前湾南出入口工程', amount: 15.3, tags: ['高速公路'], org: '前湾新区 · 市交通局', status: 'stock' },
    { seq: '65', name: '228国道奉化下王至下陈段改建工程', amount: 15, tags: ['国道'], org: '奉化区 · 奉化区政府', status: 'stock' },
    { seq: '66', name: '宁波大道一期工程(北外环-公园大道)', amount: 12.77, tags: ['城市快速路'], org: '江北区 · 市住建局', status: 'stock' },
    { seq: '67', name: '十一塘高速公路工程(三期)', amount: 12, tags: ['高速公路'], org: '慈溪市 · 市交通局', status: 'stock' },
    { seq: '68', name: '狮子山码头', amount: 11, tags: ['港口水运'], org: '奉化区 · 奉化区政府', status: 'stock' },
    { seq: '69', name: 'S203省道新塘至兰头段公路工程', amount: 10.3, tags: ['省道'], org: '宁海县 · 宁海县政府', status: 'stock' },
    { seq: '70', name: '宁波舟山港梅山港区11#泊位工程', amount: 10, tags: ['港口水运'], org: '北仑区 · 宁波舟山港集团', status: 'stock' },
    { seq: '71', name: '杭甬高速余姚服务区增设互通出入口及接线工程', amount: 10, tags: ['高速公路'], org: '余姚市 · 市交通局', status: 'stock' },
    { seq: '72', name: '329国道北仑烟墩至陈华段改建工程', amount: 10, tags: ['国道'], org: '北仑区 · 北仑区政府', status: 'stock' },
    { seq: '73', name: '胜陆高架(十一塘高速节点)', amount: 10, tags: ['城市快速路'], org: '前湾新区 · 市住建局', status: 'stock' },
    { seq: '74', name: '航空物流-冷链供应链项目', amount: 10, tags: ['邮政物流'], org: '海曙区 · 农商发展集团', status: 'stock' },
    { seq: '75', name: '奉化甬金铁路货运物流项目', amount: 10, tags: ['邮政物流'], org: '奉化区 · 奉化区政府', status: 'stock' },
    { seq: '76', name: '228国道奉化岳林交叉口改造工程', amount: 8, tags: ['国道'], org: '奉化区 · 奉化区政府', status: 'stock' },
    { seq: '77', name: 'S203省道鄞玉线泗洲头至长街段改建工程', amount: 8, tags: ['省道'], org: '象山县 · 象山县政府', status: 'stock' },
    { seq: '78', name: 'S309鄞州至开化公路海曙区章水至余姚界段改建工程', amount: 7.9, tags: ['省道'], org: '海曙区 · 海曙区政府', status: 'stock' },
    { seq: '79', name: 'S310奉化至桐庐公路余姚S206至上虞界段改建工程(原梨白线)', amount: 7.3, tags: ['省道'], org: '余姚市 · 余姚市政府', status: 'stock' },
    { seq: '80', name: '象山通用航空机场', amount: 6.8, tags: ['机场'], org: '象山县 · 象山县政府', status: 'stock' },
    { seq: '81', name: 'S209奉化至庆元路奉化沙堤至溪口西出口段改建工程', amount: 6.6, tags: ['省道'], org: '奉化区 · 奉化区政府', status: 'stock' },
    { seq: '82', name: '余姚至嵊州高速公路(宁波段)', amount: 6, tags: ['高速公路'], org: '余姚市 · 市交通局', status: 'stock' },
    { seq: '83', name: 'S203省道鄞玉线西周至泗洲头段改建工程', amount: 6, tags: ['省道'], org: '象山县 · 象山县政府', status: 'stock' },
    { seq: '84', name: '九龙大道(北外环-东海大道)二期(金池路-慈溪界)', amount: 6, tags: ['城市快速路'], org: '镇海区 · 市住建局', status: 'stock' },
    { seq: '85', name: '宁海县智慧物流公路港', amount: 6, tags: ['邮政物流'], org: '宁海县 · 宁海县政府', status: 'stock' },
    { seq: '86', name: 'S206嘉善至余姚公路余姚梁弄穿镇段改建工程(浒溪线)', amount: 5.7, tags: ['省道'], org: '余姚市 · 余姚市政府', status: 'stock' },
    { seq: '87', name: '宁波市轨道交通1号线西延工程', amount: 5.6, tags: ['城市公共交通'], org: '海曙区 · 轨道交通集团', status: 'stock' },
    { seq: '88', name: '穿山疏港高速公路增设北仑白峰互通工程', amount: 5.5, tags: ['高速公路'], org: '北仑区 · 市交通局', status: 'stock' },
    { seq: '89', name: '兴慈八路快速路二期(滨海五路-玉海东路)', amount: 5.4, tags: ['城市快速路'], org: '前湾新区 · 前湾新区管委会', status: 'stock' },
    { seq: '90', name: '228国道宁海跃龙至一市段拓宽工程', amount: 5.3, tags: ['国道'], org: '宁海县 · 宁海县政府', status: 'stock' },
    { seq: '91', name: '宁波绕城高速增设广德湖路出入口工程', amount: 5, tags: ['高速公路'], org: '鄞州区 · 市交通局', status: 'stock' },
    { seq: '92', name: 'S312北仑至嵊州公路奉化下陈至王家岭段公路工程', amount: 4, tags: ['省道'], org: '奉化区 · 奉化区政府', status: 'stock' },
    { seq: '93', name: '宁波至余姚城际铁路丈亭站', amount: 3.9, tags: ['铁路'], org: '余姚市 · 市综合枢纽建设中心', status: 'stock' },
    { seq: '94', name: '宁波至余姚城际铁路三七市站', amount: 3.67, tags: ['铁路'], org: '余姚市 · 市综合枢纽建设中心', status: 'stock' },
    { seq: '95', name: 'S204麻岙岭隧道及接线工程', amount: 3.3, tags: ['省道'], org: '宁海县 · 宁海县政府', status: 'stock' },
    { seq: '96', name: 'S204余姚至温岭公路余姚大隐至海曙段改造工建(甬梁线大隐段、通途路延伸工程)', amount: 3.2, tags: ['省道'], org: '余姚市 · 余姚市政府', status: 'stock' },
    { seq: '97', name: '宁海县磨盘山码头改造提升工程', amount: 2.5, tags: ['港口水运'], org: '宁海县 · 宁海县政府', status: 'stock' },
    { seq: '98', name: 'S204余姚大隐至海曙段(大隐互通段)改建工程', amount: 2.1, tags: ['省道'], org: '海曙区、余姚市 · 海曙区政府、余姚市政府', status: 'stock' },
    { seq: '99', name: '象山港港区西周作业区西周公共货运码头', amount: 2, tags: ['港口水运'], org: '象山县 · 象山县政府', status: 'stock' },
    { seq: '100', name: '宁波象山港港区和创物流码头改扩建工程', amount: 2, tags: ['港口水运'], org: '奉化区 · 奉化区政府', status: 'stock' },
    { seq: '101', name: 'S209溪口西至新昌界提升', amount: 2, tags: ['省道'], org: '奉化区 · 奉化区政府', status: 'stock' },
    { seq: '102', name: '宁波市象山现代物流园区三、四、五期项目', amount: 2, tags: ['邮政物流'], org: '象山县 · 象山县政府', status: 'stock' },
    { seq: '103', name: '浙江海事局宁波南田海事工作船码头工程', amount: 1.8, tags: ['港口水运'], org: '象山县 · 象山县政府', status: 'stock' },
    { seq: '104', name: '宁波舟山港穿山港区中宅矿石码头卸船泊位等级提升工程', amount: 1.7, tags: ['港口水运'], org: '北仑区 · 宁波舟山港集团', status: 'stock' },
    { seq: '105', name: '北外环庄桥机场段断点', amount: 1.7, tags: ['城市快速路'], org: '江北区 · 市住建局', status: 'stock' },
    { seq: '106', name: '“雄镇云枢”及区低空智能体运营服务中心建设项目', amount: 1.39, tags: ['低空新基建'], org: '镇海区 · 镇海区政府', status: 'stock' },
    { seq: '107', name: '石浦港区力华港机配套码头工程', amount: 1, tags: ['港口水运'], org: '象山县 · 象山县政府', status: 'stock' }
]

export function buildPreProjects() {
    return RAW_PROJECTS.map(item => ({
        ...item,
        key: item.seq,
        icon: item.status === 'delete' ? iconProjectDelete : iconProject,
        statusText: item.status === 'delete' ? '待删除' : '在库',
        isDelete: item.status === 'delete'
    }))
}
