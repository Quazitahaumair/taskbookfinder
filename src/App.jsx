import React, { useEffect, useMemo, useRef, useState } from 'react'

const LANG_OPTIONS = [
  { code: '', name: 'Any' },
  { code: 'eng', name: 'English' },
  { code: 'hin', name: 'Hindi' },
  { code: 'fre', name: 'French' },
  { code: 'ger', name: 'German' },
  { code: 'spa', name: 'Spanish' },
]

const PAGE_SIZE_OPTIONS = [10, 20, 30, 50]

function useDebounced(value, ms=450){
  const [v, setV] = useState(value)
  useEffect(()=>{
    const id = setTimeout(()=>setV(value), ms)
    return ()=>clearTimeout(id)
  }, [value, ms])
  return v
}

function buildUrl({ title, author, lang, fromYear, toYear, page, limit, sortBy }){
  const url = new URL('https://openlibrary.org/search.json')
  if (title) url.searchParams.set('title', title.trim())
  if (author) url.searchParams.set('author', author.trim())
  if (lang) url.searchParams.set('language', lang)
  if (fromYear || toYear){
    const from = fromYear || '*'
    const to = toYear || '*'
    url.searchParams.set('publish_year', `${from}-${to}`)
  }
  if (page) url.searchParams.set('page', String(page))
  if (limit) url.searchParams.set('limit', String(limit))
  // Sorting
  if (sortBy === 'year') url.searchParams.set('sort','first_publish_year asc')
  if (sortBy === 'title') url.searchParams.set('sort','title asc')
  return url.toString()
}

const coverUrl = (id) => id ? `https://covers.openlibrary.org/b/id/${id}-M.jpg` : null

