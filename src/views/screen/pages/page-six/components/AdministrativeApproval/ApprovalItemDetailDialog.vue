<template>
    <ScreenDialog :visible.sync="innerVisible" :width="760" style="z-index: 3100">
        <template #title>
            <div class="approval-item-detail__heading">
                <span>行政许可办件详情</span>
                <span class="approval-item-detail__status">{{ detail.status }}</span>
            </div>
        </template>
        <template #subtitle>{{ detail.documentNo }}</template>

        <div class="approval-item-detail">
            <section class="approval-item-detail__section">
                <div class="approval-item-detail__section-title">申请主体信息</div>
                <div class="approval-item-detail__grid">
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">行政相对人名称</span>
                        <span class="approval-item-detail__value">{{ detail.applicant }}</span>
                    </div>
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">统一社会信用代码</span>
                        <span class="approval-item-detail__value">{{ detail.creditCode }}</span>
                    </div>
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">法定代表人</span>
                        <span class="approval-item-detail__value">{{ detail.legalPerson }}</span>
                    </div>
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">证件号码</span>
                        <span class="approval-item-detail__value">{{ detail.idNumber }}</span>
                    </div>
                </div>
            </section>

            <section class="approval-item-detail__section">
                <div class="approval-item-detail__section-title">许可决定信息</div>
                <div class="approval-item-detail__grid">
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">许可类别</span>
                        <span class="approval-item-detail__value">{{ detail.category }}</span>
                    </div>
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">审批类型</span>
                        <span class="approval-item-detail__value">{{ detail.approvalType }}</span>
                    </div>
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">许可决定文书名称</span>
                        <span class="approval-item-detail__value">{{ detail.documentName }}</span>
                    </div>
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">许可决定文书号</span>
                        <span class="approval-item-detail__value">{{ detail.documentNo }}</span>
                    </div>
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">许可证书名称</span>
                        <span class="approval-item-detail__value">{{ detail.certificateName }}</span>
                    </div>
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">许可编号</span>
                        <span class="approval-item-detail__value">{{ detail.permitNo }}</span>
                    </div>
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">许可决定日期</span>
                        <span class="approval-item-detail__value">{{ detail.decisionDate }}</span>
                    </div>
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">当前状态</span>
                        <span class="approval-item-detail__value approval-item-detail__value--success">{{ detail.status }}</span>
                    </div>
                </div>
            </section>

            <section class="approval-item-detail__section">
                <div class="approval-item-detail__section-title">有效期与信息来源</div>
                <div class="approval-item-detail__grid">
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">有效期始</span>
                        <span class="approval-item-detail__value">{{ detail.validStart }}</span>
                    </div>
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">有效截止</span>
                        <span class="approval-item-detail__value">{{ detail.validUntil }}</span>
                    </div>
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">许可机关</span>
                        <span class="approval-item-detail__value">{{ detail.authority }}</span>
                    </div>
                    <div class="approval-item-detail__item">
                        <span class="approval-item-detail__label">数据来源单位</span>
                        <span class="approval-item-detail__value">{{ detail.dataSource }}</span>
                    </div>
                </div>
            </section>

            <section class="approval-item-detail__section">
                <div class="approval-item-detail__section-title">办理流程</div>
                <div class="approval-item-detail__process">
                    <template v-for="(step, index) in steps">
                        <div :key="step.label" class="approval-item-detail__step">
                            <span class="approval-item-detail__step-icon"><i class="el-icon-check" /></span>
                            <span class="approval-item-detail__step-name">{{ step.label }}</span>
                            <span class="approval-item-detail__step-date">{{ step.date }}</span>
                        </div>
                        <span
                            v-if="index < steps.length - 1"
                            :key="`line-${step.label}`"
                            class="approval-item-detail__step-connector"
                        />
                    </template>
                </div>
            </section>

            <section class="approval-item-detail__section">
                <div class="approval-item-detail__section-title">许可内容与办理意见</div>
                <div class="approval-item-detail__note">
                    <i class="el-icon-document approval-item-detail__note-icon" />
                    <div>
                        <div class="approval-item-detail__note-title">许可内容</div>
                        <div class="approval-item-detail__note-text">{{ detail.licenseContent }}</div>
                    </div>
                </div>
                <div class="approval-item-detail__note">
                    <i class="el-icon-circle-check approval-item-detail__note-icon is-success" />
                    <div>
                        <div class="approval-item-detail__note-title">办理意见</div>
                        <div class="approval-item-detail__note-text">{{ detail.handlingOpinion }}</div>
                    </div>
                </div>
            </section>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'

