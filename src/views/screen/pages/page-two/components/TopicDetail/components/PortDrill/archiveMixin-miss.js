// 涉港集卡专题·详情视图档案加载混入：明细行点击进入详情后，按通用接口拉取单条档案（5.3）与档案子表（5.4），
// 九个详情视图（企业/停车场/堆场/车辆/人员/线路/堆场作业/提箱/预警）复用，避免各自维护同一套档案加载逻辑；
// 使用方需提供：
// - card / table / dataVersion：由所属弹窗传入（table 为弹窗分区 tables[].table 返回的表名）
// - kvMaps（computed）：{ 目标字段: { 字段名: 档案 kv 标签 } }，档案 kv 按标签匹配覆盖统计卡/档案栅格字段
// - childTables（computed）：[{ target: 列表字段名, columns: 列名字段名 }]，与档案 tables 引用顺序一一对应；
//   子表列名走子表定义接口（columns 顺序即 cells 列序，行数据为 {id, cells} 原始结构），
//   无对应子表引用或请求失败时列表保持空态；详情中的趋势图表无数据接口，仅显示空态
import { getContainerCardRowArchive, getContainerCardRowChildRows, getContainerChildTableDefinition } from '@/api/screen/port-container-miss'
import { mapKv } from './shared-miss'

export default {
    props: {
        // 档案对应明细行（rows 接口返回行对象，含行 id）
        record: { type: Object, required: true },
        // 卡片标识：enterprises/vehicles/practitioners/supply-demand/pickup-efficiency/safety-warnings
        card: { type: String, default: '' },
        // 明细表名（弹窗分区 tables[].table）
        table: { type: String, default: '' },
        // 总览返回的 meta.dataVersion，档案请求原样回传
        dataVersion: { type: String, default: '' }
    },
    mounted() {
        this.loadArchive()
    },
    methods: {
        // 单条档案（5.3）：kv 按标签覆盖统计卡/档案栅格字段；无档案（detail 不返回）字段保持空态
        loadArchive() {
            if (!this.card || !this.table || !this.record.id) return
            getContainerCardRowArchive(this.card, this.table, this.record.id, { dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') return
                const data = (res && res.data) || {}
                const detail = data.detail
                if (!detail) return
                const kvMaps = this.kvMaps || {}
                Object.keys(kvMaps).forEach(target => {
                    this[target] = mapKv(detail.kv, kvMaps[target])
                })
                // 档案子表（5.3）：按档案 tables 引用顺序与 childTables 配置对应拉取
                const tables = Array.isArray(detail.tables) ? detail.tables : []
                const childTables = this.childTables || []
                childTables.forEach((config, index) => {
                    const ref = tables[index]
                    if (ref && ref.table) this.loadChildRows(ref.table, config)
                })
            }).catch(() => {}) // 失败显示空态
        },
        // 档案子表（5.4）：page/pageSize 固定拉第一页 100 条（接口单页上限 100）；列名走子表定义接口
        loadChildRows(child, config) {
            getContainerChildTableDefinition(this.card, this.table, this.record.id, child, { dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') return
                const def = (res && res.data) || {}
                if (Array.isArray(def.columns) && def.columns.length) this[config.columns] = def.columns
            }).catch(() => {}) // 失败保持空列（空态）
            getContainerCardRowChildRows(this.card, this.table, this.record.id, child, { page: 1, pageSize: 100, dataVersion: this.dataVersion }).then(res => {
                if (res && res.meta && res.meta.dataState === 'NO_DATA') return
                const data = (res && res.data) || {}
                this[config.target] = Array.isArray(data.list) ? data.list : []
            }).catch(() => {}) // 失败显示空态
        }
    }
}
