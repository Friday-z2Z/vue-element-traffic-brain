<template>
    <ScreenDialog
        :visible.sync="innerVisible"
        :width="820"
        class="brand-matrix-dialog"
        title="党建品牌矩阵"
        subtitle="总品牌 · 局属单位品牌 · 支部品牌"
    >
        <template #icon>
            <span class="brand-matrix__header-icon"><i /></span>
        </template>

        <div class="brand-matrix">
            <div class="brand-matrix__tabs">
                <button
                    v-for="tab in tabs"
                    :key="tab.key"
                    type="button"
                    :class="['brand-matrix__tab', { 'is-active': currentKey === tab.key }]"
                    @click="currentKey = tab.key"
                >
                    <span class="brand-matrix__tab-badge">{{ tab.badge }}</span>
                    <span>{{ tab.label }}</span>
                    <em v-if="tab.count">{{ tab.count }}</em>
                </button>
            </div>

            <div v-if="loading" class="brand-matrix__empty">加载中...</div>
            <div v-else-if="loadError" class="brand-matrix__empty">品牌矩阵加载失败</div>
            <div v-else-if="detailLoading" class="brand-matrix__empty">品牌详情加载中...</div>
            <div v-else-if="detailError" class="brand-matrix__empty">品牌详情加载失败 <button type="button" @click="clearDetail">返回列表</button></div>
            <div v-else-if="detail" class="brand-matrix__frame">
                <button type="button" class="brand-matrix__back" @click="clearDetail">返回列表</button>
                <div class="brand-matrix__name">{{ detail.name || '—' }}</div>
                <img class="brand-matrix__divider" src="@/assets/page-six/brand-dialog-divider.png" alt="">
                <div class="brand-matrix__org">{{ detail.ownerName || '—' }}</div>
                <div class="brand-matrix__desc">{{ detail.description || '暂无品牌说明' }}</div>
            </div>
            <div v-else-if="!currentItems.length" class="brand-matrix__empty">暂无数据</div>
            <div v-else-if="currentKey === 'branch'" class="brand-matrix__branch-table">
                <div class="brand-matrix__branch-head">
                    <span>序号</span>
                    <span>品牌logo</span>
                    <span>所在党组织</span>
                    <span>品牌名称</span>
                </div>
                <div class="brand-matrix__branch-body">
                    <div v-for="(item, index) in currentItems" :key="item.id || index" class="brand-matrix__branch-row" @click="openDetail(item)">
                        <span>{{ index + 1 }}</span>
                        <span>—</span>
                        <span class="brand-matrix__branch-org">{{ organizationName(item) }}</span>
                        <span class="brand-matrix__branch-name">{{ item.name }}</span>
                    </div>
                </div>
            </div>

            <div v-else class="brand-matrix__unit-grid">
                <div v-for="(item, index) in currentItems" :key="item.id || index" class="brand-matrix__unit-card" @click="openDetail(item)">
                    <div class="brand-matrix__unit-content">
                        <div class="brand-matrix__unit-title">{{ item.name }}</div>
                        <div class="brand-matrix__unit-org">{{ organizationName(item) }}</div>
                        <div class="brand-matrix__unit-org">{{ item.ownerName || '—' }}</div>
                    </div>
                </div>
            </div>

        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import { partyBrandDetail } from '@/api/workStyle'

