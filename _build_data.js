const XLSX = require('xlsx');
const fs = require('fs');

const RJ = (p, s) => XLSX.utils.sheet_to_json(XLSX.readFile(p).Sheets[s], { header: 1, defval: null, raw: false });
const num = v => {
  if (v == null) return null;
  const s = String(v).replace(/[,，\s%]/g, '');
  if (s === '' || s === '/' || s === '-') return null;
  const n = Number(s);
  return isNaN(n) ? null : n;
};

const REGION_COLORS = {
  北仑: '#1f5fbf', 宁海: '#f5a623', 余姚: '#35c9c9', 慈溪: '#4cc38a',
  海曙: '#8fd66a', 镇海: '#3b82f6', 象山: '#2c5f9e', 奉化: '#f06292',
  前湾: '#8ec5ff', 鄞州: '#7f8c9b', 江北: '#6dc0f5', 其他: '#9aa7b8'
};
const REGION_ORDER = ['北仑', '宁海', '余姚', '慈溪', '海曙', '镇海', '象山', '奉化', '前湾', '鄞州', '江北', '其他'];

const RULES = [
  ['北仑', ['杭甬高速复线宁波段三期', '甬台温高速公路改扩建工程北段', '甬舟高速复线好思房', 'G92杭州湾地区环线', 'G329国道北仑', '梅山', '北仑港区协和码头', '郭巨至昆亭']],
  ['镇海', ['S202镇海庄俞', '镇海港区']],
  ['海曙', ['G228国道海曙段', '海曙S309', '海曙四明山', '江北海曙', '228国道海曙段']],
  ['鄞州', ['S309省道鄞州区', 'S203鄞州']],
  ['余姚', ['G228余姚南段', 'S309荷梁线余姚', '西湖岙至五夫', 'G228余姚北段', '329国道余姚', '梁周线']],
  ['慈溪', ['G228慈溪北段', '慈溪中横线', 'G228慈溪南段']],
  ['宁海', ['G527宁海', 'S314宁海', '宁海S314', '宁海县钓鱼礁', '西店至甬绍界', 'G527石浦至长街']],
  ['象山', ['S202象山石浦', '深远海风电']],
  ['奉化', ['甬台温高速公路改扩建工程南段', 'S312奉化', 'S204奉化']],
  ['前湾', ['G228前湾新区段', '前湾新区']]
];
function inferRegion(name) {
  for (const [region, tokens] of RULES) {
    if (tokens.some(t => name.includes(t))) return region;
  }
  return '其他';
}

function lightFromRate(rate) {
  if (rate == null) return 'yellow';
  if (rate >= 0.9) return 'green';
  if (rate >= 0.7) return 'yellow';
  return 'red';
}

const projects = [];
let uid = 0;

// ===== 续建 =====
{
  const r = RJ('d:/www/vue-element-traffic-brain/_f1.xlsx', '附表1-1 续建项目季度计划表 ');
  for (let i = 2; i < r.length; i++) {
    const row = r[i] || [];
    if (row[0] == null || isNaN(Number(row[0]))) continue;
    const name = row[1];
    const totalInvest = num(row[4]);
    const yearPlan = num(row[6]);
    const monthPlan = num(row[7]);
    const monthActual = num(row[8]);
    const cumPlan = num(row[9]);
    const cumActual = num(row[10]);
    const cumRate = cumPlan ? cumActual / cumPlan : null;
    const region = inferRegion(name);
    projects.push({
      id: ++uid, category: 'continued', seq: row[0], name,
      region,
      planDuration: row[2], routeLength: num(row[3]),
      totalInvest, remainingInvest: num(row[5]),
      yearPlan, monthPlan, monthActual, cumPlan, cumActual, cumRate,
      totalInvested: num(row[12]),
      imageProgress2026: row[13], q4Target: row[14],
      octImageProgress: row[19], octPipeline: row[20], octLand: row[21], octCable: row[22],
      unit: row[26], light: lightFromRate(cumRate),
      problems: row[24], suggestions: row[25]
    });
  }
}

