import express from 'express'
import { createRequire } from 'node:module'
import { validateMovie, partialiValidateMovie } from './validateMovie.js'
import cors from 'cors'
import process from 'node:process'
const app = express()
// require() resolves relative to this file (not the cwd) and lets
// Vercel's file tracer bundle the JSON with the function.
const require = createRequire(import.meta.url)
const movies = require('./data/movies.json')
app.disable('x-powered-by')

app.use(express.json())

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true)
    const ACEPTTED_ORIGINS = [
      'http://localhost:3000',
      'http://localhost:4000',
      'http://localhost:5500',
      'http://localhost:1234'
    ]
    if (ACEPTTED_ORIGINS.includes(origin)) return callback(null, true)
    if (!origin) return callback(null, true)
    else return callback(new Error('Not allowed by CORS'))
  }
}))

app.post('/movies', async (req, res) => {
  const { error, data } = validateMovie(req.body)
  if (error) return res.status(400).json({ error: JSON.parse(error.message) })
  const newMovie = {
    id: crypto.randomUUID(),
    ...data
  }
  movies.push(newMovie)
  res.json(newMovie)
})

app.patch('/movies/:id', async (req, res) => {
  const { error, data } = partialiValidateMovie(req.body)
  const { id } = req.params
  if (error) return res.status(400).json({ error: JSON.parse(error.message) })

  const movieIndex = movies.findIndex(movie => movie.id === id)
  if (movieIndex === -1) return res.status(400).json({ error: JSON.parse(error.message) })
  const updatedMovie = {
    ...movies[movieIndex],
    ...data
  }

  movies.push(updatedMovie)
  res.json(updatedMovie)
})

app.get('/', (req, res) => {
  res.json({ message: 'hello world!' })
})

app.get('/movies', async (req, res) => {
  const genre = req.query.genre

  if (genre) {
    const filteredsMovies = movies.filter(movie => movie.genre.some(g => g.toLowerCase() === genre.toLowerCase()))
    res.json(filteredsMovies)
  } else res.json(movies)
})

app.get('/movies/:id', async (req, res) => {
  const { id } = req.params
  const movie = movies.find(movie => movie.id === id)
  res.json(movie)
})

const PORT = process.env.PORT ?? 3000

app.listen(PORT, () => {
  console.log('Server is running')
})

export default app
