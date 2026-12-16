import { Link, useLocation } from 'react-router-dom'
import { useI18n } from '../contexts/I18nContext'

interface BreadcrumbItem {
  name: string
  path: string
}

const Breadcrumb = () => {
  const { t } = useI18n()
  const location = useLocation()
  const pathnames = location.pathname.split('/').filter(x => x)

  // 生成面包屑数据
  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    const breadcrumbs: BreadcrumbItem[] = [
      { name: t('a11y.home'), path: '/' }
    ]

    // 如果是根路径，只返回Home
    if (pathnames.length === 0) {
      return [{ name: t('a11y.home'), path: '/' }]
    }

    // 处理游戏详情页
    if (pathnames[0] === 'game' && pathnames.length === 2) {
      breadcrumbs.push({ name: t('a11y.games'), path: '/' })
      breadcrumbs.push({ name: t('a11y.gameDetails'), path: location.pathname })
      return breadcrumbs
    }

    // 处理法律页面
    if (pathnames[0] === 'privacy-policy') {
      breadcrumbs.push({ name: t('nav.privacy'), path: location.pathname })
      return breadcrumbs
    }

    if (pathnames[0] === 'terms-of-service') {
      breadcrumbs.push({ name: t('nav.terms'), path: location.pathname })
      return breadcrumbs
    }

    if (pathnames[0] === 'contact') {
      breadcrumbs.push({ name: t('nav.contact'), path: location.pathname })
      return breadcrumbs
    }

    return breadcrumbs
  }

  const breadcrumbs = generateBreadcrumbs()

  // 如果只有Home且在首页，不显示面包屑
  if (breadcrumbs.length === 1 && location.pathname === '/') {
    return null
  }

  return (
    <>
      {/* Breadcrumb Structured Data for SEO */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": breadcrumbs.map((item, index) => ({
            "@type": "ListItem",
            "position": index + 1,
            "name": item.name,
            "item": `https://games.misitebo.win${item.path}`
          }))
        })}
      </script>

      {/* Visual Breadcrumb */}
      <nav className="flex mb-6" aria-label={t('a11y.breadcrumb')}>
        <ol className="flex items-center space-x-2 text-sm">
          {breadcrumbs.map((breadcrumb, index) => {
            const isLast = index === breadcrumbs.length - 1

            return (
              <li key={index} className="flex items-center">
                {index > 0 && (
                  <i className="fas fa-chevron-right text-gray-400 mx-2 text-xs" aria-hidden="true"></i>
                )}

                {isLast ? (
                  <span className="text-gray-300 font-medium" aria-current="page">
                    {breadcrumb.name}
                  </span>
                ) : (
                  <Link
                    to={breadcrumb.path}
                    aria-label={index === 0 ? t('a11y.home') : undefined}
                    className="text-gray-400 hover:text-neon-blue transition-colors"
                  >
                    {index === 0 ? (
                      <i className="fas fa-home" aria-hidden="true"></i>
                    ) : (
                      <span>{breadcrumb.name}</span>
                    )}
                  </Link>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}

export default Breadcrumb
