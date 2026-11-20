import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'

const origins = process.env.CORS_ORIGIN
const PORT = process.env.PORT

const app = express()

app.use(cors({
    origin: origins,
    credentials: true
}))

app.use(express.json())
app.use(cookieParser())

app.listen(PORT, () => {
    console.log(`---> API rodando na porta ${PORT}`)
})