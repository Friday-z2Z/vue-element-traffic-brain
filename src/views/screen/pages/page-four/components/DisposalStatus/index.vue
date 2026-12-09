<template>
    <div class="disposal-status">
        <span class="disposal-status__label">处置状态</span>
        <Segmenter v-model="activeStatus" :options="statusOptions" />

        <div class="disposal-status__flow">
            <span class="disposal-status__step is-blue"><i>1</i>预警问题</span>
            <span class="disposal-status__arrow">→</span>
            <span class="disposal-status__step is-purple"><i>2</i>执法派单</span>
            <span class="disposal-status__arrow">→</span>
            <span class="disposal-status__step is-green">
                <i>3</i>反馈办结<em class="disposal-status__closed">全流程闭环</em>
            </span>
        </div>
    </div>
</template>

<script>
import { Segmenter } from '@/components'

export default {
    name: 'DisposalStatus',
    components: { Segmenter },
    props: {
        // v-model：当前处置状态
        value: {
            type: String,
            default: 'all'
        },
        // 全部条数（接口），用于「全部 N」文案
        total: {
            type: Number,
            default: 0
        }
    },
    computed: {
        activeStatus: {
            get() {
                return this.value
            },
            set(val) {
                this.$emit('input', val)
            }
        },
        statusOptions() {
            return [
                { label: `全部 ${this.total}`, value: 'all' },
                { label: '待核查', value: 'pending' },
                { label: '已派单', value: 'dispatched' },
                { label: '已办结', value: 'done' }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
