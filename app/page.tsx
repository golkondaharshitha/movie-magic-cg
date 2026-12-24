import { Hero } from '@/components/hero'
import { MovieBrowser } from '@/components/movie-browser'
import { getMovie, MOVIES, type Movie } from '@/lib/movies'

const FEATURED_IDS = [1145110, 1003596, 1494621, 656908, 1384528, 1504729]

export default function HomePage() {
  const featured = FEATURED_IDS.map(getMovie).filter((m): m is Movie => Boolean(m && m.status === 'now'))
  return (
    <main>
      {featured.length > 0 ? <Hero movies={featured} /> : null}
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <MovieBrowser movies={MOVIES} />
      </div>
    </main>
  )
}
