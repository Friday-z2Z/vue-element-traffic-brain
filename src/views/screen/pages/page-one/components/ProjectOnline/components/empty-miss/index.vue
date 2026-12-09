<template>
    <div class="empty-miss">
        <svg class="empty-miss__icon" viewBox="0 0 64 48" aria-hidden="true">
            <path
                class="empty-miss__box"
                d="M8 14 L32 4 L56 14 L56 34 L32 44 L8 34 Z"
            />
            <path class="empty-miss__line" d="M20 20 L44 20" />
            <path class="empty-miss__line" d="M20 26 L38 26" />
        </svg>
        <p class="empty-miss__text">{{ text }}</p>
    </div>
</template>

<script>
// ============================================================
// 工程在线（ProjectOnline）通用空状态组件
// 用途：信用监管 / 项目进度监管接口对接后，列表或图表无数据时统一展示
// 命名带 miss 标注：多人协同开发防重名
// ============================================================
export default {
    name: 'EmptyMiss',
    props: {
        text: {
            type: String,
            default: '暂无数据'
        }
    }
}
</script>

<style lang="scss" scoped>
.empty-miss {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    padding: 16px 0;

    &__icon {
        width: 56px;
        height: 42px;
        opacity: 0.5;

        .empty-miss__box {
            fill: rgba(61, 125, 246, 0.08);
            stroke: rgba(96, 148, 236, 0.45);
            stroke-width: 2;
        }

        .empty-miss__line {
            stroke: rgba(96, 148, 236, 0.45);
            stroke-width: 2;
            stroke-linecap: round;
        }
    }

    &__text {
        margin: 8px 0 0;
        font-size: 14px;
        color: rgba(163, 180, 216, 0.65);
        letter-spacing: 2px;
    }
}
</style>
