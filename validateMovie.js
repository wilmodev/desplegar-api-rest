import z, { string } from 'zod'

// {
//   "id": "dcdd0fad-a94c-4810-8acc-5f108d3b18c3",
//   "title": "The Shawshank Redemption",
//   "year": 1994,
//   "director": "Frank Darabont",
//   "duration": 142,
//   "poster": "https://i.ebayimg.com/images/g/4goAAOSwMyBe7hnQ/s-l1200.webp",
//   "genre": ["Drama"],
//   "rate": 9.3
// }

const MovieSchema = z.object({
  title: z.string({
    invalid_type_error: 'Movie title must be a string',
    requered_error: 'Movie title is requeired'
  }),
  year: z.number().int().min(1900).max(2027),
  director: string().min(1),
  poster: z.string().url(),
  genre: z.array(z.enum(['Accion', 'comedia', 'documental', 'fantasía', 'drama', 'suspenso'])),
  rate: z.number().min(0).max(10),
  duration: z.number().positive()
})

export function validateMovie (movie) {
  return MovieSchema.safeParse(movie)
}

export function partialiValidateMovie (input) {
  return MovieSchema.partial().safeParse(input)
}
