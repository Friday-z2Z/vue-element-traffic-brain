<template>
    <div class="red-enterprise">
        <el-scrollbar class="red-enterprise__scrollbar">
            <div class="red-enterprise__list">
                <div v-for="item in enterprises" :key="item.key" class="red-enterprise__item">
                    <div class="red-enterprise__head">
                        <span class="red-enterprise__name">{{ item.name }}</span>
                        <span class="red-enterprise__code">红码</span>
                    </div>
                    <div class="red-enterprise__meta">
                        <span class="red-enterprise__meta-item">
                            <img :src="peopleIcon" alt="">
                            {{ item.reason }}
                        </span>
                        <span class="red-enterprise__meta-item is-danger">
                            <img :src="timeIcon" alt="">
                            滞留{{ item.days }}天
                        </span>
                    </div>
                </div>
            </div>
        </el-scrollbar>
    </div>
</template>

<script>
import peopleIcon from '@/assets/page-four/people-icon.png'
import timeIcon from '@/assets/page-four/time-icon.png'
import { redEnterprises } from './data'

export default {
    name: 'RedEnterprisePanel',
    data() {
        return {
            peopleIcon,
            timeIcon,
            enterprises: redEnterprises
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
