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
    </div>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'

export default {
    name: 'TopicDetail',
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
