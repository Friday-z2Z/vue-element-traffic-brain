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
        <PublicBikeRight v-if="side === 'right' && topicKey === 'public-bike'" />
        <template v-if="side === 'left' && topicKey === 'public-bike'">
            <ScreenPanel fill title="基础分析">
                <PublicBikeBasic @select="handleBasicSelect" />
            </ScreenPanel>
            <DistrictBarPanel
                title="服务网点数"
                :values="activeStationValues"
                color="#2D7CFF"
                top-color="#4a9bff"
                :max="57"
                :interval="14.25"
            />
            <DistrictBarPanel
                title="桩位数"
                :values="pileValues"
                color="#22C4A3"
                top-color="#5fdcc2"
                :max="285"
                :interval="71.25"
            />
        </template>
    </div>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'
import CoachPanel from './components/CoachPanel'
import ShipPanel from './components/ShipPanel'
import { ScreenPanel } from '@/views/screen/components'
import SharedBikeLeft from './components/SharedBikeLeft'
import SharedBikeRight from './components/SharedBikeRight'
import PublicBikeRight from './components/PublicBikeRight'
import PublicBikeBasic from './components/PublicBikeBasic'
import DistrictBarPanel from './components/DistrictBarPanel'

// 基础分析四组数据：点击对应统计项后第二个模块切换
const stationValuesByKey = {
    enterprise: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    staff: [26, 24, 18, 16, 14, 12, 10, 9, 7, 6],
    station: [22, 21, 14, 12, 9, 6, 5, 5, 3, 3],
    pile: [248, 232, 146, 128, 96, 62, 52, 48, 26, 22]
}
const pileValues = [248, 232, 146, 128, 96, 62, 52, 48, 26, 22]
export default {
    name: 'TopicDetail',
    components: { ScreenPanel, SharedBikeLeft, SharedBikeRight, PublicBikeRight, PublicBikeBasic, DistrictBarPanel, CoachPanel, ShipPanel },
    props: {
        topicKey: { type: String, default: '' },
        side: { type: String, default: 'left' }
    },
    data() {
        return { backIcon, activeBasicKey: 'station', pileValues }
    },
    computed: {
        activeStationValues() {
            return stationValuesByKey[this.activeBasicKey] || stationValuesByKey.station
        }
    },
    methods: {
        handleBasicSelect(key) {
            this.activeBasicKey = key
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
