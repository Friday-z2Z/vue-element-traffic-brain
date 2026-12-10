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
        <!-- 专题下钻内容占位：货运五个专题（危险运输/载普货/涉港集卡/网络货运/货运船舶）的内容面板待原型确认后填充 -->
        <div class="topic-detail__placeholder">专题内容建设中</div>
    </div>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'

// 货运车船在线专题详情：底部货运方式切换栏选中后左右两侧替换为专题内容，
// 左上角返回按钮退出专题（交互逻辑与人享其行·客运车船在线一致）；
// 专题内容暂为占位，待各专题原型确认后填充
export default {
    name: 'FreightTopicDetail',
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
