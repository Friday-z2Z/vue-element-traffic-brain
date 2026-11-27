<template>
    <div class="emergency-module">
        <ScreenModule headless>
            <div v-for="section in sections" :key="section.title" class="emergency-module__section">
                <div class="emergency-module__head">
                    <span class="emergency-module__title"><i class="emergency-module__diamond" />{{ section.title }}</span>
                </div>
                <ul class="emergency-module__grid">
                    <li v-for="item in section.stats" :key="item.key" class="emergency-module__item">
                        <span class="emergency-module__icon-wrap">
                            <img class="emergency-module__icon" :src="item.icon" alt="">
                        </span>
                        <span class="emergency-module__label" :class="{ 'is-highlight': item.highlight }">{{ item.label }}</span>
                        <div class="emergency-module__value">
                            <strong :class="{ 'is-highlight': item.highlight }">{{ item.value }}</strong>
                            <em>{{ item.unit }}</em>
                            <i v-if="item.extra" class="emergency-module__extra">{{ item.extra }}</i>
                        </div>
                    </li>
                </ul>
            </div>
        </ScreenModule>
    </div>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'

export default {
    name: 'EmergencyModule',
    components: { ScreenModule },
    props: {
        sections: {
            type: Array,
            required: true
        }
    }
}
</script>

<style lang="scss" scoped>
.emergency-module {
    ::v-deep .screen-module__body {
        gap: 20px;
    }

    &__section {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    // 小节标题：整行细线由 head 提供，蓝色粗线与标题文字等长并压在细线上
    &__head {
        flex: 0 0 auto;
        padding-bottom: 8px;
        border-bottom: 1px solid $--border-color-lighter;
    }

    &__title {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 16px;
        font-weight: 700;
        color: $screen-title-color;

        &::after {
            content: '';
            position: absolute;
            left: 0;
            right: 0;
            bottom: -9px;
            height: 2px;
            background: $screen-blue;
        }
    }

    &__diamond {
        flex: 0 0 auto;
        @include screen-diamond(8px);
    }

    &__grid {
        flex: 1 1 auto;
        min-height: 0;
        margin: 0;
        padding: 0;
        list-style: none;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        align-items: center;
        align-content: center;
        gap: 8px;
    }

    &__item {
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
    }

    &__icon-wrap {
        flex: 0 0 auto;
        width: 46px;
        height: 49px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    &__icon {
        width: 46px;
        height: 49px;
    }

    &__label {
        font-size: 14px;
        color: $screen-text-muted;
        white-space: nowrap;

        &.is-highlight {
            color: #f5483b;
        }
    }

    &__value {
        display: flex;
        align-items: baseline;
        white-space: nowrap;

        strong {
            font-size: 22px;
            font-weight: 700;
            line-height: 1;
            color: $screen-value-color;

            &.is-highlight {
                color: #f5483b;
            }
        }

        em {
            margin-left: 3px;
            font-size: 12px;
            font-style: normal;
            font-weight: 600;
            color: $screen-value-color;
        }
    }

    &__extra {
        margin-left: 3px;
        font-size: 12px;
        font-style: normal;
        font-weight: 400;
        color: $screen-text-muted;
    }
}
</style>
