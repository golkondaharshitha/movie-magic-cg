export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between md:px-6">
        <p>&copy; 2026 Movie Magic. Telugu · Hindi · English · Tamil · Malayalam</p>
        <p>
          Movie data and posters from{' '}
          <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="text-foreground underline underline-offset-4">
            TMDB
          </a>
          . This product uses the TMDB API but is not endorsed or certified by TMDB.
        </p>
      </div>
    </footer>
  )
}
