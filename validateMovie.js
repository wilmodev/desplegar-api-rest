import z from 'zod'

const GENRES = [
  'Action',
  'Adventure',
  'Animation',
  'Biography',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Fantasy',
  'Horror',
  'Romance',
  'Sci-Fi',
  'Thriller'
]

const MovieSchema = z.object({
  title: z.string({ error: 'Movie title must be a string' }).min(1, 'Movie title is required'),
  year: z.number().int().min(1900).max(2027),
  director: z.string().min(1),
  duration: z.number().int().positive(),
  poster: z.url(),
  genre: z.array(z.enum(GENRES)).min(1),
  rate: z.number().min(0).max(10)
})

export function validateMovie (input) {
  return MovieSchema.safeParse(input)
}

export function validatePartialMovie (input) {
  return MovieSchema.partial().safeParse(input)
}
