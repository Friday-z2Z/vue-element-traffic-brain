import Vue from 'vue'

// 甬智畅行左侧面板共享筛选状态：extra 下拉与区县市统计图联动
export const filterState = new Vue({
    data() {
        return { statType: '', stationDistrict: '' }
    }
})

export const statTypeOptions = [
    { label: '全部类型', value: '' },
    { label: '停车场', value: 'parking' },
    { label: '公交站', value: 'bus' },
    { label: '轨道站', value: 'rail' },
    { label: '公共自行车', value: 'bike' }
]
