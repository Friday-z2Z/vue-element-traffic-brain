<template>
    <div class="risk-detail">
        <el-scrollbar class="risk-detail__scroll" wrap-class="scrollbar-wrapper">
            <div class="risk-detail__content">
                <ScreenModule headless class="risk-detail__hero-module">
                    <div class="risk-detail__hero">
                        <div class="risk-detail__logo">{{ row.logo }}</div>
                        <div class="risk-detail__hero-main">
                            <div class="risk-detail__company">{{ row.name }}</div>
                            <div class="risk-detail__tags">
                                <em :class="row.tag === '紧急' ? 'is-urgent' : 'is-warning'">{{ row.tag }}</em>
                                <em class="is-warning">{{ row.warningType }}</em>
                                <em class="is-normal">{{ row.status }}</em>
                            </div>
                        </div>
                        <div class="risk-detail__score">
                            <strong>{{ row.score }}</strong>
                            <span>风险分</span>
                        </div>
                    </div>
                </ScreenModule>

                <ScreenModule v-if="row.showArchive" title="企业基础档案" gap="8px">
                    <div class="risk-detail__code"><span>统一代码：</span><strong>{{ row.code }}</strong></div>
                    <div class="risk-detail__basic-table">
                        <div class="risk-detail__basic-label">法定代表人</div>
                        <div class="risk-detail__basic-value">{{ row.legalPerson }}</div>
                        <div class="risk-detail__basic-label">注册地</div>
                        <div class="risk-detail__basic-value">{{ row.district }}</div>
                        <div class="risk-detail__basic-label">企业类型</div>
                        <div class="risk-detail__basic-value">{{ row.type }}</div>
                        <div class="risk-detail__basic-label">成立年份</div>
                        <div class="risk-detail__basic-value">{{ row.foundYear }}</div>
                        <div class="risk-detail__basic-label">注册资本</div>
                        <div class="risk-detail__basic-value">{{ row.capitalText }}</div>
                        <div class="risk-detail__basic-label">从业人数</div>
                        <div class="risk-detail__basic-value">{{ row.staffText }}</div>
                        <div class="risk-detail__basic-label">注册地址</div>
                        <div class="risk-detail__basic-value risk-detail__basic-value--wide">{{ row.registeredAddr }}</div>
                    </div>
                </ScreenModule>

                <ScreenModule headless gap="6px">
                    <div class="risk-detail__warning-title">
                        {{ row.warningType === '处罚次数' ? `本月累计受到行政处罚 ${row.penaltyMonthCount} 次` : (row.warningType === '红码预警' ? `经营过程中被赋红码，已持续 ${row.expiredDays} 天` : row.desc) }}
                    </div>
                    <div class="risk-detail__warning-meta">
                        <span>预警编号 {{ row.warningId }}</span>
                        <span>触发 {{ row.triggerTime }}</span>
                    </div>
                    <div v-if="row.warningType === '处罚次数'" class="risk-detail__warning-card">
                        <div class="risk-detail__warning-head">
                            <strong>{{ row.penaltyCount }}</strong><span>次（阈值 {{ row.penaltyThreshold }} 次）</span>
                            <em>超过三次</em>
                        </div>
                        <div class="risk-detail__penalty-list">
                            <div v-for="item in row.penaltyRecords" :key="item.id" class="risk-detail__penalty-item">
                                <img src="~@/assets/page-four/penalty-time-icon.png" alt="">
                                <strong>{{ item.date }}</strong>
                                <span>{{ item.desc }}</span>
                                <b>{{ item.amount }} 万元</b>
                            </div>
                        </div>
                    </div>
                    <div v-else-if="row.warningType === '红码预警'" class="risk-detail__warning-card">
                        <div class="risk-detail__warning-head">
                            <strong>{{ row.expiredDays }}</strong><span>天红码未转码</span><em>红码</em>
                        </div>
                        <div class="risk-detail__red-grid">
                            <div><span>赋码类型</span><strong>{{ row.codeType }}</strong></div>
                            <div><span>企业类型</span><strong>{{ row.redType }}</strong></div>
                            <div><span>当前码色</span><strong class="is-red">{{ row.currentColor }}</strong></div>
                            <div><span>持续天数</span><strong>{{ row.expiredDays }} 天</strong></div>
                        </div>
                        <div class="risk-detail__red-rule">
                            <span>赋码规则</span><span>{{ row.rule }}</span>
                        </div>
                    </div>
                    <div v-else class="risk-detail__warning-card">
                        <div class="risk-detail__warning-head">
                            <strong>{{ row.expiredDays }}</strong><span>天前已到期</span><em>已过期</em>
                        </div>
                        <div class="risk-detail__warning-line">
                            <span>资质证书</span><span>{{ row.certificate }}</span>
                        </div>
                        <div class="risk-detail__warning-line">
                            <span>发证机关</span><span>{{ row.authority }}</span>
                        </div>
                        <div class="risk-detail__warning-line">
                            <span>证照编号</span><span>{{ row.certificateNo }}</span>
                            <span>有效期至</span><b>{{ row.expireDate }}</b>
                        </div>
                        <div class="risk-detail__warning-line">
                            <span>企业类型</span><span>{{ row.businessType }}</span>
                        </div>
                    </div>
                </ScreenModule>

                <ScreenModule title="该企业预警记录" gap="8px">
                    <template #extra>
                        <em class="risk-detail__module-extra">共 <strong>1</strong> 条</em>
                    </template>
                    <div class="risk-detail__record">
                        <button type="button" class="risk-detail__done">已结办</button>
                        <span>{{ row.desc }}</span>
                        <time>{{ row.time }}</time>
                    </div>
                </ScreenModule>

                <ScreenModule title="处置闭环" gap="8px">
                    <template #extra>
                        <em class="risk-detail__done-tag">已结办</em>
                    </template>
                    <div class="risk-detail__closed-kv">
                        <div>
                            <span>建议单位</span>
                            <strong>{{ row.authority }}</strong>
                        </div>
                        <div>
                            <span>处置时限</span>
                            <strong>立即整改</strong>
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

            </div>
        </el-scrollbar>
    </div>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import { riskLevels, riskTypeMap } from '../RiskWarningPanel/data'