export default {
    name: 'BrandMatrixDialog',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        activeKey: { type: String, default: 'main' },
        records: { type: Array, default: () => [] },
        dataVersion: { type: String, default: null },
        loading: { type: Boolean, default: false },
        loadError: { type: Boolean, default: false },
        organizationNames: { type: Object, default: () => ({}) }
    },
    data() { return { currentKey: this.activeKey, detail: null, detailLoading: false, detailError: false, requestId: 0 } },
    computed: {
        innerVisible: {
            get() { return this.visible },
            set(val) { this.$emit('update:visible', val) }
        },
        tabs() {
            return [
                { key: 'main', badge: '1', label: '总品牌' },
                { key: 'unit', badge: 'N', label: '局属单位品牌' },
                { key: 'branch', badge: 'X', label: '支部品牌' }
            ].map(tab => ({ ...tab, count: this.loading || this.loadError ? '—' : this.records.filter(item => item.type === tab.key).length }))
        },
        currentItems() { return this.records.filter(item => item.type === this.currentKey) }
    },
    watch: {
        visible(val) {
            this.clearDetail()
            if (val) this.currentKey = this.activeKey || 'main'
        },
        currentKey() { this.clearDetail() }
    },
    methods: {
        organizationName(item) { return this.organizationNames[String(item.partyOrgId)] || '—' },
        clearDetail() { this.requestId++; this.detail = null; this.detailLoading = false; this.detailError = false },
        async openDetail(item) {
            if (item.id == null) return
            const id = ++this.requestId
            this.detailLoading = true
            this.detailError = false
            this.detail = null
            try {
                const params = this.dataVersion ? { dataVersion: this.dataVersion } : {}
                const res = await partyBrandDetail(item.id, params)
                if (id !== this.requestId) return
                if (!res.data) throw new Error('品牌详情为空')
                this.detail = res.data
            } catch (e) { if (id === this.requestId) this.detailError = true } finally { if (id === this.requestId) this.detailLoading = false }
        }
    }
}
</script>

<style lang="scss" scoped>
.brand-matrix-dialog {
    ::v-deep .screen-dialog__icon {
        background: none;
        box-shadow: none;
    }
}

