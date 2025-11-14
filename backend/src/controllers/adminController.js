const pool = require('../config/db')

const mapImages = (rows = []) =>
  rows.map((image) => ({
    id: image.id,
    caption: image.caption,
    order_index: image.order_index,
    url: `data:${image.mime_type};base64,${image.image_data.toString('base64')}`
  }))

const toNull = (value) => (value === undefined || value === '' ? null : value)

const fetchProjectImages = async (projectId) => {
  const [imageRows] = await pool.execute(
    'SELECT id, mime_type, caption, order_index, image_data FROM project_images WHERE project_id = ? ORDER BY order_index ASC, id ASC',
    [projectId]
  )
  return mapImages(imageRows)
}

exports.getDashboardStats = async (req, res, next) => {
  try {
    const [[projects]] = await pool.execute('SELECT COUNT(*) AS totalProjects FROM projects')
    const [[posts]] = await pool.execute('SELECT COUNT(*) AS totalBlogPosts FROM blog_posts')
    const [[messages]] = await pool.execute('SELECT COUNT(*) AS unreadMessages FROM contact_messages WHERE is_read = ?', [0])
    const [[testimonials]] = await pool.execute('SELECT COUNT(*) AS totalTestimonials FROM testimonials')
    const [[visitors]] = await pool.execute('SELECT COUNT(*) AS totalVisitors FROM visitor_stats')

    res.json({
      success: true,
      data: {
        totalProjects: projects.totalProjects,
        totalBlogPosts: posts.totalBlogPosts,
        unreadMessages: messages.unreadMessages,
        totalTestimonials: testimonials.totalTestimonials,
        totalVisitors: visitors.totalVisitors
      }
    })
  } catch (error) {
    next(error)
  }
}

exports.createProject = async (req, res, next) => {
  try {
    console.log('[DEBUG] createProject - Received body:', JSON.stringify(req.body, null, 2))
    console.log('[DEBUG] createProject - Title type:', typeof req.body.title)
    console.log('[DEBUG] createProject - Title value:', req.body.title)

    const {
      title,
      description,
      short_description,
      image_url,
      project_url,
      github_url,
      technologies,
      category,
      featured,
      order_index
    } = req.body

    // معالجة العنوان بشكل أفضل
    let titleValue = ''
    if (title !== undefined && title !== null) {
      titleValue = String(title).trim()
    }

    console.log('[DEBUG] createProject - Processed title:', titleValue)

    if (!titleValue || titleValue.length === 0) {
      console.log('[ERROR] createProject - Title is empty or missing')
      return res.status(400).json({ success: false, message: 'عنوان المشروع مطلوب' })
    }

    const techValue = Array.isArray(technologies) ? JSON.stringify(technologies) : toNull(technologies)

    const [result] = await pool.execute(
      'INSERT INTO projects (title, description, short_description, image_url, project_url, github_url, technologies, category, featured, order_index) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        titleValue,
        toNull(description),
        toNull(short_description),
        toNull(image_url),
        toNull(project_url),
        toNull(github_url),
        techValue,
        toNull(category),
        featured ? 1 : 0,
        order_index || 0
      ]
    )

    const [rows] = await pool.execute('SELECT * FROM projects WHERE id = ?', [result.insertId])
    const project = rows[0]
    project.technologies = project.technologies ? JSON.parse(project.technologies) : []
    project.images = await fetchProjectImages(project.id)

    res.status(201).json({ success: true, data: project })
  } catch (error) {
    next(error)
  }
}

exports.updateProject = async (req, res, next) => {
  try {
    const { id } = req.params
    const fields = req.body

    const [existingRows] = await pool.execute('SELECT * FROM projects WHERE id = ?', [id])
    if (!existingRows.length) {
      return res.status(404).json({ success: false, message: 'المشروع غير موجود' })
    }

    const project = existingRows[0]
    const updated = {
      ...project,
      ...fields,
      title: typeof fields.title === 'string' ? fields.title.trim() || project.title : project.title
    }
    const techValue = Array.isArray(updated.technologies)
      ? JSON.stringify(updated.technologies)
      : toNull(updated.technologies)

    await pool.execute(
      'UPDATE projects SET title = ?, description = ?, short_description = ?, image_url = ?, project_url = ?, github_url = ?, technologies = ?, category = ?, featured = ?, order_index = ? WHERE id = ?',
      [
        updated.title,
        toNull(updated.description),
        toNull(updated.short_description),
        toNull(updated.image_url),
        toNull(updated.project_url),
        toNull(updated.github_url),
        techValue,
        toNull(updated.category),
        updated.featured ? 1 : 0,
        updated.order_index || 0,
        id
      ]
    )

    const [rows] = await pool.execute('SELECT * FROM projects WHERE id = ?', [id])
    const responseProject = rows[0]
    responseProject.technologies = responseProject.technologies ? JSON.parse(responseProject.technologies) : []
    responseProject.images = await fetchProjectImages(responseProject.id)

    res.json({ success: true, data: responseProject })
  } catch (error) {
    next(error)
  }
}

