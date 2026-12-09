<template>
    <div class="credit-level-dialog">
        <ScreenDialog
            :visible.sync="innerVisible"
            :width="920"
            title="企业信用等级认定"
            subtitle="2025 年 · 宁波市 · 公路水运建设市场从业单位"
        >
            <!-- 档位筛选 -->
            <div class="credit-level-dialog__filters">
                <div class="credit-level-dialog__chips">
                    <button
                        v-for="item in chips"
                        :key="item.key"
                        type="button"
                        class="credit-level-dialog__chip"
                        :class="{ 'is-active': item.key === active }"
                        @click="active = item.key"
                    >
                        <i :style="{ backgroundColor: item.key === active ? 'rgba(255, 255, 255, 0.9)' : item.color }" />
                        <span>{{ item.label }}</span>
                        <b>{{ missText(item.count) }}</b>
                    </button>
                </div>
                <span class="credit-level-dialog__note">
                    档位家数为全量认定 {{ missText(totalCount) }} 家 · 本节节选 {{ rows.length }} 家
                </span>
            </div>

            <!-- 企业清单 -->
            <div v-loading="loading" class="credit-level-dialog__table">
                <div class="credit-level-dialog__thead">
                    <span v-for="col in columns" :key="col.key" :class="`is-${col.key}`">{{ col.label }}</span>
                </div>
                <div
                    v-for="(row, index) in rows"
                    :key="`${row.id}-${index}`"
                    class="credit-level-dialog__tr"
                >
                    <span class="is-index">{{ row.seq }}</span>
                    <span class="is-name" :title="row.name">{{ missText(row.name) }}</span>
                    <span class="is-type">{{ missText(row.type) }}</span>
                    <span class="is-region" :title="row.region">{{ missText(row.region) }}</span>
                    <span class="is-score">{{ missText(row.score) }}</span>
                    <span class="is-level">
                        <i class="credit-level-dialog__grade" :class="`is-${row.grade.toLowerCase()}`">{{ missText(row.grade) }}</i>
                    </span>
                    <span class="is-date">{{ missText(row.date) }}</span>
                </div>
                <Empty v-if="!rows.length" auto style="height: 200px;" />
            </div>

            <template #footer>
                <span>共 {{ rows.length }} 条</span>
                <span class="credit-level-dialog__source">
                    数据来源：浙江省交通运输信用管理与服务系统 · 企业信用等级认定（2025 年）
                </span>
            </template>
        </ScreenDialog>
    </div>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import Empty from '@/components/Empty'
import { getCreditAssessments } from '@/api/screen/project-online-credit-miss'
import {
    buildCreditCommonParams,
    unwrapCreditPage,
    buildGradeCounts,
    sumGradeCounts,
    buildAssessmentRows,
    GRADE_KEYS,
    GRADE_CODES,
    SUBJECT_TYPES
} from '../credit-miss'
import { missText, missPageParams } from '@/views/screen/pages/page-one/components/ProjectOnline/miss-utils'

const GRADE_COLORS = {
    aa: '#2f6fe0',
    a: '#3d7df6',
    b: '#9cc2f5',
    c: '#f5a623',
    d: '#ef5b77'
}

export default {
    name: 'CreditLevelDialog',
    components: { ScreenDialog, Empty },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        // 打开时选中的档位：all / aa / a / b / c / d
        grade: {
            type: String,
            default: 'all'
        }
    },
    data() {
        return {
            // 弹窗类 loading：初始 false，打开拉取数据时置 true
            loading: false,
            active: this.grade,
            columns: [
                { key: 'index', label: '序号' },
                { key: 'name', label: '企业名称' },
                { key: 'type', label: '类别' },
                { key: 'region', label: '企业所属区域' },
                { key: 'score', label: '企业得分' },
                { key: 'level', label: '等级' },
                { key: 'date', label: '更新时间' }
            ],
            // 企业信用等级认定列表（接口驱动）：初始 / 无数据 / 失败时为空数组，表格区展示空状态
            assessmentRows: [],
            // 全量认定总数（接口 total；null 时按五档数量合计展示，均无数据时显示 '-'）
            assessmentTotal: null,
            // 五档数量（接口聚合）：null 表示未获取 / 无数据，档位计数显示 '-'
            gradeCounts: null,
            // 认定列表是否已成功拉取（失败置空数据，下次打开重试）
            assessmentsLoaded: false
        }
    },
    computed: {
        innerVisible: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        },
        totalCount() {
            if (this.assessmentTotal !== null) return this.assessmentTotal
            if (!this.gradeCounts) return null
            return sumGradeCounts(this.gradeCounts)
        },
        chips() {
            return [
                { key: 'all', label: '全部', count: this.totalCount, color: '#2f7df6' }
            ].concat(GRADE_KEYS.map(key => ({
                key,
                label: GRADE_CODES[key],
                count: this.gradeCounts ? this.gradeCounts[key] : null,
                color: GRADE_COLORS[key] || '#3d7df6'
            })))
        },
        rows() {
            const list = this.active === 'all'
                ? this.assessmentRows
                : this.assessmentRows.filter(row => String(row.grade || '').toLowerCase() === this.active)
            return list.map((row, index) => ({
                ...row,
                seq: String(index + 1).padStart(2, '0')
            }))
        }
    },
    watch: {
        visible(val) {
            if (val) {
                this.active = this.grade
                this.fetchAssessments()
            }
        },
        grade(val) {
            this.active = val
        }
    },
    methods: {
        missText,
        // 企业信用等级认定列表：首次打开时拉取全量（成功后不再重复请求；失败置空数据展示空状态，下次打开重试）
        fetchAssessments() {
            if (this.assessmentsLoaded) return
            this.loading = true
            const params = {
                ...buildCreditCommonParams(),
                ...missPageParams(),
                subjectType: SUBJECT_TYPES.enterprise,
                sortBy: 'determinedAt',
                sortDirection: 'desc'
            }
            getCreditAssessments(params).then(res => {
                const page = unwrapCreditPage(res)
                // 无数据（NO_DATA）：档位计数显示 '-'、表格区展示空状态
                this.gradeCounts = page.hasData ? buildGradeCounts(page.list) : null
                this.assessmentTotal = page.hasData ? page.total : null
                this.assessmentRows = page.hasData ? buildAssessmentRows(page.list) : []
                this.assessmentsLoaded = true
            }).catch(err => {
                // 请求失败：置空数据（档位计数 '-'、表格区空状态；大屏场景不弹 Message），下次打开重试
                console.warn('[信用监管] 企业信用等级认定接口请求失败', err)
                this.assessmentRows = []
                this.gradeCounts = null
                this.assessmentTotal = null
            }).finally(() => {
                this.loading = false
            })
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
