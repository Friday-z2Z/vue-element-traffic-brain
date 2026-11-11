module.exports = {
    key: 'traffic-brain',
    sysTitle: '交通大脑',
    pickerOptions: {
        // 时间快捷设置
        shortcuts: [
            {
                text: '今天',
                onClick(picker) {
                    const end = new Date(
                        new Date(new Date().toLocaleDateString()).getTime() +
							24 * 60 * 60 * 1000 -
							1
                    )
                    const start = new Date(
                        new Date(new Date().toLocaleDateString()).getTime()
                    )
                    picker.$emit('pick', [start, end])
                }
            },
            {
                text: '最近一周',
                onClick(picker) {
                    const end = new Date(
                        new Date(new Date().toLocaleDateString()).getTime() +
							24 * 60 * 60 * 1000 -
							1
                    )
                    const start = new Date()
                    start.setTime(end - 3600 * 1000 * 24 * 7 + 1)
                    picker.$emit('pick', [start, end])
                }
            },
            {
                text: '最近一个月',
                onClick(picker) {
                    const end = new Date(
                        new Date(new Date().toLocaleDateString()).getTime() +
							24 * 60 * 60 * 1000 -
							1
                    )
                    const start = new Date()
                    start.setTime(end - 3600 * 1000 * 24 * 30 + 1)
                    picker.$emit('pick', [start, end])
                }
            },
            {
                text: '最近三个月',
                onClick(picker) {
                    const end = new Date(
                        new Date(new Date().toLocaleDateString()).getTime() +
							24 * 60 * 60 * 1000 -
							1
                    )
                    const start = new Date()
                    start.setTime(end - 3600 * 1000 * 24 * 90 + 1)
                    picker.$emit('pick', [start, end])
                }
            }
        ]
    }
}
