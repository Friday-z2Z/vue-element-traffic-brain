<template>
    <div class="quality-supervise__body">
        <!-- 试验检测直报 -->
        <div class="quality-supervise__section">
            <div class="quality-supervise__section-title">
                <i class="quality-supervise__diamond" />
                <span>试验检测直报</span>
            </div>
            <span class="quality-supervise__section-note">截止2026年11月</span>
        </div>

        <div class="quality-supervise__report">
            <div v-for="item in testSummary" :key="item.key" class="quality-supervise__report-item">
                <span class="quality-supervise__report-label">{{ item.label }}</span>
                <span class="quality-supervise__report-value">{{ item.value }}<em>条</em></span>
            </div>
        </div>

        <!-- 检测类别分布 -->
        <div class="quality-supervise__card-block">
            <div class="quality-supervise__card-head">
                <span class="quality-supervise__card-title">
                    <i class="quality-supervise__diamond is-sm" />检测类别分布
                </span>
                <span class="quality-supervise__card-note is-chip">按直报记录</span>
            </div>
            <div class="quality-supervise__dist">
                <div v-for="item in testCategories" :key="item.key" class="quality-supervise__dist-item">
                    <span class="quality-supervise__dist-value">{{ item.value }}</span>
                    <span class="quality-supervise__dist-label">{{ item.label }}</span>
                    <img class="quality-supervise__dist-bg" :src="testBg" alt="">
                    <span class="quality-supervise__dist-tag">{{ item.tag }}</span>
                </div>
            </div>
        </div>

        <!-- 不合格数据清单 -->
        <div class="quality-supervise__section">
            <div class="quality-supervise__section-title">
                <i class="quality-supervise__diamond" />
                <span>不合格数据清单</span>
            </div>
            <span class="quality-supervise__section-note">整改处理状态</span>
        </div>

        <div class="quality-supervise__list">
            <div v-for="item in testRecords" :key="item.id" class="quality-supervise__record">
                <div class="quality-supervise__record-head">
                    <span class="quality-supervise__record-title" :title="item.project">{{ item.project }}</span>
                    <span
                        class="quality-supervise__record-status"
                        :class="item.status === '已闭合' ? 'is-done' : 'is-pending'"
                    >{{ item.status }}</span>
                </div>
                <div v-if="item.method || item.parts.length" class="quality-supervise__record-meta">
                    <b v-if="item.method">{{ item.method }}</b>
                    <template v-if="item.method && item.parts.length"> · </template>
                    <template v-if="item.parts.length">{{ item.parts.join(' · ') }}</template>
                </div>
                <div v-if="item.date || item.report" class="quality-supervise__record-foot">
                    <template v-if="item.date">检测日期：{{ item.date }}</template>
                    <template v-if="item.date && item.report"> · </template>
                    <template v-if="item.report">{{ item.report }}</template>
                </div>
            </div>
            <div v-if="!testRecords.length" class="quality-supervise__empty">暂无不合格数据</div>
        </div>
    </div>
</template>

<script>
import testBg from '@/assets/page-one/bg-quality-category.png'
import { testSummary, testCategories } from '../quality-supervise'
import { getTestsSummary, getTestsList } from '@/api/link/quality'

// 记录状态映射：passed / rectifying / closed
const STATUS_TEXT = {
    passed: '合格',
    rectifying: '整改中',
    closed: '已闭合'
}

// 角色映射：contractor / supervisor / owner
const ROLE_TEXT = {
    contractor: '自检',
    supervisor: '抽检',
    owner: '检测'
}

export default {
    name: 'TestTab',
    data() {
        return {
            testBg,
            testSummary: testSummary.map(item => ({ ...item })),
            testCategories: testCategories.map(item => ({ ...item })),
            // 不合格数据清单，来自 /v1/link/quality/tests
            testRecords: []
        }
    },
    mounted() {
        this.fetchSummary()
        this.fetchRecords()
    },
    methods: {
        fetchSummary() {
            return getTestsSummary()
                .then(res => this.applySummary(res?.data || {}))
                .catch(() => {})
        },
        applySummary(data) {
            const overview = data?.overview || {}
            const total = Number(overview.total) || 0
            const passedCount = Number(overview.passedCount) || 0
            // 不合格数据按 total - passedCount 推算
            const unqualified = Math.max(total - passedCount, 0)
            this.testSummary = [
                { key: 'total', label: '直报记录', value: total },
                { key: 'unqualified', label: '不合格数据', value: unqualified },
                { key: 'closed', label: '已闭合', value: Number(overview.closedCount) || 0 },
                { key: 'rectifying', label: '整改中', value: Number(overview.rectifyingCount) || 0 }
            ]
            // 检测类别分布取总览 distribution.role，分组记录含与 overview 同名的 total 指标
            const roleDist = data?.distribution?.role || []
            const totalByRole = {}
            roleDist.forEach(item => {
                if (item?.dimension) totalByRole[item.dimension] = Number(item.total) || 0
            })
            this.testCategories = this.testCategories.map(item => ({
                ...item,
                value: totalByRole[item.key] || 0
            }))
        },
        fetchRecords() {
            const params = {
                page: 1,
                pageSize: 100
            }
            return getTestsList(params)
                .then(res => {
                    const data = res?.data || {}
                    // 不合格数据清单只展示整改中 / 已闭合的记录
                    this.testRecords = (data.list || [])
                        .filter(item => item?.status === 'rectifying' || item?.status === 'closed')
                        .map(item => this.mapRecord(item))
                })
                .catch(() => {
                    this.testRecords = []
                })
        },
        mapRecord(item) {
            const parts = [item?.testItem, item?.laboratoryName].filter(Boolean)
            return {
                id: item?.id,
                // 项目名称接口契约未返回，优先读扩展字段，否则退回记录名称
                project: item?.projectName || item?.sectionName || item?.name || '',
                status: STATUS_TEXT[item?.status] || '',
                method: item?.testCategory || ROLE_TEXT[item?.role] || '',
                parts,
                date: this.formatDate(item?.testedAt, item?.recordDate),
                report: item?.reportNo || ''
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
        }
    }
}
</script>
