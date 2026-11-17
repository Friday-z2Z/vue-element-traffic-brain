<template>
    <div class="view-placeholder">
        <i class="view-placeholder__icon" />
        <span>暂无数据</span>
    </div>
</template>
<script>
export default { name: 'FacilityViewPlaceholder' }
</script>
<style lang="scss" scoped>
.view-placeholder {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    font-size: 14px;
    color: #8fa3c0;

    &__icon {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        border: 2px dashed rgba(120, 160, 220, 0.55);
    }
}
</style>
