import keyIcon from '@/assets/page-six/task-key.png'
import doingIcon from '@/assets/page-six/task-doing.png'
import passIcon from '@/assets/page-six/task-pass.png'
import rejectIcon from '@/assets/page-six/task-reject.png'
import urgeIcon from '@/assets/page-six/task-urge.png'
import doneIcon from '@/assets/page-six/task-done.png'
import { getCurrentYear } from '@/views/screen/utils/date'

// 重点工作推进周趋势：柱为「进行中 + 已办结」堆叠，总数 = 两段之和
export const weekTrend = {
    weeks: ['第36周', '第37周', '第38周', '第39周', '第40周', '第41周', '第42周', '第43周', '第44周', '第45周'],
    inProgress: [19, 17, 14, 10, 12, 10, 23, 19, 13, 19],
    completed: [17, 9, 17, 19, 12, 11, 17, 15, 27, 14],
    totals: [36, 26, 31, 29, 24, 21, 40, 34, 40, 33]
}

// 事项结构 - 顶部三张卡片
export const structureCards = [
    { key: 'key', label: '年度重点工作事项', value: 9, tone: 'normal', icon: keyIcon },
    { key: 'doing', label: '进行中', value: 4, tone: 'green', icon: doingIcon },
    { key: 'done', label: '已办结', value: 1, tone: 'normal', icon: passIcon }
]

// 事项结构 - 解决时效分布（横向堆叠条）
export const timelinessData = [
    { name: '1个月内', value: 1, percent: '11%', color: '#2B6CF6' },
    { name: '1-3个月', value: 5, percent: '56%', color: '#FF9500' },
    { name: '3个月以上', value: 3, percent: '33%', color: '#FF3D6E' }
]

// 事项结构 - 重要等级分布（横向堆叠条）
export const importanceData = [
    { name: '高', value: 8, percent: '89%', color: '#FF3D6E' },
    { name: '中', value: 1, percent: '11%', color: '#FF9500' }
]

export const keyTaskRows = [
    { key: 1, no: '（2026）1号', name: '甬金衢上宁波段', source: '市领导交办', leader: '樊献鹏', dept: '局规划处', coop: '高建中心', period: '1-3个月', deadline: '（26.10）', level: '高', reporter: '金鹏飞', status: '已报', statusTone: 'reported' },
    { key: 2, no: '（2026）2号', name: '杭甬高速改扩建', source: '省领导交办', leader: '樊献鹏', dept: '局规划处', coop: '高建中心', period: '1个月内', deadline: '（26.10.22）', level: '高', reporter: '金鹏飞', status: '已报', statusTone: 'reported' },
    { key: 3, no: '（2026）3号', name: '绕城内T形高速收费到期研究', source: '省领导交办', leader: '樊献鹏', dept: '局规划处', coop: '高建中心', period: '1-3个月', deadline: '（26.10）', level: '高', reporter: '金鹏飞', status: '未报', statusTone: 'pending' },
    { key: 4, no: '（2026）4号', name: '甬金高速改扩建（含奉化联络线）', source: '部门报送', leader: '樊献鹏', dept: '局规划处', coop: '高建中心', period: '1-3个月', deadline: '（26.10）', level: '高', reporter: '金鹏飞', status: '已报', statusTone: 'reported' },
    { key: 5, no: '（2026）5号', name: '绕城西段改线工程和枢纽片区综合交通规划编制', source: '部门报送', leader: '吴献鹏、董健', dept: '高建中心', coop: '局规划处', period: '1-3个月', deadline: '（26.10）', level: '高', reporter: '姚琦斌', status: '已报', statusTone: 'reported' },
    { key: 6, no: '（2026）6号', name: '象山港二通道', source: '市领导交办', leader: '董健', dept: '局规划处', coop: '高建中心', period: '3个月以上', deadline: '（26.10）', level: '高', reporter: '金鹏飞', status: '退回', statusTone: 'returned' },
    { key: 7, no: '（2026）7号', name: '新能源无人重卡车智能运输示范应用', source: '省领导交办', leader: '楼滨正', dept: '局科技处', coop: '局运输处、设施处、宣教处', period: '1-3个月', deadline: '（26.10）', level: '高', reporter: '庄莹', status: '已报', statusTone: 'reported' },
    { key: 8, no: '（2026）8号', name: '交通领域碳达峰攻坚', source: '省市工作部署', leader: '楼滨正', dept: '局科技处', coop: '各业务处室、局属单位', period: '3个月以上', deadline: '（26.10）', level: '高', reporter: '付洋洋', status: '已报', statusTone: 'reported' },
    { key: 9, no: '（2026）9号', name: '交通领域碳达峰攻坚', source: '省市工作部署', leader: '楼滨正', dept: '局科技处', coop: '各业务处室、局属单位', period: '3个月以上', deadline: '（26.10）', level: '高', reporter: '付洋洋', status: '已报', statusTone: 'reported' },
    { key: 10, no: '（2026）10号', name: '交通领域碳达峰攻坚', source: '省市工作部署', leader: '楼滨正', dept: '局科技处', coop: '各业务处室、局属单位', period: '3个月以上', deadline: '（26.10）', level: '高', reporter: '付洋洋', status: '已报', statusTone: 'reported' },
    { key: 11, no: '（2026）11号', name: '交通领域碳达峰攻坚', source: '省市工作部署', leader: '楼滨正', dept: '局科技处', coop: '各业务处室、局属单位', period: '3个月以上', deadline: '（26.10）', level: '高', reporter: '付洋洋', status: '已报', statusTone: 'reported' },
    { key: 12, no: '（2026）12号', name: '交通领域碳达峰攻坚', source: '省市工作部署', leader: '楼滨正', dept: '局科技处', coop: '各业务处室、局属单位', period: '3个月以上', deadline: '（26.10）', level: '高', reporter: '付洋洋', status: '已报', statusTone: 'reported' }
]

