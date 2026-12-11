<template>
    <ScreenDialog :visible.sync="currentVisible" :title="title" :width="1100">
        <div v-loading="loading" class="topic-card-drill">
            <div v-if="metrics.length" class="topic-card-drill__metrics">
                <div v-for="(item, index) in metrics" :key="index"><span>{{ item.label }}</span><strong>{{ item.value }} {{ item.unit }}</strong></div>
            </div>
            <div v-if="!loading && !metrics.length" class="topic-card-drill__empty">暂无详情数据</div>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import { loadTopicDetail, metricCards } from '../../../topicPanels'

export default {
    name: 'TopicCardDrill',
    components: { ScreenDialog },
    props: { visible: Boolean, topic: { type: String, default: '' }, card: { type: String, default: '' }, title: { type: String, default: '' }},
    data() { return { loading: false, detail: null, requestId: 0 } },
    computed: {
        currentVisible: { get() { return this.visible }, set(value) { this.$emit('update:visible', value) } },
        metrics() { return metricCards(this.detail) }
    },
    watch: {
        visible(value) { if (value) this.load(); else this.requestId++ }
    },
    methods: {
        async load() {
            const id = ++this.requestId
            this.detail = null
            this.loading = true
            try {
                const detail = await loadTopicDetail(this.topic, this.card)
                if (id === this.requestId) this.detail = detail
            } finally {
                if (id === this.requestId) this.loading = false
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.topic-card-drill { min-height: 120px; padding: 16px; &__metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; div { padding: 12px; background: #f1f7ff; } span, strong { display: block; } strong { margin-top: 8px; } } &__empty { padding: 36px; text-align: center; color: #909399; } }
</style>
