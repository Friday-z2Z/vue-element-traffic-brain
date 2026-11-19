import coachIcon from '@/assets/page-three/icon-coach.png'
import carIcon from '@/assets/page-three/icon-coach-car.png'
import siteIcon from '@/assets/page-three/icon-coach-site.png'
import studentIcon from '@/assets/page-three/icon-student.png'

export const schoolTotal = {
    label: '驾培企业总数',
    value: '1231',
    unit: '家'
}

// 一 / 二 / 三级企业数量与占比条
export const schoolLevels = [
    { key: 'level1', label: '一级', value: 411, color: '#117BF4' },
    { key: 'level2', label: '二级', value: 410, color: '#5AA6FF' },
    { key: 'level3', label: '三级', value: 410, color: '#9CCBFF' }
]

export const indicators = [
    { key: 'coach', label: '教练员总数', value: '7957', unit: '人', icon: coachIcon },
    { key: 'car', label: '备案教练车', value: '7957', unit: '辆', icon: carIcon },
    { key: 'site', label: '教练场地数', value: '7957', unit: '块', icon: siteIcon },
    { key: 'student', label: '学员总数', value: '179231', unit: '人', icon: studentIcon }
]
