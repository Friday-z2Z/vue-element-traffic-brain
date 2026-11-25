import keyIcon from '@/assets/page-six/task-key.png'
import passIcon from '@/assets/page-six/task-pass.png'
import rejectIcon from '@/assets/page-six/task-reject.png'
import urgeIcon from '@/assets/page-six/task-urge.png'
import doneIcon from '@/assets/page-six/task-done.png'

export const weekTrend = {
    weeks: ['第36周', '第37周', '第38周', '第39周', '第40周', '第41周', '第42周', '第43周', '第44周', '第45周'],
    series: [
        { name: '重点事项数', color: '#357DFF', data: [76, 76, 82, 82, 82, 82, 82, 82, 82, 82] },
        { name: '完成总数', color: '#22C7A5', data: [63, 55, 63, 73, 63, 72, 63, 72, 63, 55] },
        { name: '催办数', color: '#F5A623', data: [33, 25, 25, 16, 33, 16, 16, 6, 25, 16] }
    ]
}

export const timelinessData = [
    { name: '1个月内', value: 1, text: '1', percent: '11%', color: '#F04B5A' },
    { name: '1-3个月', value: 5, text: '5', percent: '56%', color: '#F5A623' },
    { name: '3个月以上', value: 3, text: '3', percent: '33%', color: '#2F6FE0' }
]

export const importanceData = [
    { name: '高等级', value: 8, text: '8', percent: '89%', color: '#F04B5A' },
    { name: '中等级', value: 1, text: '1', percent: '11%', color: '#F5A623' },
    { name: '低等级', value: 0, text: '0', percent: '0%', color: '#A9C7F5' }
]

export const keyTaskRows = [
    { key: 1, no: '（2026）1号', name: '甬金高速宁波段', source: '市领导交办', leader: '吴树新', dept: '局规划处', coop: '高建中心', period: '1-3个月', deadline: '（26.10）', level: '高', reporter: '金鹏飞', status: '已报', statusTone: 'reported' },
    { key: 2, no: '（2026）2号', name: '杭甬高速改扩建', source: '省领导交办', leader: '吴树新', dept: '局规划处', coop: '高建中心', period: '1个月内', deadline: '（26.10.22）', level: '高', reporter: '金鹏飞', status: '已报', statusTone: 'reported' },
    { key: 3, no: '（2026）3号', name: '绕城内Y形高速收费到期研究', source: '省领导交办', leader: '吴树新', dept: '局规划处', coop: '高建中心', period: '1-3个月', deadline: '（26.10）', level: '高', reporter: '金鹏飞', status: '未报', statusTone: 'pending' },
    { key: 4, no: '（2026）4号', name: '甬金高速改扩建（含奉化联络线）', source: '部门报送', leader: '吴树新', dept: '局规划处', coop: '高建中心', period: '1-3个月', deadline: '（26.10）', level: '高', reporter: '金鹏飞', status: '已报', statusTone: 'reported' },
    { key: 5, no: '（2026）5号', name: '绕城西段改线工程和枢纽片区综合交通规划编制', source: '部门报送', leader: '吴树新、董健', dept: '高建中心', coop: '局规划处', period: '1-3个月', deadline: '（26.10）', level: '高', reporter: '胡圳威', status: '已报', statusTone: 'reported' },
    { key: 6, no: '（2026）6号', name: '象山港二通道', source: '市领导交办', leader: '董健', dept: '高建中心', coop: '高建中心', period: '3个月以上', deadline: '（26.10）', level: '高', reporter: '金鹏飞', status: '退回', statusTone: 'returned' },
    { key: 7, no: '（2026）7号', name: '新能源无人重卡智能运输示范应用', source: '省领导交办', leader: '楼正正', dept: '局科技处', coop: '局运输处、设施处、宣教处', period: '1-3个月', deadline: '（26.10）', level: '高', reporter: '庄莹', status: '已报', statusTone: 'reported' },
    { key: 8, no: '（2026）8号', name: '交通领域碳达峰攻坚', source: '省工作部署', leader: '楼正正', dept: '局科技处', coop: '各业务处室、局属单位', period: '3个月以上', deadline: '（26.10）', level: '高', reporter: '付洋洋', status: '已报', statusTone: 'reported' },
    { key: 9, no: '（2026）9号', name: '交通领域碳达峰攻坚', source: '省工作部署', leader: '楼正正', dept: '局科技处', coop: '各业务处室、局属单位', period: '3个月以上', deadline: '（26.10）', level: '高', reporter: '付洋洋', status: '已报', statusTone: 'reported' },
    { key: 10, no: '（2026）10号', name: '交通领域碳达峰攻坚', source: '省工作部署', leader: '楼正正', dept: '局科技处', coop: '各业务处室、局属单位', period: '3个月以上', deadline: '（26.10）', level: '高', reporter: '付洋洋', status: '已报', statusTone: 'reported' },
    { key: 11, no: '（2026）11号', name: '交通领域碳达峰攻坚', source: '省工作部署', leader: '楼正正', dept: '局科技处', coop: '各业务处室、局属单位', period: '3个月以上', deadline: '（26.10）', level: '高', reporter: '付洋洋', status: '已报', statusTone: 'reported' },
    { key: 12, no: '（2026）12号', name: '交通领域碳达峰攻坚', source: '省工作部署', leader: '楼正正', dept: '局科技处', coop: '各业务处室、局属单位', period: '3个月以上', deadline: '（26.10）', level: '高', reporter: '付洋洋', status: '已报', statusTone: 'reported' }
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
