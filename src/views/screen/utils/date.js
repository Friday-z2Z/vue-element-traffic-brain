const pad = value => String(value).padStart(2, '0')

export function getCurrentYear() {
    return String(new Date().getFullYear())
}

export function getCurrentMonth() {
    const now = new Date()
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`
}

export function getCurrentDate() {
    const now = new Date()
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}
