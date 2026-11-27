<template>
    <ScreenModule headless fill>
        <div class="numbered-module__head">
            <span class="numbered-module__no">{{ number }}</span>
            <span class="numbered-module__title">{{ title }}</span>
            <button type="button" class="numbered-module__more">更多&gt;</button>
        </div>
        <div class="numbered-module__body">
            <slot />
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'

export default {
    name: 'NumberedModule',
    components: { ScreenModule },
    props: {
        number: {
            type: [String, Number],
            required: true
        },
        title: {
            type: String,
            required: true
        }
    }
}
</script>

<style lang="scss" scoped>
.numbered-module {
    &__head {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 8px;
    }

    &__no {
        flex: 0 0 auto;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient( 168deg, #4D8BFF 0%, #1C60EA 100%);
        box-shadow: 0px 4px 10px 0px rgba(45,140,255,0.2);
        border-radius: 4px 4px 4px 4px;
        color: #fff;
        font-size: 18px;
        font-weight: 700;
        line-height: 1;
    }

    &__title {
        flex: 1 1 auto;
        min-width: 0;
        font-size: 16px;
        font-weight: 700;
        color: $screen-value-color;
        white-space: nowrap;
    }

    &__more {
        flex: 0 0 auto;
        height: 24px;
        padding: 0 10px;
        background: rgba(255, 255, 255, 0.5);
        border: 1px solid #bcdaff;
        border-radius: 4px;
        color: $screen-text-dark;
        font-size: 14px;
        line-height: 1;
        cursor: pointer;
    }

    &__body {
        flex: 1 1 auto;
        min-height: 0;
    }
}
</style>
