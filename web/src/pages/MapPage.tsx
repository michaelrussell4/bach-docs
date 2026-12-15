import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { Compass, MapPin } from 'lucide-react'
import { BACH_LOCATIONS, type LocationStop } from '../data/locations'

export function MapPage() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const [selected, setSelected] = useState<LocationStop>(
    BACH_LOCATIONS.find((l) => l.id === 'leipzig') || BACH_LOCATIONS[0]
  )

  useEffect(() => {
    const el = mapContainerRef.current
    if (!el || mapInstanceRef.current) return

    const map = L.map(el, {
      center: [51.6, 11.4],
      zoom: 6,
      scrollWheelZoom: false,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map)

    // Main chronological life-journey path
    const lifePath: L.LatLngExpression[] = BACH_LOCATIONS.filter((l) => !l.isPilgrimage).map((l) => [
      l.lat,
      l.lng,
    ])
    L.polyline(lifePath, {
      color: '#9b6a1f',
      weight: 3,
      opacity: 0.75,
    }).addTo(map)

    // Dashed 400 km winter walk Arnstadt -> Lubeck
    const arnstadt = BACH_LOCATIONS.find((l) => l.id === 'arnstadt')
    const luebeck = BACH_LOCATIONS.find((l) => l.id === 'luebeck')
    if (arnstadt && luebeck) {
      L.polyline(
        [
          [arnstadt.lat, arnstadt.lng],
          [luebeck.lat, luebeck.lng],
        ],
        {
          color: '#7a2626',
          weight: 3,
          dashArray: '8 8',
          opacity: 0.85,
        }
      ).addTo(map)
    }

    // Custom Baroque divIcon markers
    BACH_LOCATIONS.forEach((loc) => {
      const icon = L.divIcon({
        className: 'bach-map-pin',
        html: `<div style="width:28px;height:28px;border-radius:9999px;background:${
          loc.isPilgrimage ? '#7a2626' : '#9b6a1f'
        };color:#fff;border:2px solid #fff8eb;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:11px;box-shadow:0 3px 10px rgba(0,0,0,0.35);">${
          loc.order
        }</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      })

      const marker = L.marker([loc.lat, loc.lng], { icon }).addTo(map)
      marker.bindTooltip(`${loc.order}. ${loc.city} (${loc.years})`, { direction: 'top' })
      marker.on('click', () => {
        setSelected(loc)
      })
    })

    mapInstanceRef.current = map
    const rafId = requestAnimationFrame(() => map.invalidateSize({ animate: false }))
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ animate: false })
    })
    resizeObserver.observe(el)

    return () => {
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      map.remove()
      mapInstanceRef.current = null
    }
  }, [])

  const focusStop = (loc: LocationStop) => {
    setSelected(loc)
    mapInstanceRef.current?.flyTo([loc.lat, loc.lng], 8, { duration: 0.8 })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Interactive Map of Bach’s Germany</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Remarkably, Johann Sebastian Bach never left Germany—yet every city from Eisenach and Lüneburg to Potsdam and Carlsbad shaped his art. The dashed crimson line marks his legendary 400 km winter walk from Arnstadt to Lübeck.
        </p>
      </div>

      {/* City Pills */}
      <div className="flex flex-wrap gap-1.5">
        {BACH_LOCATIONS.map((loc) => {
          const active = selected.id === loc.id
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => focusStop(loc)}
              className="rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors"
              style={{
                borderColor: active ? 'var(--accent)' : 'var(--border)',
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                color: active ? 'var(--accent)' : 'var(--text-primary)',
              }}
            >
              {loc.order}. {loc.city}
            </button>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Map Canvas */}
        <div
          data-testid="map-card"
          className="parchment-card relative z-0 isolate flex min-w-0 flex-col overflow-hidden rounded-3xl lg:col-span-7"
        >
          <div ref={mapContainerRef} data-testid="map-canvas" className="min-h-[420px] w-full flex-1 sm:min-h-[520px]" />
          <div
            data-testid="map-legend"
            className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t px-4 py-2.5 text-xs"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <span className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-5 rounded bg-[#9b6a1f]" /> Chronological Career Orbit
            </span>
            <span className="flex items-center gap-2">
              <span className="inline-block h-0.5 w-6 border-t-2 border-dashed border-[#7a2626]" /> 400 km Walk to Lübeck (1705)
            </span>
          </div>
        </div>

        {/* Selected City Detail Panel */}
        <div className="parchment-card flex min-w-0 flex-col justify-between rounded-3xl p-4 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span
                className="font-mono-code rounded-lg px-2.5 py-1 text-xs font-bold text-white"
                style={{ backgroundColor: selected.isPilgrimage ? 'var(--burgundy)' : 'var(--accent)' }}
              >
                Stop #{selected.order} • {selected.years}
              </span>
              <span className="font-mono-code text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {selected.lat.toFixed(2)}°N, {selected.lng.toFixed(2)}°E
              </span>
            </div>

            <div>
              <h2 className="flex items-center gap-2 font-display text-3xl font-bold">
                <MapPin className="h-5 w-5 shrink-0" style={{ color: 'var(--accent)' }} />
                {selected.city}
              </h2>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {selected.role}
              </div>
            </div>

            {selected.image && (
              <div className="overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--border)' }}>
                <img
                  src={selected.image}
                  alt={selected.city}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            )}

            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              {selected.summary}
            </p>

            <div className="parchment-inset rounded-xl p-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <strong className="inline-flex items-center gap-1 font-semibold">
                <Compass className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} /> Route Note:
              </strong>{' '}
              {selected.journeyNote}
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Works &amp; Milestones Here
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {selected.keyWorks.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-lg border px-2.5 py-1 text-xs font-semibold"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg-elevated)',
                    }}
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
