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
        <!-- 各专题背景骨架：巡游/网约出租车左侧参考货运车船在线左列、右侧参考设施管家巡检养护（标题：运行分析） -->
        <template v-if="topicKey === 'cruise-taxi'">
            <CruiseTaxiLeft v-if="side === 'left'" class="topic-detail__body" />
            <CruiseTaxiRight v-else class="topic-detail__body" />
        </template>
        <!-- 网约出租车：先复制巡游出租车背景，待专题原型确认后调整 -->
        <template v-else-if="topicKey === 'online-taxi'">
            <OnlineTaxiLeft v-if="side === 'left'" class="topic-detail__body" />
            <OnlineTaxiRight v-else class="topic-detail__body" />
        </template>
    </div>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'
import CruiseTaxiLeft from './components/CruiseTaxiLeft'
import CruiseTaxiRight from './components/CruiseTaxiRight'
import OnlineTaxiLeft from './components/OnlineTaxiLeft'
import OnlineTaxiRight from './components/OnlineTaxiRight'

export default {
    name: 'TopicDetail',
    components: { CruiseTaxiLeft, CruiseTaxiRight, OnlineTaxiLeft, OnlineTaxiRight },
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