// ===== 转在建（新开工） =====
{
  const r = RJ('d:/www/vue-element-traffic-brain/_f3.xlsx', '附表1-1 续建项目季度计划表 ');
  for (let i = 2; i < r.length; i++) {
    const row = r[i] || [];
    if (row[0] == null || isNaN(Number(row[0]))) continue;
    const name = row[1];
    const totalInvest = num(row[4]);
    const yearPlan = num(row[5]);
    const monthPlan = num(row[6]);
    const monthActual = num(row[7]);
    const cumPlan = num(row[8]);
    const cumActual = num(row[9]);
    const cumRate = cumPlan ? cumActual / cumPlan : null;
    const region = inferRegion(name);
    projects.push({
      id: ++uid, category: 'toBuilding', seq: row[0], name,
      region,
      planDuration: row[2], routeLength: num(row[3]),
      totalInvest, remainingInvest: null,
      yearPlan, monthPlan, monthActual, cumPlan, cumActual, cumRate,
      totalInvested: num(row[11]),
      imageProgress2026: row[12], q4Target: row[13],
      octImageProgress: row[19], octPipeline: row[20], octLand: row[21], octCable: row[22],
      unit: row[25], light: lightFromRate(cumRate),
      problems: row[23], suggestions: row[24]
    });
  }
}

// ===== 促开工（前期） =====
{
  const r = RJ('d:/www/vue-element-traffic-brain/_f2.xlsx', 'Sheet1');
  for (let i = 2; i < r.length; i++) {
    const row = r[i] || [];
    if (row[0] == null || isNaN(Number(row[0]))) continue;
    const name = row[1];
    const regionRaw = row[2] || '';
    const region = regionRaw === '江北海曙' ? '海曙' : (REGION_COLORS[regionRaw] ? regionRaw : inferRegion(name));
    const totalInvest = num(row[3]) != null ? num(row[3]) * 10000 : null; // 亿元→万元
    const yearPlan = num(row[6]) != null ? num(row[6]) * 10000 : null;     // 亿元→万元
    const sg = row[50];
    let light = 'yellow';
    if (sg && sg !== '/' && String(sg).trim() !== '') {
      const m = String(sg).match(/(\d{4})\.(\d{1,2})/);
      if (m) light = (+m[1] < 2026 || (+m[1] === 2026 && +m[2] <= 10)) ? 'green' : 'yellow';
      else { const mm = String(sg).match(/(\d{1,2})月/); if (mm) light = (+mm[1] <= 10) ? 'green' : 'yellow'; }
    }
    projects.push({
      id: ++uid, category: 'starting', seq: row[0], name,
      region,
      planDuration: null, routeLength: num(row[5]),
      totalInvest, remainingInvest: null,
      yearPlan, monthPlan: 0, monthActual: 0, cumPlan: 0, cumActual: 0, cumRate: null,
      totalInvested: null,
      planStart: row[4],
      stages: {
        gongke: row[21], chushe: row[38], shigongtu: row[41],
        tudibao: row[45], xianxingduan: row[47], zhengshitd: row[49], shigongxuke: sg
      },
      unit: row[53], light,
      problems: row[51], suggestions: row[52]
    });
  }
}

// ===== 聚合 =====
const CAT = { all: 'all', continued: 'continued', starting: 'starting', toBuilding: 'toBuilding' };
const categoryTotals = { all: projects.length, continued: 0, starting: 0, toBuilding: 0 };
projects.forEach(p => { categoryTotals[p.category]++; });

function regionBreakdown(cat) {
  const list = projects.filter(p => cat === 'all' || p.category === cat);
  const map = {};
  list.forEach(p => { map[p.region] = (map[p.region] || 0) + 1; });
  return REGION_ORDER.filter(rg => map[rg]).map(rg => ({ name: rg, value: map[rg], color: REGION_COLORS[rg] }));
}
const regionData = {
  all: regionBreakdown('all'),
  continued: regionBreakdown('continued'),
  starting: regionBreakdown('starting'),
  toBuilding: regionBreakdown('toBuilding')
};
const regionDetails = REGION_ORDER.filter(rg => regionData.all.find(x => x.name === rg)).map(rg => ({
  name: rg, color: REGION_COLORS[rg],
  all: projects.filter(p => p.region === rg).length,
  continued: projects.filter(p => p.region === rg && p.category === 'continued').length,
  starting: projects.filter(p => p.region === rg && p.category === 'starting').length,
  toBuilding: projects.filter(p => p.region === rg && p.category === 'toBuilding').length
}));

