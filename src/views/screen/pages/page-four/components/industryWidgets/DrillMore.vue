<template>
    <span class="industry-extra-group">
        <slot />
        <button v-if="tabs.length" type="button" class="industry-more" @click="visible = true">更多 ›</button>
        <IndustryDrill
            :visible.sync="visible"
            :title="title"
            :subtitle="subtitle"
            :tabs="tabs"
        />
    </span>
</template>

<script>
import IndustryDrill from '../IndustryDrill'

export default {
    name: 'DrillMore',
    components: { IndustryDrill },
    props: {
        title: { type: String, default: '' },
        subtitle: { type: String, default: '' },
        tabs: { type: Array, default: () => [] }
    },
    data() {
        return { visible: false }
    }
}
</script>

<style lang="scss" scoped>
@import './more.scss';
</style>
