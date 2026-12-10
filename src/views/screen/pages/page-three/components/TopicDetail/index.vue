<template>
    <div :class="['topic-detail', `topic-detail--${side}`]">
        <button
            v-if="side === 'left'"
            type="button"
            class="topic-detail__back"
            :style="{ backgroundImage: `url(${backIcon})` }"
            aria-label="返回"
            @click="$emit('back')"
        />
        <SharedBikeLeft v-if="side === 'left' && topicKey === 'shared-bike'" />
        <SharedBikeRight v-if="side === 'right' && topicKey === 'shared-bike'" />
    </div>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'
import SharedBikeLeft from './components/SharedBikeLeft'
import SharedBikeRight from './components/SharedBikeRight'

export default {
    name: 'TopicDetail',
    components: { SharedBikeLeft, SharedBikeRight },
    props: {
        topicKey: { type: String, default: '' },
        side: { type: String, default: 'left' }
    },
    data() {
        return { backIcon }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