export default function App(){
  // form state
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [lang, setLang] = useState('')
  const [fromYear, setFromYear] = useState('')
  const [toYear, setToYear] = useState('')
  const [sortBy, setSortBy] = useState('relevance')
  const [limit, setLimit] = useState(20)
  const [page, setPage] = useState(1)

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const dTitle = useDebounced(title, 500)
  const dAuthor = useDebounced(author, 500)

  const totalFound = data?.numFound ?? 0
  const totalPages = Math.max(1, Math.ceil(totalFound / limit))
  const docs = data?.docs ?? []
  const canSearch = dTitle.trim().length > 0

  // recent searches
  const RECENT_KEY = 'bf_recent_vite'
  const recentWriteOnce = useRef(false)
  useEffect(()=>{
    if (!recentWriteOnce.current && canSearch && docs.length){
      recentWriteOnce.current = true
      const existing = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]')
      const entry = { t: dTitle.trim(), a: dAuthor.trim(), ts: Date.now() }
      const deduped = [entry, ...existing.filter(r => !(r.t === entry.t && r.a === entry.a))].slice(0,6)
      localStorage.setItem(RECENT_KEY, JSON.stringify(deduped))
    }
  }, [docs, canSearch, dTitle, dAuthor])

  // fetch when inputs change
  useEffect(()=>{
    setError('')
    recentWriteOnce.current = false
    if(!canSearch){ setData(null); return }
    const controller = new AbortController()
    const url = buildUrl({ title: dTitle, author: dAuthor, lang, fromYear, toYear, page, limit, sortBy })
    setLoading(true)
    fetch(url, { signal: controller.signal })
      .then(r => { if(!r.ok) throw new Error(`Network ${r.status}`); return r.json() })
      .then(json => setData(json))
      .catch(e => { if(e.name !== 'AbortError') setError(e.message || 'Something went wrong') })
      .finally(()=> setLoading(false))
    return () => controller.abort()
  }, [dTitle, dAuthor, lang, fromYear, toYear, page, limit, sortBy, canSearch])

  // reset page on major param change
  useEffect(()=>{ setPage(1) }, [dTitle, dAuthor, lang, fromYear, toYear, limit, sortBy])

  const recent = useMemo(()=>{
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]') } catch { return [] }
  }, [data])

  return (
    <div className="container">
      <div className="header">
        <div className="brand">📚 Book Finder</div>
        <a className="badge" target="_blank" rel="noreferrer" href="https://openlibrary.org/developers/api">Open Library API</a>
      </div>

      <div className="card">
        <form className="form" onSubmit={(e)=> e.preventDefault()}>
          <div>
            <label htmlFor="title">Title *</label>
            <input id="title" placeholder="e.g., The Hobbit" value={title} onChange={e=>setTitle(e.target.value)} />
          </div>
          <div>
            <label htmlFor="author">Author</label>
            <input id="author" placeholder="e.g., Tolkien" value={author} onChange={e=>setAuthor(e.target.value)} />
          </div>
          <div>
            <label htmlFor="lang">Language</label>
            <select id="lang" value={lang} onChange={e=>setLang(e.target.value)}>
              {LANG_OPTIONS.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </div>
          <div className="row">
            <div>
              <label htmlFor="from">From Year</label>
              <input id="from" inputMode="numeric" value={fromYear} onChange={e=>setFromYear(e.target.value.replace(/[^0-9]/g,''))} placeholder="e.g., 1990" />
            </div>
            <div>
              <label htmlFor="to">To Year</label>
              <input id="to" inputMode="numeric" value={toYear} onChange={e=>setToYear(e.target.value.replace(/[^0-9]/g,''))} placeholder="e.g., 2024" />
            </div>
          </div>
          <div className="controls">
            <label>
              <span className="help">Sort:</span>
              <select value={sortBy} onChange={e=>setSortBy(e.target.value)}>
                <option value="relevance">Relevance</option>
                <option value="year">First Publish Year (asc)</option>
                <option value="title">Title (A→Z)</option>
              </select>
            </label>
            <label>
              <span className="help">Per page:</span>
              <select value={limit} onChange={e=>setLimit(parseInt(e.target.value))}>
                {PAGE_SIZE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <button className="btn" type="button" onClick={()=>{
              setTitle(''); setAuthor(''); setLang(''); setFromYear(''); setToYear(''); setSortBy('relevance'); setLimit(20); setPage(1)
            }}>Clear</button>
          </div>

          {recent.length > 0 && (
            <div>
              <div className="help">Recent searches:</div>
              <div className="recent">
                {recent.map(r => (
                  <button key={r.ts} type="button" onClick={()=>{ setTitle(r.t); setAuthor(r.a) }}>{r.t}{r.a ? ` • ${r.a}`:''}</button>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>

      <div className="toolbar">
        <div className="help">Found: {totalFound.toLocaleString()} results</div>
        <div className="pagination">
          <button className="btn ghost" onClick={()=> setPage(p=> Math.max(1, p-1))} disabled={page<=1}>Prev</button>
          <span className="badge">Page {page} / {totalPages}</span>
          <button className="btn ghost" onClick={()=> setPage(p=> Math.min(totalPages, p+1))} disabled={page>=totalPages}>Next</button>
        </div>
      </div>

      {error && <div className="card error">⚠️ {error}</div>}

      {!canSearch && (
        <div className="card empty">
          Start by typing a <strong>book title</strong>. You can optionally add author, language or year range.
        </div>
      )}

      {loading && (
        <div className="results-grid">
          {Array.from({length:8}).map((_,i)=>(
            <div className="card-book" key={i}>
              <div className="cover skeleton"></div>
              <div className="body">
                <div className="skeleton" style={{height:16, width:'85%'}}></div>
                <div className="skeleton" style={{height:12, width:'55%'}}></div>
                <div className="skeleton" style={{height:10, width:'35%'}}></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && canSearch && docs.length === 0 && !error && (
        <div className="card empty">No results. Try adjusting filters or another title.</div>
      )}

      {!loading && docs.length > 0 && (
        <div className="results-grid">
          {docs.map((d, idx)=>{
            const cover = coverUrl(d.cover_i)
            return (
              <article className="card-book" key={`${d.key}-${idx}`}>
                <div className="cover">{cover ? <img src={cover} alt={d.title} loading="lazy" /> : '📘'}</div>
                <div className="body">
                  <div className="title">{d.title}</div>
                  <div className="meta">{(d.author_name || []).slice(0,3).join(', ') || 'Unknown Author'}</div>
                  <div className="pills">
                    {d.first_publish_year && <span className="pill">First: {d.first_publish_year}</span>}
                    {d.language && <span className="pill">{Array.isArray(d.language) ? d.language[0] : d.language}</span>}
                    {d.edition_count && <span className="pill">{d.edition_count} editions</span>}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <footer style={{marginTop:24, textAlign:'center'}} className="help">
        Built with React + Vite · Uses only public APIs (no auth).
      </footer>
    </div>
  )
}