exports.deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params
    await pool.execute('DELETE FROM projects WHERE id = ?', [id])
    res.json({ success: true, message: 'تم حذف المشروع' })
  } catch (error) {
    next(error)
  }
}

exports.createBlogPost = async (req, res, next) => {
  try {
    const { title, slug, content, excerpt, featured_image, published } = req.body
    const authorId = req.user.id

    const [result] = await pool.execute(
      'INSERT INTO blog_posts (title, slug, content, excerpt, featured_image, author_id, published) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, slug, content, excerpt || null, featured_image || null, authorId, published ? 1 : 0]
    )

    const [rows] = await pool.execute('SELECT * FROM blog_posts WHERE id = ?', [result.insertId])
    res.status(201).json({ success: true, data: rows[0] })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'هذا الـ slug مستخدم بالفعل' })
    }
    next(error)
  }
}

exports.updateBlogPost = async (req, res, next) => {
  try {
    const { id } = req.params
    const fields = req.body

    const [existing] = await pool.execute('SELECT * FROM blog_posts WHERE id = ?', [id])
    if (!existing.length) {
      return res.status(404).json({ success: false, message: 'المقال غير موجود' })
    }

    const updated = { ...existing[0], ...fields }

    await pool.execute(
      'UPDATE blog_posts SET title = ?, slug = ?, content = ?, excerpt = ?, featured_image = ?, published = ? WHERE id = ?',
      [
        updated.title,
        updated.slug,
        updated.content,
        updated.excerpt,
        updated.featured_image,
        updated.published ? 1 : 0,
        id
      ]
    )

    const [rows] = await pool.execute('SELECT * FROM blog_posts WHERE id = ?', [id])
    res.json({ success: true, data: rows[0] })
  } catch (error) {
    next(error)
  }
}

exports.deleteBlogPost = async (req, res, next) => {
  try {
    const { id } = req.params
    await pool.execute('DELETE FROM blog_posts WHERE id = ?', [id])
    res.json({ success: true, message: 'تم حذف المقال' })
  } catch (error) {
    next(error)
  }
}

// Services CRUD for Admin
exports.createService = async (req, res, next) => {
  try {
    const { title, description, icon, price_range, featured, order_index } = req.body

    const [result] = await pool.execute(
      'INSERT INTO services (title, description, icon, price_range, featured, order_index) VALUES (?, ?, ?, ?, ?, ?)',
      [title, description || null, icon || null, price_range || null, featured ? 1 : 0, order_index || 0]
    )

    const [rows] = await pool.execute('SELECT * FROM services WHERE id = ?', [result.insertId])
    res.status(201).json({ success: true, data: rows[0] })
  } catch (error) {
    next(error)
  }
}

exports.updateService = async (req, res, next) => {
  try {
    const { id } = req.params
    const fields = req.body

    const [existing] = await pool.execute('SELECT * FROM services WHERE id = ?', [id])
    if (!existing.length) return res.status(404).json({ success: false, message: 'الخدمة غير موجودة' })

    const updated = { ...existing[0], ...fields }

    await pool.execute(
      'UPDATE services SET title = ?, description = ?, icon = ?, price_range = ?, featured = ?, order_index = ? WHERE id = ?',
      [
        updated.title,
        updated.description || null,
        updated.icon || null,
        updated.price_range || null,
        updated.featured ? 1 : 0,
        updated.order_index || 0,
        id
      ]
    )

    const [rows] = await pool.execute('SELECT * FROM services WHERE id = ?', [id])
    res.json({ success: true, data: rows[0] })
  } catch (error) {
    next(error)
  }
}

exports.deleteService = async (req, res, next) => {
  try {
    const { id } = req.params
    await pool.execute('DELETE FROM services WHERE id = ?', [id])
    res.json({ success: true, message: 'تم حذف الخدمة' })
  } catch (error) {
    next(error)
  }
}

