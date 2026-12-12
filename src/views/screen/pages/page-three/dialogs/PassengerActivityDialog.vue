<template>
    <div v-if="visible" class="activity-dialog-overlay">
        <div class="activity-dialog" role="dialog" aria-label="运行活跃度分析" aria-modal="true">
            <div class="activity-dialog__header">
                <strong>运行活跃度分析</strong>
                <button type="button" class="activity-dialog__close" aria-label="关闭" @click="$emit('update:visible', false)">×</button>
            </div>
            <div class="activity-dialog__body">
                <div class="activity-dialog__filters">
                    <span>出行方式</span>
                    <el-select v-model="selectedMode" size="mini" popper-class="screen-select-dropdown">
                        <el-option v-for="item in modes" :key="item.key" :label="item.name" :value="item.key" />
                    </el-select>
                    <template v-if="selectedMode === 'rail'">
                        <span>线路</span>
                        <el-select v-model="lineId" size="mini" popper-class="screen-select-dropdown">
                            <el-option label="全部线路" value="" />
                            <el-option v-for="item in routes" :key="item.routeId" :label="item.name" :value="String(item.routeId)" />
                        </el-select>
                    </template>
                    <el-button size="mini" @click="$emit('update:visible', false)">关闭</el-button>
                </div>
                <div v-if="error" class="activity-dialog__notice">活跃度数据加载失败，请重试。</div>
                <div v-loading="loading" class="activity-dialog__charts">
                    <section>
                        <h4>{{ selectedMode === 'rail' ? '开行列次数量趋势' : '近七天车辆活跃数趋势' }}</h4>
                        <PassengerActivityChart v-if="trend.length" :points="trend" type="bar" />
                        <div v-else class="activity-dialog__empty">暂无数据</div>
                    </section>
                    <section>
                        <h4>{{ selectedMode === 'rail' ? '各线路占比' : '各时段活跃情况' }}</h4>
                        <PassengerActivityChart v-if="secondary.length" :points="secondary" :type="selectedMode === 'rail' ? 'pie' : 'line'" :pie-unit="result.lineMetric === 'trains' ? '列' : '班'" />
                        <div v-else class="activity-dialog__empty">暂无数据</div>
                    </section>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { getPassengerActivity } from '@/api/screen/travel'
import PassengerActivityChart from './PassengerActivityChart'

export default {
    name: 'PassengerActivityDialog',
    components: { PassengerActivityChart },
    props: {
        visible: { type: Boolean, default: false },
        mode: { type: String, default: '' },
        modes: { type: Array, default: () => [] }
    },
    data() {
        return { selectedMode: '', lineId: '', result: {}, loading: false, error: false, requestId: 0 }
    },
    computed: {
        routes() { return this.result.routes || [] },
        trend() {
            const points = this.result.trend || []
            if (!points.length || !this.result.date) return []
            const values = new Map(points.map(p => [String(p.label), p.value]))
            const end = new Date(`${this.result.date}T00:00:00Z`)
            return Array.from({ length: 7 }, (_, index) => {
                const day = new Date(end.getTime() - (6 - index) * 86400000).toISOString().slice(0, 10)
                return { label: day.slice(5), value: values.has(day) ? values.get(day) : null }
            })
        },
        secondary() { return this.selectedMode === 'rail' ? (this.result.lines || []) : (this.result.hours || []) }
    },
    watch: {
        visible(value) {
            if (value) {
                this.lineId = ''
                this.selectedMode = this.modes.some(item => item.key === 'rail') ? 'rail' : (this.mode || (this.modes[0] && this.modes[0].key) || '')
                this.scheduleLoad()
            } else {
                this.requestId++
            }
        },
        selectedMode() { if (this.visible) { this.lineId = ''; this.scheduleLoad() } },
        lineId() { if (this.visible) this.scheduleLoad() }
    },
    mounted() {
        document.addEventListener('keydown', this.onKeydown)
    },
    beforeDestroy() {
        document.removeEventListener('keydown', this.onKeydown)
    },
    methods: {
        onKeydown(event) {
            if (this.visible && event.key === 'Escape') this.$emit('update:visible', false)
        },
        scheduleLoad() {
            if (this.loadQueued) return
            this.loadQueued = true
            this.$nextTick(() => {
                this.loadQueued = false
                if (this.visible) this.load()
            })
        },
        async load() {
            const id = ++this.requestId
            this.loading = true
            this.error = false
            this.result = {}
            try {
                const res = await getPassengerActivity({ mode: this.selectedMode, lineId: this.lineId || undefined })
                if (id === this.requestId) this.result = res.data || {}
            } catch (error) {
                if (id === this.requestId) this.error = true
            } finally {
                if (id === this.requestId) this.loading = false
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.activity-dialog-overlay { position: fixed; inset: 0; z-index: 3000; display: flex; justify-content: center; align-items: center; pointer-events: none; }
.activity-dialog { width: 780px; max-width: calc(100% - 32px); max-height: calc(100% - 32px); overflow-y: auto; border-radius: 10px; background: #fff; box-shadow: 0 14px 42px rgba(30, 65, 115, 0.25); pointer-events: auto; }
.activity-dialog__header { height: 42px; display: flex; align-items: center; justify-content: center; position: relative; border-bottom: 1px solid #e4eef9; color: #1b2438; font-size: 16px; }
.activity-dialog__close { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); width: 30px; height: 30px; padding: 0; display: flex; align-items: center; justify-content: center; border: 1px solid #cdddf0; border-radius: 5px; background: #fff; color: #7187a5; font-size: 20px; line-height: 1; cursor: pointer; }
.activity-dialog__close:hover { color: #2d87ff; border-color: #8bbcff; background: #f2f8ff; }
.activity-dialog__close:focus-visible { outline: 2px solid #2d87ff; outline-offset: 2px; }
.activity-dialog__body { padding: 10px 14px 12px; }
.activity-dialog__filters { display: flex; align-items: center; gap: 5px; padding: 5px; background: #f5f9ff; font-size: 12px; color: #263553; margin-bottom: 8px; }
.activity-dialog__filters .el-select { width: 220px; }
.activity-dialog__charts { display: flex; flex-direction: column; gap: 8px; }
.activity-dialog__charts section { min-width: 0; border: 1px solid #d8e8fa; border-radius: 6px; padding: 10px; }
.activity-dialog__charts h4 { margin: 0; font-size: 12px; color: #22304c; }
.activity-dialog__empty { height: 180px; display: flex; justify-content: center; align-items: center; color: #8aa0c0; font-size: 12px; }
.activity-dialog__notice { margin: 10px 0 0; color: #7187a5; font-size: 12px; }
</style>
