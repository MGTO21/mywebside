const express = require('express')
const router = express.Router()
const publicController = require('../controllers/publicController')

router.get('/settings', publicController.getSiteSettings)
router.get('/skills', publicController.getSkills)
router.get('/services', publicController.getServices)
router.get('/projects', publicController.getProjects)
router.get('/projects/featured', (req, res, next) => {
  req.query.featured = 'true'
  return publicController.getProjects(req, res, next)
})
router.get('/projects/:id', publicController.getProjectById)
router.get('/testimonials', publicController.getTestimonials)
router.get('/blog', publicController.getBlogPosts)
router.get('/blog/:slug', publicController.getBlogPostBySlug)
router.post('/contact', publicController.submitContactMessage)

module.exports = router
