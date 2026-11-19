<template>
    <div
        :class="['progress-group', `progress-group--${group.theme}`, { 'is-clickable': group.clickable }]"
        :style="groupStyle"
        @click="handleClick"
    >
        <div class="progress-group__title">
            <img :src="group.icon" alt="">
            <span>{{ group.title }}</span>
        </div>
        <div class="progress-group__list">
            <ProgressItem v-for="item in group.items" :key="item.label" :item="item" />
        </div>
    </div>
</template>

<script>
import ProgressItem from './ProgressItem'

export default {
    name: 'ProgressGroup',
    components: { ProgressItem },
    props: {
        group: {
            type: Object,
            required: true
        }
    },
    computed: {
        groupStyle() {
            return { backgroundImage: `url(${this.group.background})` }
        }
    },
    methods: {
        // 点击卡片触发弹窗（仅 clickable 的分组，如项目进度）
        handleClick() {
            if (this.group.clickable) this.$emit('title-click', this.group.key)
        }
    }
}
</script>

<style lang="scss" scoped>
.progress-group {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    padding: 10px 12px;
    box-sizing: border-box;
    border-radius: 8px;
    background-repeat: no-repeat;
    background-position: center top;
    background-size: 100% 100%;

    // 主题色通过 CSS 变量传给行内进度条，两列无需重复写颜色
    &--blue {
        --progress-color: #3b82f6;
        --progress-light: #8ec5ff;
        --progress-glow: rgba(59, 130, 246, 0.35);
    }

    &--green {
        --progress-color: #12b886;
        --progress-light: #7ce7c8;
        --progress-glow: rgba(18, 184, 134, 0.35);
    }

    &__title {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 10px;
        font-size: 16px;
        font-weight: 700;
        color: #243f6b;

        img {
            width: 18px;
            height: 18px;
            object-fit: contain;
        }
    }

    // 可点击卡片（项目进度 / 投资进度）：悬停只做整体提亮
    &.is-clickable {
        cursor: pointer;
        transition: filter 0.15s ease;

        &:hover {
            filter: brightness(1.1);
        }
    }

    &__list {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        gap: 12px;
    }
}
</style>
