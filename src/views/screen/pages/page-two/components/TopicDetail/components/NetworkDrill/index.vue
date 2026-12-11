<template>
    <ScreenDialog
        :visible="visible"
        :title="dialogTitle"
        :subtitle="dialogSubtitle"
        :width="1080"
        @update:visible="$emit('update:visible', $event)"
    >
        <div v-if="model" class="network-drill">
            <!-- 二级下探：返回上级 + 当前记录说明（对应原型 secondaryLevel 头部） -->
            <div v-if="subModel" class="network-drill__subbar">
                <button type="button" class="network-drill__back" @click="backToTop">← 返回上级</button>
                <span class="network-drill__subtext">{{ subModel.sub }}</span>
            </div>

            <!-- 页签：仅企业 / 运单 / 运力三个模块有 -->
            <div v-if="tabs && !subModel" class="network-drill__tabs">
                <button
                    v-for="tab in tabs"
                    :key="tab.key"
                    type="button"
                    :class="['network-drill__tab', { 'is-on': tab.key === currentTabKey }]"
                    @click="activeTab = tab.key"
                >{{ tab.label }}</button>
            </div>

            <div class="network-drill__page">
                <section
                    v-for="block in viewBlocks"
                    :key="block.key"
                    :class="['network-drill__blk', block.full ? 'is-full' : 'is-half']"
                >
                    <header class="network-drill__blk-head">
                        <i class="network-drill__blk-bar" />
                        <h4 class="network-drill__blk-title">{{ block.panel.title }}</h4>
                        <span v-for="tag in block.panel.tags || []" :key="tag" class="network-drill__tag">{{ tag }}</span>
                        <span v-if="block.type === 'table'" class="network-drill__tag">共 {{ filteredRows(block).length }} 条</span>
                        <!-- 趋势图粒度切换（原型标题中的“可选择月份范围”） -->
                        <div v-if="block.type === 'chart' && block.panel.kind === 'trend'" class="network-drill__grains">
                            <button
                                v-for="label in grainLabels(block)"
                                :key="label"
                                type="button"
                                :class="['network-drill__grain', { 'is-on': label === grainOf(block) }]"
                                @click="setGrain(block, label)"
                            >{{ label }}</button>
                        </div>
                        <button
                            v-if="block.type === 'table' && block.exportable !== false"
                            type="button"
                            class="network-drill__exp"
                            @click="exportTable(block)"
                        >导出</button>
                    </header>

                    <!-- 统计块：固定 5 列（数量不足时按实际数量分列） -->
                    <div
                        v-if="block.type === 'stats'"
                        :class="['network-drill__stats', statsClass(block)]"
                    >
                        <div v-for="item in block.panel.items" :key="item.label" class="network-drill__stat">
                            <span class="network-drill__stat-label">{{ item.label }}</span>
                            <div class="network-drill__stat-value">{{ item.value }}<small>{{ item.unit }}</small></div>
                        </div>
                    </div>

                    <!-- 二级下探·档案块：指标 + 键值网格 -->
                    <template v-else-if="block.type === 'arch'">
                        <div
                            v-if="(block.panel.items || []).length"
                            :class="['network-drill__stats', statsClass(block)]"
                        >
                            <div v-for="item in block.panel.items" :key="item.label" class="network-drill__stat">
                                <span class="network-drill__stat-label">{{ item.label }}</span>
                                <div class="network-drill__stat-value">{{ item.value }}<small>{{ item.unit }}</small></div>
                            </div>
                        </div>
                        <dl
                            v-if="(block.panel.kv || []).length"
                            :class="['network-drill__kv', `network-drill__kv--${block.panel.kvCols}`]"
                        >
                            <div
                                v-for="item in block.panel.kv"
                                :key="item.k"
                                :class="['network-drill__kv-item', { 'is-wide': item.w === 2 }]"
                            >
                                <dt>{{ item.k }}</dt>
                                <dd>{{ item.v }}</dd>
                            </div>
                        </dl>
                    </template>

                    <!-- 图表块 -->
                    <template v-else-if="block.type === 'chart'">
                        <div v-if="legendItems(block).length" class="network-drill__legend">
                            <span v-for="item in legendItems(block)" :key="item.name">
                                <i :style="{ backgroundColor: item.color }" />{{ item.name }}
                            </span>
                        </div>
                        <NetworkDrillChart :panel="chartPanel(block)" :height="subModel ? 220 : 300" />
                    </template>

                    <!-- 明细表块 -->
                    <template v-else>
                        <div v-if="!block.plain" class="network-drill__flt">
                            <label>{{ keywordLabel(block) }}</label>
                            <input
                                class="network-drill__input"
                                placeholder="请输入关键词"
                                :value="keywordOf(block)"
                                @input="setKeyword(block, $event.target.value)"
                            >
                            <template v-for="(filter, index) in block.panel.filters || []">
                                <label :key="`label-${index}`">{{ filter.label }}</label>
                                <input
                                    v-if="filter.type === 'search'"
                                    :key="`search-${index}`"
                                    class="network-drill__input"
                                    :placeholder="filter.placeholder || '请输入关键词'"
                                    :value="filterValue(block, filter, index)"
                                    @input="setFilter(block, filter, index, $event.target.value)"
                                >
                                <select
                                    v-else
                                    :key="`select-${index}`"
                                    class="network-drill__select"
                                    :value="filterValue(block, filter, index)"
                                    @change="setFilter(block, filter, index, $event.target.value)"
                                >
                                    <option v-for="option in filter.options || []" :key="option" :value="option">{{ option }}</option>
                                </select>
                            </template>
                        </div>

                        <div class="network-drill__tblwrap">
                            <table class="network-drill__tbl">
                                <thead>
                                    <tr>
                                        <th
                                            v-for="(col, index) in block.panel.cols"
                                            :key="col"
                                            :class="{ 'is-num': block.numCols[index] }"
                                        >{{ col }}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr
                                        v-for="item in rowsWithIndex(block)"
                                        :key="item.index"
                                        :class="{ 'is-clickable': canDrill(block) }"
                                        @click="openRow(block, item.index)"
                                    >
                                        <td
                                            v-for="(cell, colIndex) in item.row"
                                            :key="colIndex"
                                            :class="{ 'is-num': block.numCols[colIndex] }"
                                            :title="cell"
                                        >
                                            <span
                                                v-if="colIndex === block.panel.statusCol && isStatusCol(block)"
                                                :class="['network-drill__stg', tone(cell)]"
                                            >{{ cell }}</span>
                                            <template v-else>{{ cell }}</template>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                            <div v-if="!filteredRows(block).length" class="network-drill__empty">暂无匹配数据</div>
                        </div>
                    </template>
                </section>
            </div>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import NetworkDrillChart from './NetworkDrillChart'