// Skills CRUD for Admin
exports.createSkill = async (req, res, next) => {
  try {
    const { name, category, proficiency, icon, order_index } = req.body
    const [result] = await pool.execute(
      'INSERT INTO skills (name, category, proficiency, icon, order_index) VALUES (?, ?, ?, ?, ?)',
      [name, category || null, proficiency || 0, icon || null, order_index || 0]
    )
    const [rows] = await pool.execute('SELECT * FROM skills WHERE id = ?', [result.insertId])
    res.status(201).json({ success: true, data: rows[0] })
  } catch (error) {
    next(error)
  }
}

exports.updateSkill = async (req, res, next) => {
  try {
    const { id } = req.params
    const fields = req.body
    const [existing] = await pool.execute('SELECT * FROM skills WHERE id = ?', [id])
    if (!existing.length) return res.status(404).json({ success: false, message: 'المهارة غير موجودة' })

    const updated = { ...existing[0], ...fields }

    await pool.execute(
      'UPDATE skills SET name = ?, category = ?, proficiency = ?, icon = ?, order_index = ? WHERE id = ?',
      [updated.name, updated.category || null, updated.proficiency || 0, updated.icon || null, updated.order_index || 0, id]
    )

    const [rows] = await pool.execute('SELECT * FROM skills WHERE id = ?', [id])
    res.json({ success: true, data: rows[0] })
  } catch (error) {
    next(error)
  }
}

exports.deleteSkill = async (req, res, next) => {
  try {
    const { id } = req.params
    await pool.execute('DELETE FROM skills WHERE id = ?', [id])
    res.json({ success: true, message: 'تم حذف المهارة' })
  } catch (error) {
    next(error)
  }
}

exports.getMessages = async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM contact_messages ORDER BY created_at DESC')
    res.json({ success: true, data: rows })
  } catch (error) {
    next(error)
  }
}

exports.markMessageRead = async (req, res, next) => {
  try {
    const { id } = req.params
    await pool.execute('UPDATE contact_messages SET is_read = ? WHERE id = ?', [1, id])
    res.json({ success: true, message: 'تم تحديث حالة الرسالة' })
  } catch (error) {
    next(error)
  }
}

exports.updateSettings = async (req, res, next) => {
  try {
    console.log('[DEBUG] updateSettings - Received body:', JSON.stringify(req.body, null, 2))
    
    const settings = req.body

    if (!settings || typeof settings !== 'object') {
      console.log('[ERROR] updateSettings - Invalid settings object')
      return res.status(400).json({ success: false, message: 'بيانات الإعدادات غير صحيحة' })
    }

    const keys = Object.keys(settings)
    console.log('[DEBUG] updateSettings - Keys to update:', keys)

    for (const key of keys) {
      const value = settings[key]
      console.log(`[DEBUG] updateSettings - Updating ${key} = ${value} (type: ${typeof value})`)
      
      await pool.execute(
        'INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = CURRENT_TIMESTAMP',
        [key, value || '']
      )
    }

    const [rows] = await pool.execute('SELECT setting_key, setting_value FROM site_settings')
    console.log('[DEBUG] updateSettings - Retrieved from DB:', rows)
    
    const newSettings = rows.reduce((acc, row) => {
      acc[row.setting_key] = row.setting_value
      return acc
    }, {})

    console.log('[DEBUG] updateSettings - Final settings object:', newSettings)

    res.json({ success: true, data: newSettings })
  } catch (error) {
    console.error('[ERROR] updateSettings - Error:', error)
    next(error)
  }
}

