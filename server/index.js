import { app } from './app.js'
import { tablolariKur } from './db.js'

await tablolariKur()
const port = Number(process.env.PORT || 3000)
app.listen(port, () => console.log(`KTÜ Yeşil İz: http://localhost:${port}`))
