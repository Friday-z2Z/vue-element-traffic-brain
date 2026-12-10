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
        <!-- 专题下钻内容：两客车 / 客运船舶（其余专题后续按需接入） -->
        <div v-if="hasContent" class="topic-detail__body">
            <CoachPanel v-if="topicKey === 'coach'" :side="side" />
            <ShipPanel v-else-if="topicKey === 'ship'" :side="side" />
        </div>
        <SharedBikeLeft v-if="side === 'left' && topicKey === 'shared-bike'" />
        <SharedBikeRight v-if="side === 'right' && topicKey === 'shared-bike'" />
    </div>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'
import CoachPanel from './components/CoachPanel'
import ShipPanel from './components/ShipPanel'
import SharedBikeLeft from './components/SharedBikeLeft'
import SharedBikeRight from './components/SharedBikeRight'
export default {
    name: 'TopicDetail',
    components: { SharedBikeLeft, SharedBikeRight, CoachPanel, ShipPanel },
    props: {
        topicKey: { type: String, default: '' },
        side: { type: String, default: 'left' }
    },
    data() {
        return { backIcon }
    },
    computed: {
        hasContent() {
            return ['coach', 'ship'].includes(this.topicKey)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