// 处置状态 → 流程步骤（0 预警触发 / 1 核查派单 / 3 办结归档）
const STEP_BY_STATUS = {
    '待核查': 0,
    '已派单': 1,
    '已办结': 3
}

export default {
    name: 'RiskEnterpriseDetailPanel',
    components: { ScreenModule },
    props: {
        // 接口数据：选中的预警行（riskRows 输出）
        source: {
            type: Object,
            default: null
        },
        // 接口补充：档案 + 同企业预警记录（按 enterpriseId 异步补拉）
        extra: {
            type: Object,
            default: null
        }
    },
    data() {
        return {
            steps: ['预警触发', '核查派单', '执法反馈', '办结归档']
        }
    },
    computed: {
        // 接口行 + 补充档案 → 模板所需字段（接口没有的字段留空，不编数）
        row() {
            const src = this.source || {}
            const ex = this.extra || {}
            const profile = ex.profile || {}
            const typeMeta = riskTypeMap[src.type] || {}
            const levelMeta = riskLevels[src.level] || {}
            return {
                ...src,
                ...ex,
                name: src.name || '',
                logo: (src.bizName || src.name || '').slice(0, 2),
                tag: levelMeta.label || '',
                warningType: typeMeta.label || '',
                // 原型口径：企业基础档案块只在 红码 / 处罚次数 两个类型展示，经营资质不展示
                showArchive: src.type === 'red' || src.type === 'punish',
                status: src.status || '',
                // 风险分：warnings 不带分，档案接口有 riskScore（toRiskProfile.risk）
                score: profile.risk || src.score || '',
                // 统一代码优先取档案接口（unifiedCreditCode），预警行本身不带
                code: profile.creditCode || src.creditCode || '',
                // 企业基础档案（原型 2026-12-11）：法定代表人/成立年份/注册资本/从业人数/注册地址
                // 均来自档案接口 toRiskProfile，接口没有的显示「—」不编数
                legalPerson: profile.legal || '—',
                foundYear: profile.year ? `${profile.year} 年` : '—',
                capitalText: profile.capital ? `${profile.capital} 万元` : '—',
                staffText: profile.staff !== '' && profile.staff !== undefined ? `${profile.staff} 人` : '—',
                registeredAddr: profile.registeredAddr || '—',
                type: src.bizName || '',
                district: src.district || '',
                desc: src.title || '',
                warningId: src.id || '',
                triggerTime: src.time || '',
                expiredDays: src.dwell || src.expiredDays || '',
                certificate: src.cert || ex.cert || '',
                // 证照编号：接口 warnings.certificateNo → toRiskRow.certNo
                certificateNo: src.certNo || ex.certNo || '',
                authority: src.unit || ex.unit || '',
                expireDate: src.validTo || ex.validTo || '',
                // 红码卡：当前码色用中文码名（红码/黄码），企业类型沿用业务类型
                currentColor: src.codeName || '',
                // 赋码类型：warnings 不带码体系，取档案接口 profiles.codeType（toRiskProfile 已转中文）
                codeType: profile.codeType || '',
                redType: src.bizName || '',
                penaltyCount: src.monthCount || '',
                penaltyMonthCount: src.monthCount || '',
                // 处罚阈值：接口 threshold → toRiskRow.threshold
                penaltyThreshold: src.threshold || src.penaltyThreshold || '',
                // 处罚明细：独立 penalties 接口按 warningId 取（loadRiskDetailExtra.penalties）
                penaltyRecords: ex.penalties || src.records || [],
                time: src.time || ''
            }
        },
        currentStep() {
            const byStatus = STEP_BY_STATUS[this.source && this.source.status]
            if (byStatus !== undefined) return byStatus
            return 0
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
