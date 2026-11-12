<template>
    <span class="credit-extra">
        <a class="credit-extra__link" @click="handleView">查看</a>
    </span>
</template>

<script>
export default {
    name: 'CreditExtra',
    methods: {
        handleView() {
            this.$emit('view')
        }
    }
}
</script>

<style lang="scss" scoped>
.credit-extra {
    &__link {
        font-size: 13px;
        color: #2b7cf3;
        cursor: pointer;

        &:hover {
            text-decoration: underline;
        }
    }
}
</style>