export default {
    name: 'ApprovalItemDetailDialog',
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
    // const documentNo = row.documentNo
    // ? row.documentNo.replace(/（/g, '〔').replace(/）/g, '〕')
    // : '甬交许〔2025〕30001号'
    // return {
    // documentNo,
    // applicant: row.applicant || '宁波交运集团',
    // creditCode: '91330200MA2100000X',
    // legalPerson: '王某某',
    // idNumber: '33021980100010000',
    // category: row.category || '普通',
    // approvalType: '1 投资审批',
    // documentName: '行政许可决定书',
    // certificateName: '许可证',
    // permitNo: row.permitNo || '甬交路许字2025第20001号',
    // decisionDate: row.decisionDate || '2025-01-01',
    // status: '已办结',
    // validStart: row.decisionDate || '2025-01-01',
    // validUntil: row.validUntil || '2025-02-01',
    // authority: '宁波市交通运输局',
    // dataSource: '省交通运输厅'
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
        steps() {
            const row = this.row || {}
            return [{ label: '受理', date: row.acceptedOn || '—' }, ...(row.workflowStage ? [{ label: row.workflowStage, date: '—' }] : []), ...(row.completedOn ? [{ label: '办结', date: row.completedOn }] : [])]
        },
        detail() {
            const row = this.row || {}
            const value = key => row[key] == null || row[key] === '' ? '—' : row[key]
            return {
                documentNo: value('decisionDocumentNo'), applicant: value('counterpartyName'), creditCode: value('unifiedCreditCode'), legalPerson: value('legalRepresentative'), idNumber: value('identityNumberMasked'), category: value('licenseCategory'), approvalType: value('approvalType'), documentName: value('decisionDocumentName'), certificateName: value('certificateName'), permitNo: value('licenseNo'), decisionDate: value('decisionDate'), status: ({ accepted: '已受理', processing: '办理中', completed: '已办结' })[row.status] || '—', validStart: value('validFrom'), validUntil: value('validTo'), authority: value('licensingAuthority'), dataSource: value('sourceOrganization'), licenseContent: value('licenseContent'), handlingOpinion: value('handlingOpinion')
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.approval-item-detail {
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

        &--success {
            color: #18a058;
        }
    }

    &__process {
        display: flex;
        align-items: flex-start;
        padding: 10px 0 2px;
    }

    &__step {
        flex: 0 0 64px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
    }

    &__step-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: linear-gradient(135deg, #4ed99a 0%, #18a058 100%);
        box-shadow: 0 2px 6px rgba(24, 160, 88, 0.28);
        color: #fff;
        font-size: 14px;
    }

    &__step-name {
        color: #1f2d3d;
        font-size: 13px;
        font-weight: 600;
    }

    &__step-date {
        color: #8697ad;
        font-size: 12px;
    }

    &__step-connector {
        flex: 1 1 auto;
        height: 2px;
        margin-top: 13px;
        background: linear-gradient(90deg, #37c08b 0%, #8fd9b8 100%);
    }

    &__note {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        margin-top: 10px;
        padding: 12px;
        border-radius: 6px;
        background: #f3f8ff;
    }

    &__note-icon {
        margin-top: 1px;
        color: $screen-blue;
        font-size: 16px;

        &.is-success {
            color: #18a058;
        }
    }

    &__note-title {
        color: $screen-blue;
        font-size: 12px;
        font-weight: 600;
    }

    &__note-text {
        margin-top: 2px;
        color: #1f2d3d;
        font-size: 13px;
    }
}
</style>
