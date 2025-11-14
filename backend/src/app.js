const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const compression = require('compression')
const pool = require('./config/db')
const morgan = require('morgan')
const bodyParser = require('body-parser')
const rateLimit = require('express-rate-limit')
const cookieParser = require('cookie-parser')
const errorHandler = require('./middleware/errorHandler')

const authRoutes = require('./routes/authRoutes')
const publicRoutes = require('./routes/publicRoutes')
const adminRoutes = require('./routes/adminRoutes')
const aiRoutes = require('./routes/aiRoutes')

const app = express()

const allowedOrigins = [process.env.CORS_ORIGIN || 'http://localhost:3000']

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true)
      } else {
        callback(new Error('Not allowed by CORS'))
      }
    },
    credentials: true
  })
)

// تحسين رؤوس الأمان مع تمكين HSTS، وتعطيل CSP الافتراضي هنا لتجنّب كسر بعض الـ inline scripts
app.use(
  helmet({
    contentSecurityPolicy: false,
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    }
  })
)
app.disable && app.disable('x-powered-by')
app.use(compression())
app.use(morgan('dev'))
app.use(bodyParser.json({ limit: '5mb' }))
app.use(bodyParser.urlencoded({ extended: true }))
app.use(cookieParser())

// Middleware للتشخيص - إزالة هذا في الإنتاج
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    if (req.method === 'POST' || req.method === 'PUT') {
      console.log(`[DEBUG] ${req.method} ${req.path} - Body:`, JSON.stringify(req.body, null, 2))
    }
    next()
  })
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'تم الوصول إلى الحد الأقصى من الطلبات. حاول لاحقاً.'
})

app.use('/api/', apiLimiter)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API تعمل بنجاح' })
})

// sitemap.xml - توليد بسيط من قواعد البيانات للمشاريع والمقالات
app.get('/sitemap.xml', async (req, res) => {
  try {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const rowsProjects = await pool.execute('SELECT id, updated_at FROM projects WHERE 1')
    const rowsPosts = await pool.execute('SELECT id, updated_at FROM blog_posts WHERE published = 1')

    const projects = (rowsProjects && rowsProjects[0]) || []
    const posts = (rowsPosts && rowsPosts[0]) || []

    const urls = []
    urls.push({ loc: siteUrl + '/', priority: '1.0' })
    projects.forEach((p) => urls.push({ loc: `${siteUrl}/projects/${p.id}`, lastmod: p.updated_at }))
    posts.forEach((p) => urls.push({ loc: `${siteUrl}/blog/${p.id}`, lastmod: p.updated_at }))

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => {
        return `  <url>\n    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${new Date(u.lastmod).toISOString()}</lastmod>` : ''}\n    <priority>${u.priority || '0.5'}</priority>\n  </url>`
      })
      .join('\n')}\n</urlset>`

    res.header('Content-Type', 'application/xml')
    res.set('Cache-Control', 'public, max-age=3600')
    return res.send(xml)
  } catch (err) {
    console.warn('[WARN] sitemap generation failed', err)
    return res.status(500).send('Failed to generate sitemap')
  }
})

// robots.txt
app.get('/robots.txt', (req, res) => {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const lines = ['User-agent: *', 'Disallow:', `Sitemap: ${siteUrl}/sitemap.xml`]
  res.header('Content-Type', 'text/plain')
  res.set('Cache-Control', 'public, max-age=86400')
  res.send(lines.join('\n'))
})

app.use('/api/auth', authRoutes)
app.use('/api', publicRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/ai', aiRoutes)

app.use(errorHandler)

module.exports = app
