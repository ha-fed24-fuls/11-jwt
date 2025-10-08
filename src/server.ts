import express from 'express'
import type { Express, Request, RequestHandler, Response } from 'express'
import jwt from 'jsonwebtoken'

const app: Express = express()
const port: number = Number(process.env.PORT) || 1337
const jwtSecret: string = process.env.JWT_SECRET!

const logger: RequestHandler = (req, res, next) => {
	console.log(`${req.method}  ${req.url} `)
	next()
}

app.use('/', logger)
app.use(express.json())  // Express kan inte hantera BODY annars
app.use(express.static('./frontend/'))



interface MessageResponse {
	message: string;
}
interface LoginResponse {
	success: boolean;
	token?: string;
}
interface LoginBody {
	username: string;
	password: string;
}
interface User {
	userId: string;
	username: string;
	password: string;  // TODO: hasha lösenordet
}
interface JwtPayload {
	// vad vill vi ska ingå? vi kan välja vad vi vill...
	userId: string;
	exp: number;  // expiration date - hur många sekunder ska JWT vara giltig
}

app.get('/public', (req: Request, res: Response<MessageResponse>) => {
	res.send({ message: 'Welcome!' })
})

const users: User[] = [
	{ userId: 'qwertyui', username: 'kalle-anka', password: 'quack' }
]

app.post('/login', (req: Request<{}, {}, LoginBody>, res: Response<LoginResponse>) => {
	// TODO: validera att body matchar LoginBody
	// om body är felaktig, svara med statuskod 400
	const body: LoginBody = req.body

	// i en realistisk app skulle vi ha user info i en databas
	// Matchar username+password en befintlig användare?
	const maybeUser: User | undefined = users.find(u => u.username === body.username && u.password === body.password)
	if( !maybeUser ) {
		// det finns ingen matchande användare - 401 Unauthorized
		res.status(401).send({ success: false })
		return
	}

	const user: User = maybeUser


	// Skapa en JWT
	// "exp" utgår från "Unix time", 1970-01-01, lägg till Date.now()/1000
	// { expiresIn } är relativt till när den skapas, '15min'
	const now = Math.floor(Date.now() / 1000)
	const defaultExpiration: number = now + 15 * 60
	const payload: JwtPayload = { userId: user.userId, exp: defaultExpiration }
	const token: string = jwt.sign(payload, jwtSecret)

	res.send({ success: true, token: token })
})

app.get('/secret', (req: Request, res: Response) => {
	// hämta Authorization header ur req-objektet
	// kontrollera om token är giltig med verify
	// om giltig: svara med användarens data
	// annars: svara med 401 Unauthorized

	let authHeader: string | undefined = req.headers['authorization']
	if( !authHeader ) {
		res.status(401).send({ message: 'You must be logged in to view this resource!' })
		return
	}
	// exempel på header: "Bearer: gjikdtlmvlöglkdlkvkljlkfdmb"
	const token: string = authHeader.substring(8)

	console.log('Token: ', token)
	try {
		const payload: string | jwt.JwtPayload = jwt.verify(token, jwtSecret)
		const maybeUserId: string | undefined = (payload as JwtPayload)?.userId
		if( !maybeUserId ) {
			// JWT är korrupt - detta ska inte kunna hända
			res.status(401).send({ message: 'Bad JWT' })
			return
		}

		// Inte garanterat att vi hittar en user, den kan ha tagits bort
		const user: User | undefined = users.find(u => u.userId === maybeUserId)
		if( !user ) {
			res.status(404).send({ message: 'User does not exist.' })
			return
		}

		res.send({ message: `Welcome ${user.username}!` })

	} catch(error) {
		res.status(401).send({ message: 'Invalid JWT' })  // inte längre giltig, eller felaktig
		console.log((error as Error)?.message)
	}
})


app.listen(port, () => {
	console.log(`Server is listening on port ${port}...`)
})
