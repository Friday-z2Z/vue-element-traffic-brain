<template>
    <div class="quality-supervise__body">
        <!-- 预警汇总 -->
        <div class="quality-supervise__report">
            <div v-for="item in warningSummary" :key="item.key" class="quality-supervise__report-item">
                <span class="quality-supervise__report-label">{{ item.label }}</span>
                <span class="quality-supervise__report-value">{{ item.value }}<em>单</em></span>
            </div>
        </div>

        <!-- 预警类型分布 -->
        <div class="quality-supervise__card-block">
            <div class="quality-supervise__card-head">
                <span class="quality-supervise__card-title">
                    <i class="quality-supervise__diamond is-sm" />预警类型分布
                </span>
                <span class="quality-supervise__card-note">近三个月</span>
            </div>
            <div class="quality-supervise__warn-types">
                <div v-for="item in warningTypes" :key="item.key" class="quality-supervise__warn-type">
                    <div class="quality-supervise__warn-ring" :style="ringStyle(item)">
                        <span class="quality-supervise__warn-ring-inner">{{ item.value }}<em>条</em></span>
                    </div>
                    <span class="quality-supervise__warn-type-label">{{ item.label }}</span>
                </div>
            </div>
        </div>

        <!-- 预警列表 -->
        <div class="quality-supervise__list">
            <div v-for="item in warningList" :key="item.id" class="quality-supervise__warn-card">
                <div class="quality-supervise__warn-head">
                    <span class="quality-supervise__warn-name">
                        <i class="quality-supervise__warn-dot" />{{ item.name }}<template v-if="item.role">（{{ item.role }}）</template>
                    </span>
                    <span v-if="item.type" class="quality-supervise__warn-tag">{{ item.type }}</span>
                </div>
                <div v-if="item.project" class="quality-supervise__warn-project" :title="item.project">{{ item.project }}</div>
                <div class="quality-supervise__warn-meta">
                    <span
                        v-if="item.unit || item.month"
                        class="quality-supervise__warn-meta-main"
                        :title="`主管单位: ${item.unit} · ${item.month}`"
                    >
                        <template v-if="item.unit">主管单位: {{ item.unit }}</template>
                        <template v-if="item.unit && item.month"> · </template>
                        <template v-if="item.month">{{ item.month }}</template>
                    </span>
                    <span v-if="item.date" class="quality-supervise__warn-meta-date">预警时间: {{ item.date }}</span>
                </div>
            </div>
            <div v-if="!warningList.length" class="quality-supervise__empty">暂无预警记录</div>
        </div>
    </div>
</template>

<script>
import { warningSummary, warningTypes } from '../quality-supervise'
import { getWarningsSummary, getWarningsList } from '@/api/link/quality'

// 预警类型映射：license / speeding / fatigue / video / hotWork / tempPower / device / weather / checkin / virtualLocation
const TYPE_TEXT = {
    license: '资质预警',
    speeding: '超速预警',
    fatigue: '疲劳驾驶预警',
    video: '视频预警',
    hotWork: '动火作业预警',
    tempPower: '临时用电预警',
    device: '设备预警',
    weather: '恶劣天气预警',
    checkin: '打卡预警',
    virtualLocation: '虚拟定位预警'
}

