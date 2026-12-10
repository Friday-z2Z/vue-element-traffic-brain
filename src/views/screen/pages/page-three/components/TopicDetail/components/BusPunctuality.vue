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
                <span class="bus-punctuality__label">{{ item.label }} · 发车正点率</span>
                <span class="bus-punctuality__value">{{ item.depart }}<em>%</em></span>
            </span>

            <!-- 发车 → 到达 推进折线 -->
            <svg class="bus-punctuality__arrow" viewBox="0 0 64 16" fill="none" aria-hidden="true">
                <path d="M0 13h46l8-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                <path d="M50 4l6 2-4 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>

            <span class="bus-punctuality__icon is-flag">
                <!-- 到达旗帜 -->
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                    <path d="M7 4v16" stroke="#fff" stroke-width="2.2" stroke-linecap="round" />
                    <path d="M7 5h11l-3.5 4 3.5 4H7" fill="#fff" />
                </svg>
            </span>
            <span class="bus-punctuality__info">
                <span class="bus-punctuality__label">{{ item.label }} · 到达正点率</span>
                <span class="bus-punctuality__value">{{ item.arrive }}<em>%</em></span>
            </span>
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'

// 首末班车正点率（演示数值，待接口接入后替换）
const ITEMS = [
    { label: '首车', depart: '100', arrive: '100', tone: 'blue' },
    { label: '末车', depart: '96', arrive: '100', tone: 'purple' }
]

export default {
    name: 'BusPunctuality',
    components: { ScreenModule },
    data() {
        return { items: ITEMS }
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

    &.is-purple .bus-punctuality__icon {
        background: linear-gradient(180deg, #8a6cf0 0%, #7c5cff 100%);
    }

    &.is-purple .bus-punctuality__arrow,
    &.is-purple .bus-punctuality__value {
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
    font-size: 12px;
    color: #3e5274;
    white-space: nowrap;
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
    flex: 1 1 auto;
    min-width: 24px;
    color: #2d87ff;
}
</style>
