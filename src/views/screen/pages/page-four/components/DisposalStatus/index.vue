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
        },
        // 各状态条数（接口）：{ pending, dispatched, done }，为空时不显示数字
        counts: {
            type: Object,
            default: null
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
            // 有接口条数时与「全部 N」同格式带上数字，没有就保持纯文案
            const suffix = value => {
                if (!this.counts) return ''
                const n = this.counts[value]
                return n === undefined || n === null ? '' : ` ${n}`
            }
            return [
                { label: `全部 ${this.total}`, value: 'all' },
                { label: `待核查${suffix('pending')}`, value: 'pending' },
                { label: `已派单${suffix('dispatched')}`, value: 'dispatched' },
                { label: `已办结${suffix('done')}`, value: 'done' }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