export default {
    name: 'WarningTab',
    data() {
        return {
            warningSummary: warningSummary.map(item => ({ ...item })),
            warningTypes: warningTypes.map(item => ({ ...item })),
            // 预警列表，来自 /v1/link/quality/warnings
            warningList: []
        }
    },
    mounted() {
        this.fetchSummary()
        this.fetchList()
    },
    methods: {
        // 环形图配色：conic-gradient 按占比与类型配色注入
        ringStyle(item) {
            const percent = Math.max(0, Math.min(100, Number(item.percent) || 0))
            const deg = percent * 3.6
            return {
                background: `conic-gradient(${item.color} 0deg, ${item.color} ${deg}deg, #e9f2fd ${deg}deg 360deg)`
            }
        },
        fetchSummary() {
            return getWarningsSummary()
                .then(res => this.applySummary(res?.data || {}))
                .catch(() => {})
        },
        applySummary(data) {
            const overview = data?.overview || {}
            const total = Number(overview.total) || 0
            // 预警类型分布取总览 distribution.type，分组记录含与 overview 同名的 total 指标
            const typeDist = data?.distribution?.type || []
            const totalByType = {}
            const shareByType = {}
            typeDist.forEach(item => {
                if (!item?.dimension) return
                totalByType[item.dimension] = Number(item.total) || 0
                shareByType[item.dimension] = Number(item.share) || 0
            })
            const checkin = totalByType.checkin || 0
            const virtual = totalByType.virtualLocation || 0
            const checkinShare = shareByType.checkin || 0
            const virtualShare = shareByType.virtualLocation || 0
            const others = Math.max(total - checkin - virtual, 0)
            const othersShare = Math.max(100 - checkinShare - virtualShare, 0)
            this.warningSummary = [
                { key: 'total', label: '预警总数', value: total },
                { key: 'checkin', label: '打卡预警', value: checkin },
                { key: 'virtual', label: '虚拟定位预警', value: virtual },
                { key: 'pending', label: '待处理', value: Number(overview.pendingCount) || 0 }
            ]
            this.warningTypes = [
                { key: 'checkin', label: '打卡预警', value: checkin, percent: checkinShare, color: '#2f7df6' },
                { key: 'others', label: '其他预警', value: others, percent: othersShare, color: '#22c06b' },
                { key: 'virtualLocation', label: '虚拟定位预警', value: virtual, percent: virtualShare, color: '#8b6ff5' }
            ]
        },
        fetchList() {
            const params = {
                page: 1,
                pageSize: 100
            }
            return getWarningsList(params)
                .then(res => {
                    const data = res?.data || {}
                    this.warningList = (data.list || []).map(item => this.mapWarning(item))
                })
                .catch(() => {
                    this.warningList = []
                })
        },
        mapWarning(item) {
            return {
                id: item?.id,
                // 预警人员姓名契约未明确返回，优先读扩展字段，否则退回记录名称
                name: item?.personName || item?.practitionerName || item?.name || '',
                // 职务契约未返回，按扩展字段读取，缺失则不显示括号
                role: item?.role || item?.jobTitle || '',
                type: TYPE_TEXT[item?.type] || item?.sourceWarningType || '',
                // 项目名称契约未返回，优先读扩展字段，否则退回说明
                project: item?.projectName || item?.sectionName || item?.description || '',
                // 主管单位契约未返回，按扩展字段读取
                unit: item?.handlingUnit || item?.ownerUnit || '',
                month: this.formatMonth(item?.triggeredAt, item?.recordDate),
                date: this.formatDate(item?.triggeredAt, item?.recordDate)
            }
        },
        // 时间戳（秒或毫秒）转 YYYY-MM-DD，非时间戳则取前 10 位日期
        formatDate(value, fallback) {
            if (value === null || value === undefined || value === '') return fallback || ''
            const ts = Number(value)
            if (!Number.isNaN(ts) && ts > 0 && String(value).trim() !== '') {
                const ms = ts < 1e12 ? ts * 1000 : ts
                const d = new Date(ms)
                if (!Number.isNaN(d.getTime())) {
                    const month = String(d.getMonth() + 1).padStart(2, '0')
                    const day = String(d.getDate()).padStart(2, '0')
                    return `${d.getFullYear()}-${month}-${day}`
                }
            }
            return String(value).slice(0, 10)
        },
        // 触发时间转「YYYY-MM月」展示
        formatMonth(value, fallback) {
            const date = this.formatDate(value, fallback)
            return date ? `${date.slice(0, 7)}月` : ''
        }
    }
}
</script>
