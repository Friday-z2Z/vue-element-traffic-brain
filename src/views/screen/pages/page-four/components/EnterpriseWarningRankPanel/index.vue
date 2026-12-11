<template>
    <div class="enterprise-warning-rank">
        <el-scrollbar class="enterprise-warning-rank__scroll" wrap-class="scrollbar-wrapper">
            <div class="enterprise-warning-rank__list">
                <div
                    v-for="(item, index) in rows"
                    :key="index"
                    class="enterprise-warning-rank__row"
                    @click="$emit('view', item)"
                >
                    <span :class="['enterprise-warning-rank__rank', `is-top${index + 1}`]">
                        <span class="enterprise-warning-rank__rank-text">{{ String(index + 1).padStart(2, '0') }}</span>
                    </span>

                    <div class="enterprise-warning-rank__main">
                        <div class="enterprise-warning-rank__name">{{ item.name }}</div>
                        <div class="enterprise-warning-rank__meta">
                            <span class="enterprise-warning-rank__district">{{ item.district }}</span>
                            <span class="enterprise-warning-rank__dot">·</span>
                            <span class="enterprise-warning-rank__red">红码{{ item.red }}</span>
                            <span class="enterprise-warning-rank__dot">·</span>
                            <span class="enterprise-warning-rank__penalty">处罚 {{ item.penalty }}</span>
                        </div>
                    </div>

                    <strong class="enterprise-warning-rank__count">{{ item.count }}</strong>
                </div>
            </div>
        </el-scrollbar>

        <div class="enterprise-warning-rank__hint">
            点击地图区县或上方方块切换范围；行可点开企业档案
        </div>
    </div>
</template>

<script>
export default {
    name: 'EnterpriseWarningRankPanel',
    props: {
        // 当前区县（完整行政名），由地图联动传入
        district: {
            type: String,
            default: ''
        },
        // 接口数据：[{ rank, name, count }]，null/空数组表示无数据
        apiRows: {
            type: Array,
            default: null
        }
    },
    computed: {
        rows() {
            // 接口输出用 punish（处罚次数），模板列名是 penalty，这里做一次映射
            const list = (this.apiRows || []).map(item => ({
                ...item,
                penalty: item.penalty != null ? item.penalty : item.punish
            }))
            // 选中区县后只回显该区县的企业；district 为空表示全市
            const picked = shortName(this.district)
            const filtered = picked
                ? list.filter(item => shortName(item.district) === picked)
                : list
            return filtered.map((item, index) => ({ rank: index + 1, ...item }))
        }
    }
}

// 区县名归一化：「宁波市北仑区」「北仑区」「北仑」统一成「北仑」再比对
function shortName(value) {
    return String(value || '')
        .replace(/^宁波市/, '')
        .replace(/[区市县]$/, '')
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
