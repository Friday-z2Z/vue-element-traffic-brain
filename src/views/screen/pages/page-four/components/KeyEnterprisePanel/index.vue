<template>
    <div class="key-enterprise">
        <div class="key-enterprise__search">
            <el-input
                v-model="keyword"
                placeholder="搜索企业名称 / 法人"
                clearable
                @keyup.enter.native="handleSearch"
            />
            <el-button type="primary" @click="handleSearch">查询</el-button>
        </div>

        <el-scrollbar class="key-enterprise__scrollbar">
            <div class="key-enterprise__list">
                <div
                    v-for="item in filteredEnterprises"
                    :key="item.key"
                    class="key-enterprise__item"
                    @click="handleView(item)"
                >
                    <div class="key-enterprise__head">
                        <span class="key-enterprise__name">{{ item.name }}</span>
                        <span :class="['key-enterprise__code', `is-${item.tone}`]">{{ item.code }}</span>
                    </div>
                    <div class="key-enterprise__meta">
                        <span class="key-enterprise__meta-item">
                            <img :src="locationIcon" alt="">
                            {{ item.district }}
                        </span>
                        <span class="key-enterprise__meta-item">
                            <img :src="roadIcon" alt="">
                            {{ item.category }}
                        </span>
                        <span class="key-enterprise__meta-item">
                            <img :src="peopleIcon" alt="">
                            {{ item.people }}人
                        </span>
                    </div>
                </div>
            </div>
        </el-scrollbar>
    </div>
</template>

<script>
import locationIcon from '@/assets/page-four/location-icon.png'
import roadIcon from '@/assets/page-four/road-icon.png'
import peopleIcon from '@/assets/page-four/people-icon.png'

export default {
    name: 'KeyEnterprisePanel',
    props: {
        // 接口数据：[{ key, name, district, people, code, tone, enterpriseId }]，空数组表示无数据
        rows: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            locationIcon,
            roadIcon,
            peopleIcon,
            keyword: '',
            query: ''
        }
    },
    computed: {
        enterprises() {
            return this.rows || []
        },
        filteredEnterprises() {
            const keyword = this.query.trim()
            if (!keyword) return this.enterprises
            return this.enterprises.filter(item =>
                item.name.indexOf(keyword) !== -1 || item.district.indexOf(keyword) !== -1
            )
        }
    },
    methods: {
        handleSearch() {
            this.query = this.keyword
        },
        handleView(item) {
            this.$emit('view', item)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
