const express = require('express')
const router = express.Router()
const adminController = require('../controllers/adminController')
const { authMiddleware } = require('../middleware/authMiddleware')
const multer = require('multer')

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 10
  }
})

router.use(authMiddleware)

router.get('/stats', adminController.getDashboardStats)

router.post('/projects', adminController.createProject)
router.put('/projects/:id', adminController.updateProject)
router.delete('/projects/:id', adminController.deleteProject)
router.post('/projects/:id/images', upload.array('images', 10), adminController.uploadProjectImages)
router.delete('/projects/:id/images/:imageId', adminController.deleteProjectImage)

router.post('/blog', adminController.createBlogPost)
router.put('/blog/:id', adminController.updateBlogPost)
router.delete('/blog/:id', adminController.deleteBlogPost)

// Services management
router.post('/services', adminController.createService)
router.put('/services/:id', adminController.updateService)
router.delete('/services/:id', adminController.deleteService)

// Skills management
router.post('/skills', adminController.createSkill)
router.put('/skills/:id', adminController.updateSkill)
router.delete('/skills/:id', adminController.deleteSkill)

router.get('/messages', adminController.getMessages)
router.patch('/messages/:id/read', adminController.markMessageRead)

router.put('/settings', adminController.updateSettings)

module.exports = router
