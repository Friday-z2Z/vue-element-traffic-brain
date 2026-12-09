<template>
    <div class="risk-detail">
        <div v-if="!hasRow" class="risk-detail__empty">暂无预警数据</div>
        <el-scrollbar v-else class="risk-detail__scroll" wrap-class="scrollbar-wrapper">
            <div class="risk-detail__content">
                <ScreenModule headless class="risk-detail__hero-module">
                    <div class="risk-detail__hero">
                        <div class="risk-detail__logo" :style="{ background: logoBg }">{{ row.shortName }}</div>
                        <div class="risk-detail__hero-main">
                            <div class="risk-detail__company">{{ row.name }}</div>
                            <div class="risk-detail__tags">
                                <em v-if="row.profile && row.type !== 'red'" :class="codeClass">{{ row.profile.codeColor }}</em>
                                <em :style="{ background: `${typeColor}1a`, color: typeColor }">{{ typeName }}</em>
                                <em :style="levelStyle">{{ levelLabel }}</em>
                                <em v-if="row.profile" class="is-normal">{{ row.profile.status }}</em>
                            </div>
                        </div>
                        <div class="risk-detail__score">
                            <template v-if="row.profile">
                                <strong :style="{ color: riskColor }">{{ row.profile.risk }}</strong>
                                <span>风险分</span>
                            </template>
                            <template v-else>
                                <strong class="is-date">{{ row.validTo }}</strong>
                                <span>证照有效期至</span>
                            </template>
                        </div>
                    </div>
                </ScreenModule>

                <ScreenModule title="企业基础档案" gap="8px">
                    <div class="risk-detail__code"><span>统一代码：</span><strong>{{ row.creditCode }}</strong></div>
                    <div class="risk-detail__archive">
                        <div v-for="item in archiveRows" :key="item.label" class="risk-detail__archive-item">
                            <span>{{ item.label }}</span>
                            <strong :title="item.value">{{ item.value }}</strong>
                        </div>
                    </div>
                    <div v-if="row.profile" class="risk-detail__address">
                        <span>注册地址</span>
                        <strong :title="row.profile.addr">{{ row.profile.addr }}</strong>
                    </div>
                </ScreenModule>

                <ScreenModule headless gap="6px">
                    <div class="risk-detail__warning-title">{{ row.title }}</div>
                    <div class="risk-detail__warning-meta">
                        <span>预警编号 {{ row.id }}</span>
                        <span>触发 {{ row.date || row.time }}</span>
                    </div>

                    <!-- 判据：经营资质（按剩余有效时间分档） -->
                    <div v-if="row.type === 'qual'" class="risk-detail__warning-card">
                        <div class="risk-detail__judge">
                            <strong :style="{ color: judgeColor }">{{ Math.abs(row.days) }}</strong>
                            <span>天{{ judgeDaysText }}</span>
                            <em :style="{ color: judgeColor, borderColor: judgeColor }">{{ judgeTag }}</em>
                        </div>
                        <div v-if="row.days < 0" class="risk-detail__judge-over">
                            <i />
                            <div>
                                <span>已超出有效期 {{ Math.abs(row.days) }} 天</span>
                                <span>有效期至 {{ row.validTo }}</span>
                            </div>
                        </div>
                        <div v-else class="risk-detail__judge-track">
                            <div class="risk-detail__judge-bar">
                                <i :style="{ width: `${judgePercent}%`, background: judgeColor }" />
                            </div>
                            <div class="risk-detail__judge-scale">
                                <span>已到期</span><span>30 天</span><span>60 天</span><span>90 天</span>
                            </div>
                        </div>
                        <div class="risk-detail__warning-lines">
                            <div class="risk-detail__warning-line">
                                <span>资质证书</span><span>{{ row.cert }}</span>
                            </div>
                            <div class="risk-detail__warning-line">
                                <span>证照编号</span><span>{{ row.certNo }}</span>
                            </div>
                            <div class="risk-detail__warning-line">
                                <span>发证机关</span><span>{{ row.org }}</span>
                            </div>
                            <div class="risk-detail__warning-line">
                                <span>有效期至</span><b>{{ row.validTo }}</b>
                                <span>企业类型</span><span>{{ row.bizName }}（{{ row.bizFull }}）</span>
                            </div>
                        </div>
                    </div>

                    <!-- 判据：红码赋码情况 -->
                    <div v-else-if="row.type === 'red'" class="risk-detail__warning-card">
                        <div class="risk-detail__judge">
                            <strong>{{ row.dwell }}</strong>
                            <span>天红码未转码</span>
                            <em>红码</em>
                        </div>
                        <div class="risk-detail__red-grid">
                            <div><span>赋码类型</span><strong>{{ row.codeName }}</strong></div>
                            <div><span>当前码色</span><strong class="is-red">红码（{{ levelLabel }}）</strong></div>
                            <div><span>企业类型</span><strong>{{ row.bizName }}</strong></div>
                            <div><span>持续天数</span><strong>{{ row.dwell }} 天</strong></div>
                        </div>
                        <div class="risk-detail__red-rule">
                            <span>赋码规则</span><span>{{ row.codeRule }}</span>
                        </div>
                    </div>

                    <!-- 判据：本月行政处罚情况 -->
                    <div v-else class="risk-detail__warning-card">
                        <div class="risk-detail__judge">
                            <strong class="is-purple">{{ row.monthCount }}</strong>
                            <span>次（阈值 {{ row.threshold }} 次）</span>
                            <em class="is-purple">超过三次</em>
                        </div>
                        <div class="risk-detail__penalty-list">
                            <div v-for="(item, index) in row.penaltyRecords" :key="index" class="risk-detail__penalty-item">
                                <img src="~@/assets/page-four/penalty-time-icon.png" alt="">
                                <strong>{{ item.date }}</strong>
                                <span>{{ item.desc }}</span>
                                <b>{{ item.amount }} 万元</b>
                            </div>
                        </div>
                    </div>
                </ScreenModule>

                <ScreenModule title="该企业预警记录" gap="8px">
                    <template #extra>
                        <em class="risk-detail__module-extra">共 <strong>{{ records.length }}</strong> 条</em>
                    </template>
                    <div class="risk-detail__record-list">
                        <div
                            v-for="item in records"
                            :key="item.id"
                            :class="['risk-detail__record-item', { 'is-current': item.id === row.id }]"
                        >
                            <i :style="{ background: typeColor }" />
                            <span :title="item.title">{{ item.title }}</span>
                            <em :class="recordClass(item.status)">{{ item.status }}</em>
                            <time>{{ item.time }}</time>
                        </div>
                    </div>
                </ScreenModule>

                <ScreenModule title="处置闭环" gap="8px">
                    <template #extra>
                        <em :class="['risk-detail__done-tag', statusClass]">{{ row.status }}</em>
                    </template>
                    <div class="risk-detail__closed-kv">
                        <div>
                            <span>建议单位</span>
                            <strong>{{ row.unit }}</strong>
                        </div>
                        <div>
                            <span>处置时限</span>
                            <strong>{{ row.deadline }}</strong>
                        </div>
                    </div>
                    <div class="risk-detail__steps">
                        <div class="risk-detail__step-bars">
                            <i
                                v-for="(step, index) in steps"
                                :key="`bar-${step}`"
                                :class="{ 'is-reached': index <= currentStep }"
                            />
                        </div>
                        <div class="risk-detail__step-labels">
                            <span
                                v-for="(step, index) in steps"
                                :key="`label-${step}`"
                                :class="{ 'is-reached': index <= currentStep }"
                            >{{ step }}</span>
                        </div>
                    </div>
                </ScreenModule>

                <ScreenModule title="处置建议" gap="8px">
                    <div class="risk-detail__suggestions">
                        <div v-for="(item, index) in suggestions" :key="item" class="risk-detail__suggestion">
                            <i>{{ index + 1 }}</i>
                            <span>{{ item }}</span>
                        </div>
                    </div>
                </ScreenModule>
            </div>
        </el-scrollbar>
        <div v-if="hasRow" class="risk-detail__rule">{{ rule }}</div>
    </div>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import { riskLevels, riskStatusStep, riskSteps, riskTypeMap } from '../RiskWarningPanel/data'

