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
        <!-- 危险运输专题：左右各三模块（图表复用 page-three 客运车船在线样式） -->
        <template v-if="topicKey === 'danger'">
            <DangerLeft v-if="side === 'left'" class="topic-detail__body" />
            <DangerRight v-else class="topic-detail__body" />
        </template>
        <!-- 涉港集卡专题：左右各三模块（涉港企业/集卡车辆/从业人员 + 供需运行/提箱效率/安全预警） -->
        <template v-else-if="topicKey === 'port'">
            <PortLeft v-if="side === 'left'" class="topic-detail__body" />
            <PortRight v-else class="topic-detail__body" />
        </template>
        <!-- 重载普货专题：左右各三模块 -->
        <template v-else-if="topicKey === 'general'">
            <GeneralLeft v-if="side === 'left'" class="topic-detail__body" @drill="$emit('drill', $event)" />
            <GeneralRight v-else class="topic-detail__body" @drill="$emit('drill', $event)" />
        </template>
        <!-- 网络货运专题：左右各三模块（图表复用 page-three 客运车船在线样式） -->
        <template v-else-if="topicKey === 'network'">
            <NetworkLeft v-if="side === 'left'" class="topic-detail__body" />
            <NetworkRight v-else class="topic-detail__body" />
        </template>
        <!-- 船舶运输专题：左右各三模块（图表复用 page-three 客运车船在线样式） -->
        <template v-else-if="topicKey === 'ship'">
            <ShipLeft v-if="side === 'left'" class="topic-detail__body" />
            <ShipRight v-else class="topic-detail__body" />
        </template>
        <!-- 专题内容占位：尚无下钻面板的专题 -->
        <div v-else class="topic-detail__placeholder">专题内容建设中</div>
    </div>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'
import DangerLeft from './components/DangerLeft'
import DangerRight from './components/DangerRight'
import PortLeft from './components/PortLeft'
import PortRight from './components/PortRight'
import GeneralLeft from './components/GeneralLeft'
import GeneralRight from './components/GeneralRight'
import NetworkLeft from './components/NetworkLeft'
import NetworkRight from './components/NetworkRight'
import ShipLeft from './components/ShipLeft'
import ShipRight from './components/ShipRight'

// 货运车船在线专题详情：底部货运方式切换栏选中后左右两侧替换为专题内容，
// 左上角返回按钮退出专题（交互逻辑与人享其行·客运车船在线一致）；
// 危险运输/涉港集卡专题已落地，其余专题暂为占位文案，待各专题原型确认后填充
export default {
    name: 'FreightTopicDetail',
    components: { DangerLeft, DangerRight, GeneralLeft, GeneralRight, PortLeft, PortRight, NetworkLeft, NetworkRight, ShipLeft, ShipRight },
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
