import jwt from 'jsonwebtoken'
import { AppError } from '../utils/errors.js'
export function requireAuth(req, _res, next) { try { const token = req.cookies?.session || req.headers.authorization?.replace(/^Bearer\s+/i, ''); if (!token) throw new Error(); req.user = jwt.verify(token, process.env.JWT_SECRET); next() } catch { next(new AppError('Autenticação necessária.', 401)) } }
