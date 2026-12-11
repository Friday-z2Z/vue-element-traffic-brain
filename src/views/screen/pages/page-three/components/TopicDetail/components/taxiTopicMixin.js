import { getTopicObjects } from '@/api/screen/travel-topics'
import { loadRegions } from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/constants'

// 巡游/网约出租车专题公共逻辑：区县字典 + 企业下拉清单 + 筛选条件 → 板块接口查询参数
// 接口文档：03_人享其行客运车船在线三个专题接口文档.md §1/§4~§13
// 区县下拉复用 /v1/shared/regions/tree（loadRegions 叶子节点，按显示名去重）
const pad = num => String(num).padStart(2, '0')
const formatDate = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export default {
    data() {
        return {
            // 企业清单（kind=enterprise），供下拉与 subjectCode 取值
            enterpriseList: [],
            // 区县下拉：首项"全大市"（不传 regionCode），其余为叶子节点
            regionOptions: [{ name: '全大市', code: '' }]
        }
    },
    computed: {
        // 企业下拉：首项"所有企业"（不传 subjectCode），其余为企业清单
        enterpriseOptions() {
            return [
                { label: '所有企业', value: '' },
                ...this.enterpriseList.map(item => ({ label: item.name, value: item.recordCode }))
            ]
        }
    },
    methods: {
        // 加载区县字典（叶子节点作选项，按显示名去重避免重复 key）
        async loadRegionOptions() {
            try {
                const { options } = await loadRegions()
                const seen = new Set()
                const list = []
                options.forEach(item => {
                    if (!item.name || seen.has(item.name)) return
                    seen.add(item.name)
                    list.push({ name: item.name, code: item.code })
                })
                if (list.length) this.regionOptions = [{ name: '全大市', code: '' }, ...list]
            } catch (e) {
                // 请求失败保留"全大市"默认项
            }
        },
        // 加载企业下拉清单（pageSize 上限 100）
        async loadEnterpriseOptions(topic) {
            try {
                const res = await getTopicObjects({ topic, kind: 'enterprise', pageSize: 100 })
                this.enterpriseList = (res && res.data && res.data.list) || []
            } catch (e) {
                // 单接口失败置空，不影响页面渲染
                this.enterpriseList = []
            }
        },
        // 日期类型 → 查询参数：日传 dateFrom 当天/dateTo 次日（开区间）、
        // 周取本周一→下周一、月传 month（YYYY-MM）
        buildDateParams(dateType, timeValue) {
            if (dateType === 'month') {
                return { month: timeValue }
            }
            if (dateType === 'week') {
                const date = timeValue instanceof Date ? timeValue : new Date(timeValue)
                if (!date || isNaN(date.getTime())) return {}
                const monday = new Date(date)
                monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
                monday.setHours(0, 0, 0, 0)
                const nextMonday = new Date(monday)
                nextMonday.setDate(nextMonday.getDate() + 7)
                return { dateFrom: formatDate(monday), dateTo: formatDate(nextMonday) }
            }
            // 日：dateFrom 当天、dateTo 次日
            const date = timeValue instanceof Date ? timeValue : new Date(String(timeValue).replace(/-/g, '/'))
            if (!date || isNaN(date.getTime())) return {}
            const nextDay = new Date(date)
            nextDay.setDate(nextDay.getDate() + 1)
            return { dateFrom: formatDate(date), dateTo: formatDate(nextDay) }
        },
        // 组装板块接口公共参数（日期 + 企业 subjectCode + 区县 regionCode）
        buildQueryParams({ dateType, timeValue, company, city }) {
            const params = this.buildDateParams(dateType, timeValue)
            if (company) params.subjectCode = company
            // city 为区县编码（"" 表示全大市，不传 regionCode）
            if (city) params.regionCode = city
            return params
        },
        // recordDate（YYYY-MM-DD）→ 图表横轴标签（MM.DD）
        formatDayLabel(recordDate) {
            const text = String(recordDate || '')
            const matched = text.match(/^\d{4}-(\d{2})-(\d{2})/)
            return matched ? `${matched[1]}.${matched[2]}` : text
        }
    }
}
