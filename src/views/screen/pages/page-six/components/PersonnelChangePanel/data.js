export const personnelStats = [
    { key: 'total', label: '人员变动总数', value: '128', tone: 'default' },
    { key: 'ongoing', label: '在途', value: '4', tone: 'danger' },
    { key: 'archived', label: '自动归档', value: '124', tone: 'default' }
]

export const changeTypes = [
    { name: '入职（录用）', value: 62, text: '62', percent: '48.4%', color: '#2F80FF' },
    { name: '挂职', value: 28, text: '28', percent: '21.9%', color: '#22C7A5' },
    { name: '调岗', value: 38, text: '38', percent: '29.7%', color: '#F5A623' }
]

export const completionRate = {
    value: '96.9%',
    label: '办结率',
    chartData: [
        { name: '已办结', value: 96.9, color: '#5B8FF9' },
        { name: '未办结', value: 3.1, color: '#E8F1FE' }
    ]
}

export const changeTotal = {
    value: '4,054',
    label: '变动总数'
}

export const progressRows = [
    { key: 1, name: '张伟', type: '入职', typeTone: 'blue', time: '2026-08-12', status: '办理中', statusTone: 'doing' },
    { key: 2, name: '李娜', type: '调岗', typeTone: 'orange', time: '2026-08-10', status: '办理中', statusTone: 'doing' },
    { key: 3, name: '王强', type: '挂职', typeTone: 'purple', time: '2026-08-08', status: '办理中', statusTone: 'doing' },
    { key: 4, name: '刘敏', type: '入职', typeTone: 'blue', time: '2026-08-05', status: '办理中', statusTone: 'doing' },
    { key: 5, name: '陈静', type: '调岗', typeTone: 'orange', time: '2026-08-02', status: '已办结', statusTone: 'done' },
    { key: 6, name: '赵磊', type: '入职', typeTone: 'blue', time: '2026-07-28', status: '已办结', statusTone: 'done' },
    { key: 7, name: '孙丽', type: '挂职', typeTone: 'purple', time: '2026-07-25', status: '已办结', statusTone: 'done' },
    { key: 8, name: '周涛', type: '调岗', typeTone: 'orange', time: '2026-07-22', status: '已办结', statusTone: 'done' },
    { key: 9, name: '吴敏', type: '入职', typeTone: 'blue', time: '2026-07-18', status: '已办结', statusTone: 'done' },
    { key: 10, name: '郑凯', type: '入职', typeTone: 'blue', time: '2026-07-15', status: '已办结', statusTone: 'done' },
    { key: 11, name: '王芳', type: '入职', typeTone: 'blue', time: '2026-07-12', status: '已办结', statusTone: 'done' },
    { key: 12, name: '李强', type: '挂职', typeTone: 'purple', time: '2026-07-08', status: '已办结', statusTone: 'done' }
]
