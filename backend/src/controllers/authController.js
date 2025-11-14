const pool = require('../config/db')
const { comparePassword } = require('../utils/password')
const { generateToken } = require('../utils/token')

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'البريد الإلكتروني وكلمة المرور مطلوبان' })
    }

    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email])

    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'بيانات الدخول غير صحيحة' })
    }

    const user = rows[0]
    const isMatch = await comparePassword(password, user.password)

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'بيانات الدخول غير صحيحة' })
    }

    const token = generateToken(user)

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    next(error)
  }
}
