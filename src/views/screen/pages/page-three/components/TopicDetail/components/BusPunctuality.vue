<template>
    <ScreenModule title="首末班车正点率">
        <template #extra>
            <span class="bus-punctuality__warn">!</span>
        </template>

        <div
            v-for="item in items"
            :key="item.label"
            :class="['bus-punctuality__card', `is-${item.tone}`]"
        >
            <span class="bus-punctuality__icon">
                <!-- 发车箭头 -->
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                    <path d="M4 12h11M11 6l6 6-6 6" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
            </span>
            <span class="bus-punctuality__info">
                <span class="bus-punctuality__label">
                    <b class="is-label">{{ item.label }}</b>
                    <span class="is-dot">·</span>
                    <b class="is-action">发车</b>
                    <span class="is-suffix">正点率</span>
                </span>
                <span class="bus-punctuality__value">{{ item.depart }}<em>%</em></span>
            </span>

            <!-- 发车 → 到达 横向箭头 -->
            <svg class="bus-punctuality__arrow" viewBox="0 0 64 16" fill="none" aria-hidden="true">
                <path d="M0 8h54" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                <path d="M48 2l8 6-8 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>

            <span class="bus-punctuality__icon is-flag">
                <!-- 到达旗帜 -->
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                    <path d="M7 4v16" stroke="#fff" stroke-width="2.2" stroke-linecap="round" />
                    <path d="M7 5h11l-3.5 4 3.5 4H7" fill="#fff" />
                </svg>
            </span>
            <span class="bus-punctuality__info">
                <span class="bus-punctuality__label">
                    <b class="is-label">{{ item.label }}</b>
                    <span class="is-dot">·</span>
                    <b class="is-action">到达</b>
                    <span class="is-suffix">正点率</span>
                </span>
                <span class="bus-punctuality__value">{{ item.arrive }}<em>%</em></span>
            </span>
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import { indicatorValue } from '../../../travel/topic'

// 首末班车正点率（展示配置，数值由接口提供）
const ITEMS = [
    { label: '首车', depart: '100', arrive: '100', tone: 'blue' },
    { label: '末车', depart: '96', arrive: '100', tone: 'purple' }
]

export default {
    name: 'BusPunctuality',
    components: { ScreenModule },
    computed: {
        items() {
            return ITEMS.map(item => ({
                ...item,
                depart: indicatorValue([`${item.label}发车正点率`, `${item.label}正点率`, 'onTimeRate']).value,
                arrive: indicatorValue([`${item.label}到达正点率`, 'onTimeRate']).value
            }))
        }
    }
}
</script>

<style lang="scss" scoped>
.bus-punctuality__warn {
    flex: 0 0 auto;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #2d87ff;
    color: #fff;
    font-size: 14px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
}

.bus-punctuality__card {
    box-sizing: border-box;
    padding: 10px 14px;
    border: 1px dashed #7eb3f7;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.6);
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    overflow: hidden;

    & + & {
        margin-top: 10px;
    }

    &.is-purple .bus-punctuality__icon {
        background: linear-gradient(180deg, #8a6cf0 0%, #7c5cff 100%);
    }

    &.is-purple .bus-punctuality__arrow,
    &.is-purple .bus-punctuality__value,
    &.is-purple .bus-punctuality__label .is-action {
        color: #6d4fd1;
    }
}

.bus-punctuality__icon {
    flex: 0 0 auto;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: linear-gradient(180deg, #4e8fff 0%, #2d87ff 100%);
    display: flex;
    align-items: center;
    justify-content: center;
}

.bus-punctuality__info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}

.bus-punctuality__label {
    display: flex;
    align-items: center;
    font-size: 12px;
    line-height: 1.2;
    white-space: nowrap;

    .is-label {
        color: #172b4d;
        font-weight: 700;
    }

    .is-dot {
        margin: 0 4px;
        color: #97a8bf;
    }

    .is-action {
        color: #2d87ff;
        font-weight: 700;
    }

    .is-suffix {
        color: #71839c;
    }
}

.bus-punctuality__value {
    font-size: 20px;
    font-weight: 700;
    line-height: 1;
    color: #1b6fd0;
    white-space: nowrap;

    em {
        margin-left: 1px;
        font-size: 12px;
        font-style: normal;
        font-weight: 400;
        color: #5681a3;
    }
}

.bus-punctuality__arrow {
    flex: 0 1 100px;
    width: 100px;
    min-width: 48px;
    height: 16px;
    margin: 0 auto;
    color: #2d87ff;
}
</style>
