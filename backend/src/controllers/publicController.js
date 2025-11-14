const pool = require('../config/db')

const mapImages = (rows = []) =>
  rows.map((image) => ({
    id: image.id,
    caption: image.caption,
    order_index: image.order_index,
    url: `data:${image.mime_type};base64,${image.image_data.toString('base64')}`
  }))

const attachImagesToProjects = async (projects) => {
  if (!projects.length) return projects

  const ids = projects.map((project) => project.id)
  const placeholders = ids.map(() => '?').join(',')
  const [imageRows] = await pool.execute(
    `SELECT id, project_id, mime_type, caption, order_index, image_data FROM project_images WHERE project_id IN (${placeholders}) ORDER BY order_index ASC, id ASC`,
    ids
  )

  console.log('[DEBUG] attachImagesToProjects - Projects count:', projects.length)
  console.log('[DEBUG] attachImagesToProjects - Images found:', imageRows.length)

  const grouped = imageRows.reduce((acc, image) => {
    acc[image.project_id] = acc[image.project_id] || []
    acc[image.project_id].push(image)
    return acc
  }, {})

  const result = projects.map((project) => {
    const images = mapImages(grouped[project.id] || [])
    if (images.length > 0) {
      console.log(`[DEBUG] attachImagesToProjects - Project ${project.id} (${project.title}) has ${images.length} images`)
    }
    return {
      ...project,
      images
    }
  })

  return result
}

exports.getSiteSettings = async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT setting_key, setting_value FROM site_settings')
    console.log('[DEBUG] getSiteSettings - Raw rows from DB:', rows)
    
    const settings = rows.reduce((acc, row) => {
      acc[row.setting_key] = row.setting_value
      return acc
    }, {})
    
    console.log('[DEBUG] getSiteSettings - Final settings object:', settings)

    res.json({ success: true, data: settings })
  } catch (error) {
    console.error('[ERROR] getSiteSettings - Error:', error)
    next(error)
  }
}

exports.getSkills = async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM skills ORDER BY order_index ASC, id DESC')
    res.json({ success: true, data: rows })
  } catch (error) {
    next(error)
  }
}

exports.getServices = async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM services ORDER BY featured DESC, order_index ASC')
    res.json({ success: true, data: rows })
  } catch (error) {
    next(error)
  }
}

exports.getProjects = async (req, res, next) => {
  try {
    const { featured } = req.query
    let query = 'SELECT * FROM projects'
    const params = []
    if (featured) {
      query += ' WHERE featured = ?'
      params.push(featured === 'true' ? 1 : 0)
    }
    query += ' ORDER BY featured DESC, order_index ASC, created_at DESC'

    const [rows] = await pool.execute(query, params)
    const formatted = rows.map((project) => ({
      ...project,
      technologies: project.technologies ? JSON.parse(project.technologies) : []
    }))

    const projectsWithImages = await attachImagesToProjects(formatted)

    res.json({ success: true, data: projectsWithImages })
  } catch (error) {
    next(error)
  }
}

exports.getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params
    const [rows] = await pool.execute('SELECT * FROM projects WHERE id = ?', [id])
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'المشروع غير موجود' })
    }
    const project = rows[0]
    project.technologies = project.technologies ? JSON.parse(project.technologies) : []
    const [imageRows] = await pool.execute(
      'SELECT id, mime_type, caption, order_index, image_data FROM project_images WHERE project_id = ? ORDER BY order_index ASC, id ASC',
      [id]
    )
    project.images = mapImages(imageRows)
    res.json({ success: true, data: project })
  } catch (error) {
    next(error)
  }
}

exports.getTestimonials = async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM testimonials ORDER BY featured DESC, order_index ASC')
    res.json({ success: true, data: rows })
  } catch (error) {
    next(error)
  }
}

exports.getBlogPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1
    const pageSize = parseInt(req.query.pageSize, 10) || 6
    const offset = (page - 1) * pageSize

    const [rows] = await pool.execute(
      'SELECT blog_posts.*, users.username AS author FROM blog_posts LEFT JOIN users ON blog_posts.author_id = users.id WHERE published = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [1, pageSize, offset]
    )

    const [[countRow]] = await pool.execute('SELECT COUNT(*) as total FROM blog_posts WHERE published = ?', [1])

    res.json({
      success: true,
      data: rows,
      pagination: {
        page,
        pageSize,
        total: countRow.total
      }
    })
  } catch (error) {
    next(error)
  }
}

exports.getBlogPostBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params
    const [rows] = await pool.execute(
      'SELECT blog_posts.*, users.username AS author FROM blog_posts LEFT JOIN users ON blog_posts.author_id = users.id WHERE slug = ? AND published = ? LIMIT 1',
      [slug, 1]
    )

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'المقال غير موجود' })
    }

    await pool.execute('UPDATE blog_posts SET views = views + 1 WHERE id = ?', [rows[0].id])

    res.json({ success: true, data: rows[0] })
  } catch (error) {
    next(error)
  }
}

exports.submitContactMessage = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'الرجاء تزويد الاسم والبريد والرسالة' })
    }

    await pool.execute(
      'INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
      [name, email, phone || null, subject || null, message]
    )

    res.json({ success: true, message: 'تم استلام رسالتك بنجاح' })
  } catch (error) {
    next(error)
  }
}