const constr = projects.filter(p => p.category !== 'starting');
const sum = (arr, k) => arr.reduce((s, p) => s + (p[k] || 0), 0);
const overview = {
  project: {
    total: projects.length,
    started: categoryTotals.continued + categoryTotals.toBuilding,
    preStart: categoryTotals.starting,
    rate: ((categoryTotals.continued + categoryTotals.toBuilding) / projects.length * 100).toFixed(1) + '%'
  },
  invest: {
    yearPlanYi: +(sum(projects, 'yearPlan') / 10000).toFixed(2),
    monthPlanYi: +(sum(constr, 'monthPlan') / 10000).toFixed(2),
    monthActualYi: +(sum(constr, 'monthActual') / 10000).toFixed(2),
    cumPlanYi: +(sum(constr, 'cumPlan') / 10000).toFixed(2),
    cumActualYi: +(sum(constr, 'cumActual') / 10000).toFixed(2),
    rate: sum(constr, 'cumPlan') ? (sum(constr, 'cumActual') / sum(constr, 'cumPlan') * 100).toFixed(1) + '%' : '0.0%'
  }
};
const investSummary = [
  { key: 'year', label: '2026年计划投资', plan: overview.invest.yearPlanYi, done: overview.invest.cumActualYi, rate: overview.invest.rate },
  { key: 'month', label: '10月计划/完成', plan: overview.invest.monthPlanYi, done: overview.invest.monthActualYi, rate: (overview.invest.monthPlanYi ? (overview.invest.monthActualYi / overview.invest.monthPlanYi * 100).toFixed(1) + '%' : '0.0%') }
];

const data = { categoryTotals, regionData, regionDetails, overview, investSummary, projects };
let out = '// AUTO-GENERATED from 3 Excel files (2026年10月挂图作战). 重新生成请运行 _build_data.js\n';
out += 'export const LIGHT_LABEL = { green: \'正常\', yellow: \'关注\', red: \'滞后\' }\n';
out += 'export const REGION_COLORS = ' + JSON.stringify(REGION_COLORS, null, 2) + '\n';
for (const k of ['categoryTotals', 'regionData', 'regionDetails', 'overview', 'investSummary', 'projects']) {
  out += `export const ${k} = ${JSON.stringify(data[k], null, 2)};\n`;
}
fs.writeFileSync('d:/www/vue-element-traffic-brain/src/views/screen/pages/page-one/components/ProjectOnline/data/battleData.js', out, 'utf8');

const v = [];
v.push('项目总数=' + projects.length + '  续建=' + categoryTotals.continued + ' 促开工=' + categoryTotals.starting + ' 转在建=' + categoryTotals.toBuilding);
v.push('区域分布(全部)=' + regionData.all.map(x => x.name + ':' + x.value).join(' '));
v.push('投资(万元) 年度计划=' + sum(constr, 'yearPlan') + ' 累计计划=' + sum(constr, 'cumPlan') + ' 累计实际=' + sum(constr, 'cumActual'));
v.push('投资(亿) 年度计划=' + overview.invest.yearPlanYi + ' 累计计划=' + overview.invest.cumPlanYi + ' 累计实际=' + overview.invest.cumActualYi + ' 完成率=' + overview.invest.rate);
v.push('开工率=' + overview.project.rate + ' 已开工=' + overview.project.started);
const unmapped = projects.filter(p => p.region === '其他');
if (unmapped.length) v.push('未匹配区域: ' + unmapped.map(p => p.name + '(' + p.category + ')').join(' | '));
v.push('亮灯: 绿=' + projects.filter(p => p.light === 'green').length + ' 黄=' + projects.filter(p => p.light === 'yellow').length + ' 红=' + projects.filter(p => p.light === 'red').length);
fs.writeFileSync('d:/www/vue-element-traffic-brain/_build_verify.txt', v.join('\n'), 'utf8');
console.log('DONE');
