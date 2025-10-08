const publicButton = document.querySelector('#public-button')
const secretButton = document.querySelector('#secret-button')
const output = document.querySelector('#output')
const usernameInput = document.querySelector('#username')
const passwordInput = document.querySelector('#password')
const loginButton = document.querySelector('#login-button')

// Används vid alla framtida request
const KEY = 'demo-jwt'

// TODO: toggla CSS-klassen "hidden" så att login-formuläret visas om det inte finns någon JWT, och logout-formuläret annars.
// TODO: logga ut-knappen: 1) ta bort JWT ur localStorage, 2) uppdatera CSS-klasserna
// Ta bort med localStorage.removeItem(KEY)


publicButton.addEventListener('click', async () => {
	const response = await fetch('/public/')
	const data = await response.json()
	if( data ) {
		output.innerText = 'Data från server: ' + data?.message
	}
	else {
		output.innerText = 'Ingen data från GET /public'
	}
})

secretButton.addEventListener('click', async () => {
	const token = localStorage.getItem(KEY)
	const response = await fetch('/secret/', {
		headers: {
			'Authorization': `Bearer: ${token}`
		}
	})
	const data = await response.json()

	if( !data ) {
		output.innerText = 'Ingen data från GET /secret'
		return
	}

	// if( response.status === 404 ) <- för specifik hantering
	output.innerText = 'Hemlig data från server: ' + data.message
})

loginButton.addEventListener('click', async () => {
	const body = {
		username: usernameInput.value,
		password: passwordInput.value
	}

	console.log('About to fetch using body:', body)
	const response = await fetch('/login', {
		method: 'POST',
		body: JSON.stringify(body),
		headers: {
			'Content-Type': 'application/json'
		}
	})
	const data = await response.json()

	if( data.success ) {
		const jwt = data.token
		localStorage.setItem(KEY, jwt)
		output.innerText = 'JWT sparad i localStorage.'
	} else {
		output.innerText = 'Ingen JWT från server.'
	}
})