/**
 * 图表分帧初始化队列。
 *
 * 首次切换页签时，一个页签里的全部图表会在同一次 patch 里同步创建
 * （echarts init + setOption 全量布局，3D 图还有 shader 编译），任务集中
 * 在一帧里执行就会明显卡顿。这里把每个图表的初始化排进队列，浏览器空闲时
 * 每批只执行预算时间内的一小部分，让「页面骨架与过渡动画先走、图表逐批跟上」。
 *
 * 用法：
 *   const cancel = scheduleChartTask(() => { ...init + render... })
 *   // 组件销毁时调用 cancel()（EChartMixin 已统一处理），防止销毁后还去创建图表
 */
const FRAME_BUDGET = 8
// 空闲回调的兜底时限：再忙也保证队列不至于一直饿着
const IDLE_TIMEOUT = 500
// 首批任务延迟起跑：给页面切换的过渡动画、进度条等 width 过渡（主线程动画）
// 让出最开始的时间窗，图表初始化不再压在它们的过渡过程中
const START_DELAY = 500

const tasks = []
let draining = false
let startTimer = null

// rIC 优先（浏览器空闲时执行，不与页面切换的过渡动画抢主线程），不支持时回退 rAF
const scheduleIdle = fn => {
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
        return window.requestIdleCallback(fn, { timeout: IDLE_TIMEOUT })
    }
    return requestAnimationFrame(fn)
}

function scheduleNext() {
    draining = true
    scheduleIdle(drain)
}

function drain() {
    draining = false
    if (!tasks.length) return
    const start = performance.now()
    // 每帧执行预算时间内的一批；单个任务本身不可中断，超预算也至少执行一个
    do {
        tasks.shift().run()
    } while (tasks.length && performance.now() - start < FRAME_BUDGET)
    if (tasks.length) {
        scheduleNext()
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
    if (!draining && startTimer == null) {
        // 首批延迟起跑：等页面切换的过渡动画（含进度条首帧生长）先走完
        draining = true
        startTimer = setTimeout(() => {
            startTimer = null
            scheduleNext()
        }, START_DELAY)
    }
    return () => {
        task.cancelled = true
    }
}
