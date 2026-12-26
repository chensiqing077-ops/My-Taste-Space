import books from './books/index.js'
import movies from './movies/index.js'
import music from './music/index.js'
import travel from './travel/index.js'
import { keys } from '../shared/schema.js'
export const modules = keys.map((id) => ({ books, movies, music, travel })[id])
