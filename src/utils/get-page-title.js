import defaultConfigs from '@/config'

const title = defaultConfigs.sysTitle || ''

export default function getPageTitle(pageTitle) {
    if (pageTitle) {
        return `${pageTitle}`
    }
    return `${title}`
}