import { DRILL_PALETTE } from './palette'
import drillData from './networkDrillData.json'
import subData from './drillSubData.json'

/**
 * 网络货运六个模块的明细弹窗（企业 / 车辆 / 驾驶员 / 运单 / 运力 / 监测预警）。
 * 内容取自交互原型 FDRILLS 配置（networkDrillData.json）：页签、统计块、
 * 图表、筛选、明细表、导出与原型的展示与操作保持一致。
 * 表格行可点击二级下探，二级页面内容取自 drillSubData.json（原型二级下探引擎产物）。
 */
export default {
    name: 'NetworkDrill',
    components: { ScreenDialog, NetworkDrillChart },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        // enterprise | vehicle | driver | waybill | capacity | warning
        topic: {
            type: String,
            default: ''
        },
        // 弹窗数据源：默认网络货运，其他专题（货运船舶）传入各自配置
        source: {
            type: Object,
            default: null
        },
        // 二级下探数据源标识：network | ship（对应 drillSubData.json 的键前缀）
        sourceKey: {
            type: String,
            default: 'network'
        },
        // 接口明细（OpenAPI Section）：传入后优先于内置 networkDrillData，按接口页签/图表/表格渲染
        section: {
            type: Object,
            default: null
        },
        // 页签明细：{ [sectionKey]: Section }，接口页签（s1/s2）对应的 section 数据
        tabSections: {
            type: Object,
            default: null
        }
    },
    data() {
        return {
            activeTab: '',
            grains: {},
            keywords: {},
            filterValues: {},
            // 趋势图按粒度解析后的缓存：保持同一对象引用，避免筛选手输时重复重绘图表
            chartCache: {},
            // 二级下探：当前记录键（空表示一级页面）
            subKey: '',
            subData
        }
    },
    computed: {
        model() {
            if (this.section) return this.sectionModel
            return (this.source || drillData)[this.topic] || null
        },
        // 接口 Section → 弹窗 model：页签 / 图表 / 表格按接口渲染；
        // 接口示例未下发表格行，缺行时用内置原型数据按标题补齐，避免空表
        sectionModel() {
            const section = this.section
            // 兜底原型数据与一级弹窗同源（网络货运 / 货运船舶各自的配置）
            const fallback = (this.source || drillData)[this.topic] || {}
            const tabs = section.tabs || []
            const fallbackTabs = fallback.modalTabs || []
            if (tabs.length) {
                return {
                    title: section.title || fallback.title,
                    modalTabs: tabs.map((tab, index) => {
                        const fbTab = fallbackTabs[index] || {}
                        return {
                            // 沿用原型页签 key，保证二级下探 drillSubData 键位一致
                            key: fbTab.key || tab.section,
                            label: tab.label,
                            panels: this.sectionPanels((this.tabSections || {})[tab.section], fbTab.panels || [])
                        }
                    })
                }
            }
            return {
                title: section.title || fallback.title,
                panels: this.sectionPanels(section, fallback.panels || [])
            }
        },
        subModel() {
            return this.subKey ? this.subData[this.subKey] || null : null
        },
        dialogTitle() {
            if (this.subModel) return this.subModel.title
            return this.model ? this.model.title : ''
        },
        dialogSubtitle() {
            return this.subModel ? this.subModel.sub : ''
        },
        // 一级页面为图表块布局，二级页面为档案 / 图表 / 明细块
        viewBlocks() {
            return this.subModel ? this.subBlocks : this.blocks
        },
        subBlocks() {
            const blocks = (this.subModel && this.subModel.blocks) || []
            return blocks.map((block, index) => {
                const key = `${this.subKey}|${index}`
                if (block.stats || block.kv) {
                    return {
                        key,
                        type: 'arch',
                        full: true,
                        panel: {
                            title: block.title,
                            tags: block.tags,
                            items: block.stats || [],
                            kv: block.kv || [],
                            kvCols: block.kvCols || 4
                        }
                    }
                }
                if (block.chart) {
                    return { key, type: 'chart', full: true, panel: { ...block.chart, title: block.title, tags: block.tags }}
                }
                const table = block.table || {}
                const panel = {
                    title: block.title || table.title,
                    cols: table.head || [],
                    rows: table.rows || [],
                    filters: [],
                    tags: block.tags
                }
                return {
                    key,
                    type: 'table',
                    full: true,
                    plain: true,
                    exportable: block.export !== false,
                    panel,
                    numCols: this.numericCols(panel)
                }
            })
        },
        tabs() {
            return this.model && this.model.modalTabs ? this.model.modalTabs : null
        },
        currentTabKey() {
            if (!this.tabs || !this.tabs.length) return ''
            return this.tabs.some(tab => tab.key === this.activeTab) ? this.activeTab : this.tabs[0].key
        },
        panels() {
            if (!this.model) return []
            if (this.tabs) {
                const tab = this.tabs.find(item => item.key === this.currentTabKey) || this.tabs[0]
                return tab.panels || []
            }
            return this.model.panels || []
        },
        // 布局复刻原型 fdBlocksOf：统计块在前，图表两列排布（落单补通栏），表格统一排最后
        blocks() {
            const stats = []
            const charts = []
            const tables = []
            this.panels.forEach((panel, index) => {
                const key = `${this.topic}|${this.currentTabKey}|${index}`
                if (panel.kind === 'stats') {
                    stats.push({ key, index, panel, type: 'stats', full: true })
                } else if (panel.kind === 'table') {
                    tables.push({ key, index, panel, type: 'table', full: true, numCols: this.numericCols(panel) })
                } else {
                    charts.push({ key, index, panel, type: 'chart', full: false })
                }
            })
            // 连续奇数个半宽图表时，最后一个自动通栏
            let column = 1
            let pending = -1
            charts.forEach((block, index) => {
                if (column === 1) {
                    column = 2
                    pending = index
                } else {
                    column = 1
                    pending = -1
                }
            })
            if (column === 2 && pending >= 0) charts[pending].full = true
            return [...stats, ...charts, ...tables]
        }
    },
    watch: {
        topic() {
            this.activeTab = ''
            this.subKey = ''
        },
        // 每次打开都从第一个页签开始
        visible(value) {
            if (value) {
                this.activeTab = ''
                this.subKey = ''
            }
        },
        // 切换页签回到一级页面
        currentTabKey() {
            this.subKey = ''
        },
        // 下探 / 返回后回到正文顶部（弹窗正文独立滚动）
        subKey() {
            this.$nextTick(this.scrollBodyTop)
        }
    },
    methods: {
        // 接口 Section → 面板列表：统计块 + 明细表 + 图表（顺序由 blocks 统一重排）
        sectionPanels(section, fallbackPanels = []) {
            const sec = section || {}
            const panels = []
            const stats = Array.isArray(sec.stats) ? sec.stats : []
            if (stats.length) {
                // stats 兼容两种下发：直接 [{ label, value, unit }] 或 [{ items: [...], title, tags }]
                const first = stats[0] || {}
                panels.push({
                    kind: 'stats',
                    title: first.title || sec.title,
                    tags: first.tags,
                    items: first.items ? first.items : stats
                })
            }
            const fallbackTables = fallbackPanels.filter(panel => panel.kind === 'table')
            ;(sec.tables || []).forEach((table, index) => {
                const fallback = fallbackTables.find(panel => panel.title === table.title) || fallbackTables[index] || {}
                panels.push({
                    kind: 'table',
                    title: table.title || fallback.title || '',
                    cols: table.columns || fallback.cols || [],
                    rows: table.rows || fallback.rows || [],
                    filters: table.filters || [],
                    statusCol: fallback.statusCol,
                    drill: fallback.drill
                })
            })
            ;(sec.charts || []).forEach(chart => panels.push({ ...chart }))
            return panels
        },
        // ── 二级下探 ─────────────────────────────────────────
        scrollBodyTop() {
            const root = this.$el
            const body = root && root.querySelector ? root.querySelector('.screen-dialog__body') : null
            if (body) body.scrollTop = 0
        }, rowsWithIndex(block) {
            const rows = block.panel.rows || []
            return this.filteredRows(block).map(row => ({ row, index: rows.indexOf(row) }))
        },
        // 一级明细表的行可下探，二级页面不再下探
        canDrill(block) {
            return !this.subModel && block.type === 'table' && block.panel.drill !== false && block.index !== undefined
        },
        openRow(block, rowIndex) {
            if (!this.canDrill(block)) return
            const key = `${this.sourceKey}|${this.topic}|${this.currentTabKey}|${block.index}|${rowIndex}`
            if (!this.subData[key]) return
            this.subKey = key
        },
        backToTop() {
            this.subKey = ''
        },
        // ── 统计块 ───────────────────────────────────────────
        // 原型固定 5 列，数量不足时按实际数量均分
        statsClass(block) {
            const count = Math.min((block.panel.items || []).length, 5)
            return `network-drill__stats--${count}`
        },
        // ── 图表 ─────────────────────────────────────────────
        grainLabels(block) {
            return Object.keys(block.panel.grains || {})
        },
        // 默认取 x 点数最多的粒度（与原型的自动选择一致）
        grainOf(block) {
            if (this.grains[block.key]) return this.grains[block.key]
            const labels = this.grainLabels(block)
            let best = labels[0] || ''
            let max = -1
            labels.forEach(label => {
                const grain = block.panel.grains[label] || {}
                const length = (grain.x || []).length
                if (length > max) {
                    max = length
                    best = label
                }
            })
            return best
        },
        setGrain(block, label) {
            this.$set(this.grains, block.key, label)
        },
        chartPanel(block) {
            const panel = block.panel
            if (panel.kind !== 'trend') return panel
            const grainLabel = this.grainOf(block)
            const key = `${block.key}|${grainLabel}`
            if (!this.chartCache[key]) {
                const grain = (panel.grains || {})[grainLabel] || {}
                this.chartCache[key] = { ...panel, kind: 'bar', x: grain.x || [], series: grain.series || [] }
            }
            return this.chartCache[key]
        },
        legendItems(block) {
            const series = this.chartPanel(block).series || []
            if (series.length <= 1) return []
            return series.map((item, index) => ({
                name: item.name,
                color: item.color || DRILL_PALETTE[index % DRILL_PALETTE.length]
            }))
        },
        // ── 表格 ─────────────────────────────────────────────
        numericCols(panel) {
            const rows = panel.rows || []
            const statusCol = typeof panel.statusCol === 'number' ? panel.statusCol : -1
            return (panel.cols || []).map((col, index) => {
                if (index === statusCol) return false
                return rows.length > 0 && rows.every(row => /^[-+]?[\d,]+(\.\d+)?%?$/.test(String(row[index] == null ? '' : row[index])))
            })
        },
        isStatusCol(block) {
            return typeof block.panel.statusCol === 'number'
        },
        tone(value) {
            const text = String(value == null ? '' : value)
            if (/逾期|违规|超载|异常|超时|不合格|停运|注销|吊销|离线|未达标/.test(text)) return 'is-bad'
            if (/整改|处置中|待处理|待办|预警|临期|即将|延迟|维护中/.test(text)) return 'is-warn'
            if (/正常|已办结|已完成|已处置|合规|达标|在线|通过/.test(text)) return 'is-ok'
            return 'is-gray'
        },
        keywordLabel(block) {
            return (block.panel.cols || [])[0] || '关键词'
        },
        keywordOf(block) {
            return this.keywords[block.key] || ''
        },
        setKeyword(block, value) {
            this.$set(this.keywords, block.key, value)
        },
        filterValue(block, filter, index) {
            const key = `${block.key}|${index}`
            if (this.filterValues[key] !== undefined) return this.filterValues[key]
            // 下拉默认选中第一项（原型为“全部 xx”）
            return filter.type === 'search' ? '' : (filter.options || [''])[0]
        },
        setFilter(block, filter, index, value) {
            this.$set(this.filterValues, `${block.key}|${index}`, value)
        },
        filteredRows(block) {
            const rows = block.panel.rows || []
            const filters = block.panel.filters || []
            const keyword = this.keywordOf(block).trim()
            return rows.filter(row => {
                if (keyword && String(row[0] == null ? '' : row[0]).indexOf(keyword) === -1) return false
                return filters.every((filter, index) => {
                    const value = this.filterValue(block, filter, index)
                    if (!value) return true
                    if (filter.type === 'search') {
                        return String(row[filter.col] == null ? '' : row[filter.col]).indexOf(value) !== -1
                    }
                    if (String(value).indexOf('全部') === 0) return true
                    return String(row[filter.col]) === String(value)
                })
            })
        },
        exportTable(block) {
            const rows = this.filteredRows(block)
            const escape = value => `"${String(value == null ? '' : value).replace(/"/g, '""')}"`
            const lines = [block.panel.cols, ...rows].map(row => row.map(escape).join(','))
            const blob = new Blob([`\ufeff${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = `${this.model.title}-${block.panel.title}.csv`
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)
            if (this.$message) this.$message.success('已导出当前明细')
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