export default {
    name: 'RiskEnterpriseDetailPanel',
    components: { ScreenModule },
    props: {
        // 预警行（清单数据）
        source: {
            type: Object,
            required: true
        },
        // 接口补充：{ profile, records }（档案 + 同企业预警记录），null 表示未取到
        extra: {
            type: Object,
            default: null
        }
    },
    data() {
        return {
            steps: riskSteps
        }
    },
    computed: {
        // 无选中预警（接口无数据）时整块显示空态
        hasRow() {
            return !!(this.source && (this.source.id || this.source.name))
        },
        // 合并清单行与接口补充的档案/记录，模板仍按 row.* 取值
        row() {
            const base = this.source || {}
            const extra = this.extra || {}
            return {
                ...base,
                profile: extra.profile || base.profile || null,
                records: (extra.records && extra.records.length) ? extra.records : (base.records || [])
            }
        },
        currentType() {
            return riskTypeMap[this.row.type] || riskTypeMap.qual
        },
        typeName() {
            return this.currentType.name
        },
        typeColor() {
            return this.currentType.color
        },
        suggestions() {
            return this.currentType.suggestions
        },
        rule() {
            return this.currentType.rule
        },
        levelLabel() {
            return (riskLevels[this.row.level] || riskLevels.medium).label
        },
        levelStyle() {
            const color = (riskLevels[this.row.level] || riskLevels.medium).color
            return { background: `${color}1f`, color }
        },
        codeClass() {
            return this.row.profile && this.row.profile.codeColor === '红码' ? 'is-urgent' : 'is-warning'
        },
        riskColor() {
            const risk = (this.row.profile && this.row.profile.risk) || 0
            if (risk >= 80) return '#ef5265'
            if (risk >= 60) return '#f5a623'
            return '#1eb57a'
        },
        logoBg() {
            return `linear-gradient(180deg, ${this.typeColor} 0%, ${this.typeColor}b3 100%)`
        },
        archiveRows() {
            if (!this.row.profile) {
                return [
                    { label: '企业类型', value: `${this.row.bizName}（${this.row.bizFull}）` },
                    { label: '注册地', value: this.row.district }
                ]
            }
            const profile = this.row.profile
            return [
                { label: '法定代表', value: profile.legal },
                { label: '注册地', value: this.row.district },
                { label: '企业类型', value: this.row.bizName },
                // 接口无成立年份字段，取不到时显示占位
                { label: '成立年份', value: this.withUnit(profile.year, '年') },
                { label: '注册资本', value: this.withUnit(profile.capital, '万元') },
                { label: '从业人数', value: this.withUnit(profile.staff, '人') }
            ]
        },
        judgeTag() {
            const days = this.row.days
            if (days < 0) return '已过期'
            if (days <= 30) return '30 天内'
            if (days <= 60) return '31–60 天'
            return '61–90 天'
        },
        // 放在 computed 里，避免模板 mustache 中出现 `<` 触发 vue/no-parsing-error
        judgeDaysText() {
            return this.row.days < 0 ? '前已到期' : '后到期'
        },
        judgeColor() {
            const days = this.row.days
            if (days < 0) return '#b3241a'
            if (days <= 30) return '#ef5265'
            if (days <= 60) return '#f5a623'
            return '#d9a212'
        },
        judgePercent() {
            return Math.min(100, Math.max(3, (this.row.days / 90) * 100))
        },
        records() {
            return this.row.records || [
                { id: this.row.id, title: this.row.title, status: this.row.status, time: this.row.time }
            ]
        },
        currentStep() {
            return riskStatusStep[this.row.status] || 0
        },
        statusClass() {
            return this.row.status === '已办结' ? 'is-done' : (this.row.status === '已派单' ? 'is-dispatched' : 'is-pending')
        }
    },
    methods: {
        recordClass(status) {
            return status === '已办结' ? 'is-done' : (status === '已派单' ? 'is-dispatched' : 'is-pending')
        },
        /** 数值 + 单位；取不到值（空串/null/undefined）时显示占位 */
        withUnit(value, unit) {
            if (value === '' || value === null || value === undefined) return '—'
            return `${value} ${unit}`
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
