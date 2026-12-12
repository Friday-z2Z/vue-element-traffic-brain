<template>
    <ScreenDialog :visible.sync="innerVisible" :width="560" :title="title">
        <div v-if="enterprise" class="ship-ent-detail">
            <template v-if="loading">
                <div class="ship-ent-detail__loading">企业详情加载中…</div>
            </template>
            <template v-else>
                <!-- 企业基本信息 -->
                <div class="ship-ent-detail__section">企业基本信息</div>
                <div class="ship-ent-detail__grid">
                    <div v-for="item in infoRows" :key="item.label" class="ship-ent-detail__kv">
                        <span class="ship-ent-detail__label">{{ item.label }}</span>
                        <span class="ship-ent-detail__value">{{ item.value }}</span>
                    </div>
                </div>

                <!-- 运营统计 -->
                <div class="ship-ent-detail__section">运营统计</div>
                <div class="ship-ent-detail__stats">
                    <div v-for="item in statCards" :key="item.label" class="ship-ent-detail__stat">
                        <span class="ship-ent-detail__stat-label">{{ item.label }}</span>
                        <span class="ship-ent-detail__stat-value">
                            {{ item.value }}<em>{{ item.unit }}</em>
                        </span>
                    </div>
                </div>

                <!-- 监管信息 -->
                <div class="ship-ent-detail__section">监管信息</div>
                <div class="ship-ent-detail__grid">
                    <div v-for="item in supervisionRows" :key="item.label" class="ship-ent-detail__kv">
                        <span class="ship-ent-detail__label">{{ item.label }}</span>
                        <span class="ship-ent-detail__value">{{ item.value }}</span>
                    </div>
                </div>
            </template>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import { loadShipEnterpriseDetail } from '../../../../travel/topic'

const STATUS_LABELS = { normal: '正常', inactive: '停业整顿' }

function fmt(value, fallback = '-') {
    if (value === null || value === undefined || value === '') return fallback
    const num = Number(value)
    return Number.isNaN(num) ? String(value) : num.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
}

// 水路客运企业详情弹窗（/v1/travel/ships/enterprises/{id}）：
// 基本信息与运营统计为主接口字段，监管等级为空时显示占位 '-'
export default {
    name: 'ShipEnterpriseDetailDialog',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        enterprise: { type: Object, default: null }
    },
    data() {
        return {
            detail: null,
            loading: false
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
        title() {
            return this.detail && this.detail.enterpriseName
                ? `企业详情 · ${this.detail.enterpriseName}`
                : '企业详情'
        },
        merged() {
            // 详情字段优先，接口异常时回退列表行数据
            return { ...(this.enterprise || {}), ...(this.detail || {}) }
        },
        infoRows() {
            const data = this.merged
            return [
                { label: '企业名称', value: data.enterpriseName || '-' },
                { label: '企业类型', value: data.enterpriseType || '-' },
                { label: '注册地址', value: data.registeredAddress || '-' },
                { label: '经营状态', value: STATUS_LABELS[data.operatingStatus] || data.operatingStatus || '-' }
            ]
        },
        statCards() {
            const data = this.merged
            return [
                { label: '船舶数', value: fmt(data.shipCount), unit: '艘' },
                { label: '航线数', value: fmt(data.lineCount), unit: '条' },
                { label: '客位规模', value: fmt(data.berthCapacity), unit: '客位' },
                { label: '月客运量', value: fmt(data.monthPassengerCount), unit: '人次' }
            ]
        },
        supervisionRows() {
            const data = this.merged
            return [
                { label: '在航船舶', value: fmt(data.activeShipCount), unit: '艘' },
                { label: '停航船舶', value: fmt(data.stoppedShipCount), unit: '艘' },
                { label: '监管等级', value: data.supervisionLevel || '-' }
            ]
        }
    },
    watch: {
        visible(val) {
            if (val) this.fetchDetail()
        }
    },
    methods: {
        async fetchDetail() {
            const id = this.enterprise && this.enterprise.id
            if (!id) return
            this.loading = true
            this.detail = null
            try {
                this.detail = (await loadShipEnterpriseDetail(id)) || {}
            } catch (e) {
                this.detail = null
            } finally {
                this.loading = false
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.ship-ent-detail {
    padding: 4px 2px 8px;
}

.ship-ent-detail__loading {
    padding: 24px 0;
    font-size: 13px;
    color: #5b6b87;
    text-align: center;
}

.ship-ent-detail__section {
    margin: 4px 0 10px;
    padding-left: 8px;
    border-left: 3px solid #2d87ff;
    font-size: 14px;
    font-weight: 600;
    color: #1b3a63;
    line-height: 1.2;
}

.ship-ent-detail__grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px 16px;
    margin-bottom: 16px;
}

.ship-ent-detail__kv {
    display: flex;
    align-items: baseline;
    gap: 8px;
    min-width: 0;
}

.ship-ent-detail__label {
    flex: 0 0 auto;
    font-size: 12px;
    color: #7a8bb0;

    &::after {
        content: '：';
    }
}

.ship-ent-detail__value {
    font-size: 13px;
    color: #1b3a63;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.ship-ent-detail__stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-bottom: 16px;
}

.ship-ent-detail__stat {
    padding: 10px 8px;
    border: 1px solid #d9e6f5;
    border-radius: 6px;
    background: #f6faff;
    text-align: center;
}

.ship-ent-detail__stat-label {
    display: block;
    margin-bottom: 4px;
    font-size: 12px;
    color: #7a8bb0;
}

.ship-ent-detail__stat-value {
    font-size: 16px;
    font-weight: 700;
    color: #1b3a63;

    em {
        margin-left: 2px;
        font-size: 11px;
        font-style: normal;
        font-weight: 400;
        color: #7a8bb0;
    }
}
</style>
