import express from 'express'
import cors from 'cors'
import { randomUUID } from 'node:crypto'
import { createRequire } from 'node:module'
import process from 'node:process'
import { validateMovie, validatePartialMovie } from './validateMovie.js'

// require() resolves relative to this file (not the cwd) and lets
// Vercel's file tracer bundle the JSON with the function.
const require = createRequire(import.meta.url)
const movies = require('./data/movies.json')

const DEFAULT_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:4000',
  'http://localhost:5500',
  'http://localhost:1234'
]

// Extra origins (e.g. your deployed frontend) as a comma-separated list:
// ALLOWED_ORIGINS=https://my-front.vercel.app,https://example.com
const ACCEPTED_ORIGINS = [
  ...DEFAULT_ORIGINS,
  ...(process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean)
]

const app = express()
app.disable('x-powered-by')
app.use(express.json())

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || ACCEPTED_ORIGINS.includes(origin)) return callback(null, true)
    return callback(new Error('Not allowed by CORS'))
  }
}))

app.get('/', (req, res) => {
  res.json({ message: 'hello world!' })
})

app.get('/movies', (req, res) => {
  const { genre } = req.query
  if (!genre) return res.json(movies)

  const filteredMovies = movies.filter(movie =>
    movie.genre.some(g => g.toLowerCase() === genre.toLowerCase())
  )
  res.json(filteredMovies)
})

app.get('/movies/:id', (req, res) => {
  const movie = movies.find(movie => movie.id === req.params.id)
  if (!movie) return res.status(404).json({ message: 'Movie not found' })
  res.json(movie)
})

app.post('/movies', (req, res) => {
  const result = validateMovie(req.body)
  if (!result.success) return res.status(400).json({ error: result.error.issues })

  const newMovie = {
    id: randomUUID(),
    ...result.data
  }
  movies.push(newMovie)
  res.status(201).json(newMovie)
})

app.patch('/movies/:id', (req, res) => {
  const result = validatePartialMovie(req.body)
  if (!result.success) return res.status(400).json({ error: result.error.issues })

  const movieIndex = movies.findIndex(movie => movie.id === req.params.id)
  if (movieIndex === -1) return res.status(404).json({ message: 'Movie not found' })

  const updatedMovie = {
    ...movies[movieIndex],
    ...result.data
  }
  movies[movieIndex] = updatedMovie
  res.json(updatedMovie)
})

// On Vercel the exported app runs as a serverless function;
// locally (npm start / npm run dev) we start a regular server.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT ?? 3000
  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`)
  })
}

export default app
