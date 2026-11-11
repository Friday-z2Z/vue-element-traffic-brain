const debounce = {
    inserted: (el, binding) => {
        // 没有绑定函数抛出错误
        if (typeof binding.value !== 'function') {
            // eslint-disable-next-line no-throw-literal
            throw 'debounce callback not a function'
        }

        let timer
        el.addEventListener('click', () => {
            if (timer) clearTimeout(timer)

            timer = setTimeout((_) => {
                binding.value()
            }, 1000)
        })
    }
}

export default debounce
