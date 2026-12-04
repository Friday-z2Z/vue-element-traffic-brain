<template>
    <ScreenSegmenter
        v-model="innerValue"
        class="coding-switcher"
        :options="options"
        variant="screen"
        size="large"
        block
    />
</template>

<script>
import { ScreenSegmenter } from '@/views/screen/components'

export default {
    name: 'CodingSwitcher',
    components: { ScreenSegmenter },
    props: {
        value: {
            type: String,
            default: ''
        },
        options: {
            type: Array,
            default: () => []
        }
    },
    computed: {
        innerValue: {
            get() {
                return this.value
            },
            set(val) {
                this.$emit('input', val)
                this.$emit('change', val)
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