.brand-matrix {
    &__empty { padding: 40px; text-align: center; color: #8495ad; }

    &__back { align-self: flex-start; cursor: pointer; }

    &__header-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 46px;
        height: 46px;
        border-radius: 12px;
        background: linear-gradient(135deg, #FF6B7A 0%, #D10D2C 100%);
        box-shadow: 0 6px 14px rgba(209, 15, 42, 0.28);

        i {
            width: 18px;
            height: 18px;
            border-radius: 2px;
            background: #fff;
            transform: rotate(45deg);
        }
    }

    &__tabs {
        display: flex;
        gap: 8px;
        margin-bottom: 12px;
    }

    &__tab {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        height: 42px;
        padding: 0 12px;
        border-radius: 10px 10px 10px 10px;
        border: 1px solid rgba(190, 210, 235, 0.55);
        background: linear-gradient(135deg, #FFFFFF 0%, #F8FAFD 100%);
        box-shadow: 0px 4px 12px -7px rgba(80, 120, 180, 0.35), inset 0px 1px 0px 0px #FFFFFF;
        color: #8a9bb5;
        font-size: 14px;
        cursor: pointer;

        &.is-active {
            border-radius: 10px 10px 10px 10px;
            border: 1px solid rgba(209, 15, 42, 0.35);
            background: linear-gradient(135deg, #FFFFFF 0%, #FFF5F6 100%);
            box-shadow: 0px 4px 12px -7px rgba(180, 20, 45, 0.6), inset 0px 1px 0px 0px #FFFFFF;
            color: #e64545;
            font-weight: 700;

            .brand-matrix__tab-badge {
                background: #f05656;
                color: #fff;
            }

            em {
                background: #ffe8ea;
                color: #e64545;
            }
        }

        em {
            padding: 2px 6px;
            border-radius: 10px;
            background: #eef2f8;
            color: #9aa8bd;
            font-style: normal;
            font-size: 11px;
        }
    }

    &__tab-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 28px;
        height: 28px;
        padding: 0 5px;
        border-radius: 8px;
        background: #eef2f8;
        color: #9aa8bd;
        font-size: 13px;
        font-weight: 700;
    }

    &__branch-table {
        border: 1px solid #f0dfe2;
        border-radius: 8px;
        overflow: hidden;
        background: #fff;
    }

    &__branch-head,
    &__branch-row {
        display: grid;
        grid-template-columns: 0.5fr 0.8fr 2.2fr 1.4fr;
        align-items: center;
        gap: 8px;
        box-sizing: border-box;
        padding: 0 16px;
    }

    &__branch-head {
        height: 38px;
        background: linear-gradient(180deg, #FFFFFF 0%, #FFF5F7 100%);
        color: #c81e2b;
        font-size: 13px;
        font-weight: 600;
    }

    &__branch-body {
        max-height: 420px;
        overflow-y: auto;
        overflow-x: hidden;
        scrollbar-gutter: stable;
    }

    &__branch-row {
        cursor: pointer;
        height: 42px;
        border-bottom: 1px solid #f4e8ea;
        color: #1f2d3d;
        font-size: 13px;

        &:nth-child(odd) {
            background: #fffafa;
        }

        &:last-child {
            border-bottom: 0;
        }
    }

    &__branch-logo {
        display: block;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        object-fit: cover;
    }

    &__branch-org {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: #5b6b85;
    }

    &__branch-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: #c81e2b;
        font-weight: 700;
    }

    &__unit-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
        max-height: 420px;
        overflow-y: auto;
    }

    &__unit-card {
        cursor: pointer;
        position: relative;
        height: 96px;
        box-sizing: border-box;
        padding: 8px 40px 8px 56px;
        display: flex;
        align-items: center;
        background: url('~@/assets/page-six/brand-unit-card-bg.png') no-repeat center / 100% 100%;
    }

    &__unit-logo {
        position: absolute;
        top: 50%;
        left: 10px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        object-fit: cover;
        transform: translateY(-50%);
    }

    &__unit-content {
        min-width: 0;
    }

    &__unit-title {
        display: block;
        box-sizing: border-box;
        width: 234px;
        max-width: 100%;
        height: 42px;
        padding-left: 34px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        background: url('~@/assets/page-six/brand-unit-title-bg.png') no-repeat center / 234px 42px;
        color: #fff;
        font-size: 14px;
        font-weight: 700;
        line-height: 50px;
    }

    &__unit-org {
        margin-top: 2px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: #5b6b85;
        padding-left: 20px;
    }

    &__frame {
        box-sizing: border-box;
        width: 100%;
        height: 460px;
        padding: 110px 40px 36px;
        display: flex;
        flex-direction: column;
        align-items: center;
        background: url('~@/assets/page-six/brand-dialog-bg.png') no-repeat center / 100% 100%;
    }

    &__avatar {
        width: 120px;
        height: 120px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: url('~@/assets/page-six/brand-dialog-avatar-frame.png') no-repeat center / 100% 100%;
    }

    &__avatar-logo {
        display: block;
        width: 84px;
        height: 84px;
        border-radius: 50%;
        object-fit: cover;
    }

    &__name {
        margin-top: 16px;
        color: #c81e2b;
        font-size: 30px;
        font-weight: 700;
        letter-spacing: 2px;
    }

    &__divider {
        width: 120px;
        height: 12px;
        margin-top: 6px;
        object-fit: contain;
    }

    &__org {
        margin-top: 8px;
        padding: 4px 14px;
        border-radius: 12px;
        background: #fff0f0;
        color: #e64545;
        font-size: 12px;
        font-weight: 600;
    }

    &__desc {
        position: relative;
        box-sizing: border-box;
        width: 100%;
        max-width: 640px;
        margin-top: 26px;
        padding: 16px 34px;
        border-radius: 10px;
        background: #fff3f3;
        color: #5b3a3a;
        font-size: 14px;
        line-height: 1.7;
        text-align: center;
    }

    &__quote {
        position: absolute;
        color: #f2a6a6;
        font-size: 28px;
        line-height: 1;

        &.is-left {
            top: 8px;
            left: 12px;
        }

        &.is-right {
            right: 12px;
            bottom: 4px;
        }
    }
}
</style>
