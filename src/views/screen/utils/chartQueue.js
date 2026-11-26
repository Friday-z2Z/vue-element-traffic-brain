/**
 * 图表分帧初始化队列。
 *
 * 首次切换页签时，一个页签里的全部图表会在同一次 patch 里同步创建
 * （echarts init + setOption 全量布局，3D 图还有 shader 编译），任务集中
 * 在一帧里执行就会明显卡顿。这里把每个图表的初始化排进队列，
 * 每帧只执行预算时间内的一批，让「页签骨架先画出来、图表逐帧跟上」。
 *
 * 用法：
 *   const cancel = scheduleChartTask(() => { ...init + render... })
 *   // 组件销毁时调用 cancel()（EChartMixin 已统一处理），防止销毁后还去创建图表
 */
const FRAME_BUDGET = 10

const tasks = []
let draining = false

function drain() {
    draining = false
    if (!tasks.length) return
    const start = performance.now()
    // 每帧执行预算时间内的一批；单个任务本身不可中断，超预算也至少执行一个
    do {
        tasks.shift().run()
    } while (tasks.length && performance.now() - start < FRAME_BUDGET)
    if (tasks.length) {
        draining = true
        requestAnimationFrame(drain)
    }
}

/**
 * 把一个图表初始化任务排进队列。
 * @param {Function} fn 初始化 + 渲染（任务执行时才真正创建图表）
 * @returns {Function} 取消函数
 */
export function scheduleChartTask(fn) {
    const task = {
        cancelled: false,
        run: () => {
            if (!task.cancelled) fn()
        }
    }
    tasks.push(task)
    if (!draining) {
        draining = true
        // 两层 rAF：先让当前帧把页面骨架绘制出去，再开始逐帧消耗队列
        requestAnimationFrame(() => requestAnimationFrame(drain))
    }
    return () => {
        task.cancelled = true
    }
}
