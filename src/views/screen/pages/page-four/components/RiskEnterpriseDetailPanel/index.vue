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

                <ScreenModule title="企业基础档案" gap="8px">
                    <div class="risk-detail__code"><span>统一代码：</span><strong>{{ row.code }}</strong></div>
                    <div class="risk-detail__basic-table">
                        <div class="risk-detail__basic-label">企业类型</div>
                        <div class="risk-detail__basic-value">{{ row.type }}</div>
                        <div class="risk-detail__basic-label">注册地</div>
                        <div class="risk-detail__basic-value">{{ row.district }}</div>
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
                            <div v-for="item in row.penaltyRecords" :key="item.date + item.desc" class="risk-detail__penalty-item">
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
        <div class="risk-detail__rule">
            判别规则：以港口危货、危运企业经营过程中被红码且未转码的持续天数统计，停留越久等级越高。
        </div>
    </div>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import { riskRows } from '../RiskWarningPanel/data'

const STEPS_BY_NAME = {
    '宁波梅山恒达长途客运有限公司': 0,
    '宁波象山海正大车维修有限公司': 1,
    '宁波拓宝兴业仓储有限公司': 2,
    '宁波海城威危险品物流集团有限公司': 3,
    '宁波交联众驾驶员培训有限公司': 1,
    '宁波甬正大交通建设有限公司': 2,
    '宁波海通达运输有限公司': 3,
    '宁波宁通泰路桥工程股份有限公司': 1,
    '宁波海山联众货运有限公司': 2,
    '宁波鑫兴机动车检测有限公司': 3,
    '宁波三江供应链管理有限公司': 0,
    '宁波海达危险品运输有限公司': 1,
    '宁波中港物流有限公司': 2,
    '宁波恒通货运代理有限公司': 3,
    '宁波甬达交通工程有限公司': 1,
    '宁波海顺物流有限公司': 2,
    '宁波通达危险品运输有限公司': 3,
    '宁波安顺客运有限公司': 2
}

export default {
    name: 'RiskEnterpriseDetailPanel',
    components: { ScreenModule },
    props: {
        row: {
            type: Object,
            default: () => riskRows[0]
        }
    },
    data() {
        return {
            steps: ['预警触发', '核查派单', '执法反馈', '办结归档'],
            suggestions: [
                '到期前 30 天完成证照延续或换发，逾期不得继续从事相应经营活动',
                '同步核查车辆、船舶等运输工具的营运证件有效性',
                '由属地执法单位 10 个工作日内完成现场核查并反馈',
                '证照已过期的暂停相关线路经营并启动换证'
            ]
        }
    },
    computed: {
        currentStep() {
            return STEPS_BY_NAME[this.row.name] ?? 0
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
