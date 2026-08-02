import { useEffect, useRef, useState } from 'react'
import { MapPin, Search, Loader2, Navigation } from 'lucide-react'
import { searchLocations } from '../api'
import useDebouncedValue from '../hooks/useDebouncedValue'

export default function SearchBar({ onSelect, disabled }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const debounced = useDebouncedValue(query.trim())
  const boxRef = useRef(null)

  useEffect(() => {
    if (debounced.length < 2) {
      setResults([])
      setSearching(false)
      return
    }
    let cancelled = false
    setSearching(true)
    setError('')
    searchLocations(debounced)
      .then((data) => {
        if (!cancelled) {
          setResults(data.results || [])
          setOpen(true)
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e.message)
      })
      .finally(() => {
        if (!cancelled) setSearching(false)
      })
    return () => {
      cancelled = true
    }
  }, [debounced])

  useEffect(() => {
    function onClick(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  function choose(r) {
    setQuery('')
    setResults([])
    setOpen(false)
    onSelect(r)
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser')
      return
    }
    setError('')
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        onSelect({
          name: 'My Location',
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          country: null,
          admin1: null,
        }),
      () => setError('Could not access your location'),
    )
  }

  return (
    <div ref={boxRef} className="relative w-full">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-sky-500" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Search any city, state or country…"
          disabled={disabled}
          className="w-full rounded-full border border-sky-300 bg-white py-3.5 pl-12 pr-28 text-slate-900 placeholder-slate-400 shadow-sm outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-200 disabled:opacity-60"
        />
        <button
          type="button"
          onClick={useMyLocation}
          disabled={disabled}
          className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1.5 rounded-full bg-sky-500 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:opacity-60"
        >
          <Navigation className="h-4 w-4" />
          <span className="hidden sm:inline">My Location</span>
        </button>
      </div>

      {searching && (
        <div className="absolute right-2 top-1/2 mr-28 -translate-y-1/2">
          <Loader2 className="h-4 w-4 animate-spin text-sky-500" />
        </div>
      )}

      {error && (
        <p className="mt-2 px-2 text-sm text-rose-500">{error}</p>
      )}

      {open && (
        <ul className="absolute z-30 mt-2 max-h-80 w-full overflow-auto rounded-2xl border border-sky-200 bg-white shadow-2xl shadow-sky-900/10">
          {results.length === 0 ? (
            <li className="px-4 py-3 text-sm text-slate-500">No places found</li>
          ) : (
            results.map((r, i) => (
              <li key={`${r.name}-${r.latitude}-${i}`}>
                <button
                  type="button"
                  onClick={() => choose(r)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-sky-50"
                >
                  <MapPin className="h-4 w-4 shrink-0 text-sky-500" />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-slate-900">{r.name}</span>
                    <span className="block truncate text-xs text-slate-500">
                      {[r.admin1, r.admin2, r.country].filter(Boolean).join(', ') || 'Coordinates'}
                    </span>
                  </span>
                  {r.population != null && (
                    <span className="ml-auto shrink-0 text-xs text-slate-400">
                      {new Intl.NumberFormat('en').format(r.population)}
                    </span>
                  )}
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  )
}