exports.uploadProjectImages = async (req, res, next) => {
  try {
    const { id } = req.params
    const files = req.files || []

    console.log('[DEBUG] uploadProjectImages - Project ID:', id)
    console.log('[DEBUG] uploadProjectImages - Files count:', files.length)
    console.log('[DEBUG] uploadProjectImages - Files:', files.map(f => ({ name: f.originalname, size: f.size, mimetype: f.mimetype })))

    if (!files.length) {
      return res.status(400).json({ success: false, message: 'لم يتم رفع أي صور.' })
    }

    const [existing] = await pool.execute('SELECT id FROM projects WHERE id = ?', [id])
    if (!existing.length) {
      return res.status(404).json({ success: false, message: 'المشروع غير موجود.' })
    }

    const captionPayload = req.body?.captions ? JSON.parse(req.body.captions) : {}

    // رفع الصور واحدة تلو الأخرى لتجنب مشاكل الاتصال
    const uploadedImages = []
    const MAX_MB = parseInt(process.env.MAX_UPLOAD_SIZE_MB || '5', 10)
    for (let index = 0; index < files.length; index++) {
      const file = files[index]
      // فحص الحجم مسبقاً
      if (file.buffer && file.buffer.length > MAX_MB * 1024 * 1024) {
        console.warn('[WARN] uploadProjectImages - File too large, skipping:', file.originalname)
        uploadedImages.push({ index, success: false, error: 'File too large' })
        continue
      }
      const caption = captionPayload[file.originalname] || null
      
      console.log(`[DEBUG] uploadProjectImages - Inserting image ${index + 1}/${files.length}:`, { 
        project_id: id, 
        mimetype: file.mimetype, 
        size: file.buffer.length, 
        caption,
        sizeMB: (file.buffer.length / (1024 * 1024)).toFixed(2)
      })

      try {
        // حاول تحسين الصورة باستخدام sharp (إن كانت مثبتة)، وإن لم تكن فاستعمل الصورة كما هي
        let insertBuffer = file.buffer
        let insertMime = file.mimetype
        try {
          // تحوّل require إلى داخلي حتى لا يفشل الخادم إذا لم يُثبت sharp
          const sharp = require('sharp')
          // إعادة تحجيم وتحويل إلى webp للحصول على حجم أصغر وأداء أفضل
          const optimized = await sharp(file.buffer)
            .resize({ width: 1600, withoutEnlargement: true })
            .webp({ quality: 80 })
            .toBuffer()
          if (optimized && optimized.length > 0) {
            insertBuffer = optimized
            insertMime = 'image/webp'
          }
        } catch (optErr) {
          // لا تفشل العملية إذا لم يكن sharp متوفرًا
          if (optErr.code !== 'MODULE_NOT_FOUND') {
            console.warn('[WARN] Image optimization failed, continuing with original file:', optErr.message)
          }
        }
        // استخدام connection منفصل لكل صورة لضمان الاستقرار
        const connection = await pool.getConnection()
        try {
          // محاولة تعيين max_allowed_packet لهذا الاتصال إن أمكن.
          // بعض مضيفي MySQL يجعلون هذه القيمة للقراءة فقط عند الجلسة،
          // لذا نتجاهل الفشل هنا ونستمر في محاولة إدراج الصورة.
          try {
            await connection.query('SET SESSION max_allowed_packet = 16777216') // 16 MB
          } catch (setErr) {
            console.warn('[WARN] uploadProjectImages - Could not set session max_allowed_packet, continuing:', setErr.message)
          }

          await connection.execute(
            'INSERT INTO project_images (project_id, image_data, mime_type, caption, order_index) VALUES (?, ?, ?, ?, ?)',
            [id, insertBuffer, insertMime, caption, index]
          )
          
          console.log(`[DEBUG] uploadProjectImages - Image ${index + 1} uploaded successfully`)
          uploadedImages.push({ index, success: true })
        } finally {
          connection.release()
        }
      } catch (imgError) {
        console.error(`[ERROR] uploadProjectImages - Failed to upload image ${index + 1}:`, imgError)
        uploadedImages.push({ index, success: false, error: imgError.message })
        // الاستمرار في رفع الصور الأخرى حتى لو فشلت واحدة
      }
    }

    // التحقق من نجاح رفع جميع الصور
    const failedUploads = uploadedImages.filter(img => !img.success)
    if (failedUploads.length > 0) {
      console.warn(`[WARN] uploadProjectImages - ${failedUploads.length} images failed to upload`)
    }

    const images = await fetchProjectImages(id)
    console.log('[DEBUG] uploadProjectImages - Total images after upload:', images.length)

    if (failedUploads.length === files.length) {
      return res.status(500).json({ 
        success: false, 
        message: 'فشل رفع جميع الصور. قد يكون حجم الصور كبيراً جداً.' 
      })
    }

    res.status(201).json({ 
      success: true, 
      data: images,
      uploaded: uploadedImages.filter(img => img.success).length,
      failed: failedUploads.length
    })
  } catch (error) {
    console.error('[ERROR] uploadProjectImages - Error:', error)
    next(error)
  }
}

exports.deleteProjectImage = async (req, res, next) => {
  try {
    const { id, imageId } = req.params

    await pool.execute('DELETE FROM project_images WHERE project_id = ? AND id = ?', [id, imageId])

    const images = await fetchProjectImages(id)

    res.json({ success: true, data: images })
  } catch (error) {
    next(error)
  }
}