export const weeklyFlow = [
    { key: 'pending', label: '待填报', value: '1', percent: '11%' },
    { key: 'reported', label: '已填报', value: '1', percent: '11%' },
    { key: 'director', label: '处长审批', value: '2', percent: '22%' },
    { key: 'leader', label: '牵头领导审批', value: '2', percent: '22%' },
    { key: 'passed', label: '已通过', value: '3', percent: '33%' }
]

export const weeklyFooter = {
    returned: '1',
    unsubmitted: '1'
}

export const majorTasks = [
    {
        key: 'key',
        label: '重点事项数',
        value: '9',
        unit: '项',
        note: '涉及 4 个牵头部门',
        noteTone: 'muted',
        icon: keyIcon
    },
    {
        key: 'pass',
        label: '项目通过',
        value: '7',
        unit: '个',
        note: '通过率 78% ↑',
        noteTone: 'green',
        icon: passIcon
    },
    {
        key: 'reject',
        label: '不通过数',
        value: '1',
        unit: '项',
        note: '已退回重报',
        noteTone: 'red',
        icon: rejectIcon
    },
    {
        key: 'urge',
        label: '催办次数',
        value: '2',
        unit: '次',
        note: '周期自动催报',
        noteTone: 'muted',
        icon: urgeIcon
    },
    {
        key: 'done',
        label: '已办结',
        value: '1',
        unit: '项',
        note: '已停发周报',
        noteTone: 'muted',
        icon: doneIcon
    }
]

// 月度 / 年度切换：年度口径派生近五年趋势、结构和清单
export function getMajorTaskData(period) {
    if (period !== 'year') {
        return { weekTrend, structureCards, timeliness: timelinessData, importance: importanceData, rows: keyTaskRows }
    }

    const year = getCurrentYear()
    const years = Array.from({ length: 5 }, (_, index) => String(Number(year) - 4 + index))
    const annualInProgress = [12, 15, 13, 18, 20]
    const annualCompleted = [8, 11, 14, 16, 18]

    return {
        weekTrend: {
            weeks: years.map(item => `${item}年`),
            inProgress: annualInProgress,
            completed: annualCompleted,
            totals: annualInProgress.map((value, index) => value + annualCompleted[index])
        },
        structureCards: [
            { ...structureCards[0], value: 42 },
            { ...structureCards[1], value: 18 },
            { ...structureCards[2], value: 12 }
        ],
        timeliness: [
            { name: '1个月内', value: 6, percent: '14%', color: '#2B6CF6' },
            { name: '1-3个月', value: 22, percent: '52%', color: '#FF9500' },
            { name: '3个月以上', value: 14, percent: '33%', color: '#FF3D6E' }
        ],
        importance: [
            { name: '高', value: 31, percent: '74%', color: '#FF3D6E' },
            { name: '中', value: 11, percent: '26%', color: '#FF9500' }
        ],
        rows: keyTaskRows.map((row, index) => ({
            ...row,
            no: row.no.replace('（2026）', `（${year}）`),
            period: index % 3 === 0 ? '1个月内' : (index % 3 === 1 ? '1-3个月' : '3个月以上'),
            deadline: `（${year.slice(2)}.12）`
        }))
    }
}
