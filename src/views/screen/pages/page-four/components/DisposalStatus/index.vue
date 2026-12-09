<template>
    <div class="disposal-status">
        <button
            v-for="item in options"
            :key="item.key"
            :class="['disposal-status__chip', { 'is-active': item.key === value }]"
            type="button"
            @click="$emit('input', item.key)"
        >{{ item.label }}<template v-if="item.key === 'all'"> {{ total }}</template></button>
    </div>
</template>

<script>
import { disposalStatusOptions } from '../DisposalTable/data'

export default {
    name: 'DisposalStatus',
    props: {
        value: {
            type: String,
            default: 'all'
        },
        total: {
            type: Number,
            default: 0
        }
    },
    data() {
        return {
            options: disposalStatusOptions
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
