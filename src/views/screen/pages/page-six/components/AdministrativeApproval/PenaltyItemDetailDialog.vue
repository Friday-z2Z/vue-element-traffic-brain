<template>
    <ScreenDialog :visible.sync="innerVisible" :width="760" style="z-index: 3100">
        <template #title>
            <div class="penalty-item-detail__heading">
                <span>行政处罚案件详情</span>
                <span class="penalty-item-detail__status">{{ detail.status }}</span>
            </div>
        </template>
        <template #subtitle>{{ detail.caseNo }}</template>

        <div class="penalty-item-detail">
            <section class="penalty-item-detail__section">
                <div class="penalty-item-detail__section-title">案件基本信息</div>
                <div class="penalty-item-detail__grid">
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">案件受理号</span>
                        <span class="penalty-item-detail__value">{{ detail.caseNo }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">行政处罚ID</span>
                        <span class="penalty-item-detail__value">{{ detail.penaltyId }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">案件ID</span>
                        <span class="penalty-item-detail__value">{{ detail.caseId }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">业务类别</span>
                        <span class="penalty-item-detail__value">{{ detail.businessType }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">行政相对人</span>
                        <span class="penalty-item-detail__value">{{ detail.applicant }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">统一社会信用代码</span>
                        <span class="penalty-item-detail__value">{{ detail.creditCode }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">执法机构</span>
                        <span class="penalty-item-detail__value">{{ detail.agency }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">执法人员</span>
                        <span class="penalty-item-detail__value">{{ detail.officer }}</span>
                    </div>
                </div>
            </section>

            <section class="penalty-item-detail__section">
                <div class="penalty-item-detail__section-title">案件与处罚信息</div>
                <div class="penalty-item-detail__grid">
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">案件来源</span>
                        <span class="penalty-item-detail__value">{{ detail.source }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">案别</span>
                        <span class="penalty-item-detail__value">{{ detail.caseType }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">违章代码/种类</span>
                        <span class="penalty-item-detail__value">{{ detail.violationCode }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">所属县市</span>
                        <span class="penalty-item-detail__value">{{ detail.district }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">处罚方式</span>
                        <span class="penalty-item-detail__value">{{ detail.penaltyMethod }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">罚款金额</span>
                        <span class="penalty-item-detail__value">{{ detail.fine }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">是否重大案件</span>
                        <span class="penalty-item-detail__value penalty-item-detail__value--danger">{{ detail.majorCase }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">案发地点</span>
                        <span class="penalty-item-detail__value">{{ detail.location }}</span>
                    </div>
                </div>
            </section>

            <section class="penalty-item-detail__section">
                <div class="penalty-item-detail__section-title">时间信息</div>
                <div class="penalty-item-detail__grid">
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">受理时间</span>
                        <span class="penalty-item-detail__value">{{ detail.acceptTime }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">案发时间</span>
                        <span class="penalty-item-detail__value">{{ detail.incidentTime }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">立案日期</span>
                        <span class="penalty-item-detail__value">{{ detail.filingDate }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">处罚日期</span>
                        <span class="penalty-item-detail__value">{{ detail.penaltyDate }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">结案日期</span>
                        <span class="penalty-item-detail__value">{{ detail.closeDate }}</span>
                    </div>
                    <div class="penalty-item-detail__item">
                        <span class="penalty-item-detail__label">缴款日期</span>
                        <span class="penalty-item-detail__value">{{ detail.paymentDate }}</span>
                    </div>
                </div>
            </section>

            <section class="penalty-item-detail__section">
                <div class="penalty-item-detail__section-title">案由 / 违法事实</div>
                <div class="penalty-item-detail__note">
                    <div class="penalty-item-detail__note-text"><strong>案由：</strong>{{ detail.reason }}</div>
                    <div class="penalty-item-detail__note-text"><strong>违法事实：</strong>{{ detail.facts }}</div>
                </div>
            </section>

            <section class="penalty-item-detail__section">
                <div class="penalty-item-detail__section-title">违法条例 / 处罚依据</div>
                <div class="penalty-item-detail__note">
                    <div class="penalty-item-detail__note-text">{{ detail.violatedProvision }}</div>
                    <div class="penalty-item-detail__note-text">{{ detail.penaltyBasis }}</div>
                </div>
            </section>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'

export default {
    name: 'PenaltyItemDetailDialog',
    components: { ScreenDialog },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        row: {
            type: Object,
            default: () => ({})
        }
    },
    // 原详情弹窗示例数据，仅供参考，不参与页面展示。
    // detail() {
    // const row = this.row || {}
    // const applicant = row.applicant || '王某'
    // const reason = row.reason || '未按规定进行车辆维护'
    // const caseDate = row.caseDate || '2025-01-01'
    // return {
    // caseNo: row.caseNo || '甬交受罚〔2025〕50001号',
    // penaltyId: 'CF20260000',
    // caseId: 'AJ20260000',
    // businessType: '公路路政',
    // applicant,
    // creditCode: '91330200MA2200000Y',
    // agency: row.agency || '市本级',
    // officer: '张某',
    // source: '日常巡查',
    // caseType: '一般程序案件',
    // violationCode: 'JT100/超限运输',
    // district: '海曙区',
    // penaltyMethod: '罚款',
    // fine: row.fine ? row.fine.replace('万', '万元') : '0.20 万元',
    // majorCase: '是',
    // location: '宁波市海曙区环城北路',
    // acceptTime: '2025-01-01 09:10',
    // incidentTime: caseDate,
    // filingDate: caseDate,
    // penaltyDate: '2025-01-03',
    // closeDate: '2025-01-05',
    // paymentDate: '2025-01-07',
    // reason,
    // facts: `经查，当事人${applicant}在公路路政领域存在「${reason}」行为，事实清楚、证据确凿。`
    // }
    // }
    computed: {
        innerVisible: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        },
        detail() {
            const row = this.row || {}
            const value = key => row[key] == null || row[key] === '' ? '-' : row[key]
            const dateTime = key => {
                if (!row[key]) return '-'
                const date = new Date(row[key])
                return Number.isNaN(date.getTime()) ? row[key] : date.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })
            }
            return {
                status: ({ open: '未结案', processing: '办理中', closed: '已办结' })[row.status] || '-',
                caseNo: value('acceptanceNo'), penaltyId: value('sourcePenaltyId'), caseId: value('sourceCaseId'), businessType: value('businessCategory'), applicant: value('counterpartyName'), creditCode: value('unifiedCreditCode'), agency: value('enforcementOrganization'), officer: value('enforcementOfficer'), source: value('caseSource'), caseType: value('caseCategory'), violationCode: [row.violationCode, row.violationType].filter(Boolean).join(' / ') || '-', district: value('regionName'), penaltyMethod: value('penaltyMethod'), fine: row.penaltyAmount == null || row.penaltyAmount === '' ? '-' : `${(Number(row.penaltyAmount) / 10000).toLocaleString('zh-CN', { maximumFractionDigits: 2 })} 万元`, majorCase: ({ yes: '是', no: '否' })[row.majorCase] || '-', location: value('incidentLocation'), acceptTime: dateTime('acceptedAt'), incidentTime: dateTime('occurredAt'), filingDate: value('filedOn'), penaltyDate: value('penalizedOn'), closeDate: value('closedOn'), paymentDate: value('paidOn'), reason: value('caseReason'), facts: value('violationFacts'), violatedProvision: value('violatedProvision'), penaltyBasis: value('penaltyBasis')
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.penalty-item-detail {
    &__heading {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    &__status {
        padding: 2px 8px;
        border-radius: 4px;
        background: #e8f8f0;
        color: #18a058;
        font-size: 12px;
        font-weight: 500;
    }

    &__section {
        margin-bottom: 14px;
        padding: 16px;
        border: 1px solid rgba(190, 213, 244, 0.55);
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.86);
        box-shadow: 0 2px 8px rgba(43, 124, 243, 0.06);

        &:last-child {
            margin-bottom: 0;
        }
    }

    &__section-title {
        margin-bottom: 8px;
        color: $screen-blue;
        font-size: 13px;
        font-weight: 700;
    }

    &__grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        column-gap: 28px;
    }

    &__item {
        display: flex;
        align-items: center;
        min-width: 0;
        padding: 7px 0;
        border-bottom: 1px dashed #e3ebf7;
        font-size: 13px;

        &:nth-last-child(-n + 2) {
            padding-bottom: 0;
            border-bottom: 0;
        }
    }

    &__label {
        flex: 0 0 106px;
        color: #8697ad;
    }

    &__value {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: #1f2d3d;
        font-weight: 600;

        &--danger {
            color: #f56c6c;
        }
    }

    &__note {
        padding: 12px;
        border-radius: 6px;
        background: #f3f8ff;
    }

    &__note-text {
        color: #1f2d3d;
        font-size: 13px;
        line-height: 1.7;

        strong {
            color: #1f2d3d;
            font-weight: 700;
        }
    }
}
</style>
