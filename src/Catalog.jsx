import { useState } from 'react'
import Header from './Header'
import Footer from './Footer'
import PetCategories from './PetCategories'
import ProductCard from './ProductCard'
import useFavorites from './useFavorites'
import useApiProducts from './useApiProducts'
import './Catalog.css'

import { groups, selectCatalogProducts, visibleCatalogProducts } from './catalogProducts'
import { productArticle } from './productArticle'
import { productById } from './productById'
import { addToCart } from './cart'
const pageSize = 12
const minPrice = 0
const maxPrice = 100000
const sliderSteps = 1000
const sliderPriceUnit = 100
const sliderScale = Math.log1p(maxPrice / sliderPriceUnit)

function priceToSlider(price) {
  return Math.round(Math.log1p(price / sliderPriceUnit) / sliderScale * sliderSteps)
}

function sliderToPrice(position) {
  const price = Math.expm1(position / sliderSteps * sliderScale) * sliderPriceUnit
  return Math.round(price * 100) / 100
}

function parsePrice(value, fallback) {
  const text = value.trim()
  if (!text) return fallback
  return /^\d+(?:[.,]\d{1,2})?$/.test(text) ? Number(text.replace(',', '.')) : NaN
}

const productNameOrder = new Intl.Collator('ru', { numeric: true, sensitivity: 'base' })

const sorting = {
  'Подешевле': (a, b) => a.amount - b.amount,
  'Подороже': (a, b) => b.amount - a.amount,
  'Новинки': (a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0) || b.id - a.id,
  'Популярные': (a, b) => b.purchases - a.purchases,
  'По названию (А–Я)': (a, b) => productNameOrder.compare(a.name, b.name),
}

export default function Catalog() {
  const [selected, setSelected] = useState([])
  const [expanded, setExpanded] = useState({})
  const [brandQuery, setBrandQuery] = useState('')
  const [minimum, setMinimum] = useState(String(minPrice))
  const [maximum, setMaximum] = useState(String(maxPrice))
  const [priceError, setPriceError] = useState('')
  const [bounds, setBounds] = useState([minPrice, maxPrice])
  const [sort, setSort] = useState('Популярные')
  const [page, setPage] = useState(1)
  const { favorites, toggleFavorite } = useFavorites()
  const [pet, setPet] = useState(new URLSearchParams(location.search).get('pet'))
  const query = (new URLSearchParams(location.search).get('q') || '').trim().toLowerCase()
  const articleInput = query.replace(/^артикул\s*:?\s*/u, '').replace(/\s/g, '')
  const articleQuery = /^\d{9}$/.test(articleInput) ? Number(articleInput) : null
  const apiProducts = useApiProducts(articleQuery ? undefined : 'catalog')
  let products = visibleCatalogProducts
  if (articleQuery) {
    products = apiProducts ? [...apiProducts.values()] : [...productById].flatMap(([id, item]) =>
      productArticle(id) === articleQuery
        ? [{ ...item, id, amount: item.amount ?? Number(item.price ?? 0), tags: item.tags ?? [] }]
        : [],
    )
  } else if (apiProducts) {
    products = selectCatalogProducts([...apiProducts.values()])
  }
  const filterGroups = Object.entries(groups).map(([group, options], index) => {
    const field = ['category', 'brand', 'country'][index]
    const values = field ? products.map(item => item[field]).filter(Boolean) : []
    return [group, [...new Set([...options, ...values])]]
  })
  const searchResults = products.filter(item => {
    const petTypes = item.petTypes ?? [item.pet]
    const matchesQuery = articleQuery
      ? (item.article ?? productArticle(item.id)) === articleQuery
      : [item.name, ...petTypes, ...item.tags].join(' ').toLowerCase().includes(query)
    return matchesQuery &&
      (!pet || petTypes.includes(pet)) && item.amount >= bounds[0] && item.amount <= bounds[1]
  })
  const activeGroups = filterGroups.map(([group, options]) =>
    [group, options.filter(option => selected.includes(option))],
  )

  function matchesFilters(item, exceptGroup) {
    return activeGroups.every(([group, options]) =>
      group === exceptGroup || options.length === 0 || options.some(option => item.tags.includes(option)),
    )
  }

  const matches = searchResults.filter(item => matchesFilters(item))
  matches.sort(sorting[sort])
  const pageCount = Math.ceil(matches.length / pageSize)
  const currentPage = Math.min(page, Math.max(1, pageCount))
  const firstPageNumber = Math.max(1, Math.min(currentPage - 2, pageCount - 4))
  const pageNumbers = Array.from({ length: Math.min(pageCount, 5) }, (_, index) => firstPageNumber + index)
  const visible = matches.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const enteredMin = parsePrice(minimum, minPrice)
  const enteredMax = parsePrice(maximum, maxPrice)
  const sliderMax = Number.isFinite(enteredMax) ? Math.min(maxPrice, enteredMax) : maxPrice
  const sliderMin = Number.isFinite(enteredMin) ? Math.min(sliderMax, enteredMin) : minPrice
  const lowerPosition = priceToSlider(sliderMin)
  const upperPosition = priceToSlider(sliderMax)

  function applyPrice(event) {
    event.preventDefault()
    if (!Number.isFinite(enteredMin) || !Number.isFinite(enteredMax) ||
        enteredMin > maxPrice || enteredMax > maxPrice) {
      setPriceError('Введите цену от 0 до 100 000 ₽')
      return
    }
    if (enteredMin > enteredMax) {
      setPriceError('Цена «От» должна быть меньше или равна цене «До»')
      return
    }
    setPriceError('')
    setBounds([enteredMin, enteredMax])
    setPage(1)
  }

  function reset() {
    setSelected([]); setPage(1); setBrandQuery(''); setMaximum(String(maxPrice)); setMinimum(String(minPrice)); setBounds([minPrice, maxPrice]); setPet(null)
    setPriceError('')
    history.replaceState(null, '', '/catalog')
  }
  function changePage(next) {
    setPage(next)
    document.getElementById('catalog-results').scrollIntoView()
  }
  function clearSearchFilters() {
    history.replaceState(null, '', '/catalog')
    setPet(null)
    setPage(1)
  }

  return <div className="catalog-page">
    <div className="catalog-header"><Header key={query} catalog favorites={favorites.length} /></div>
    <PetCategories />
    <main className="catalog-body">
      <nav className="catalog-breadcrumbs" aria-label="Хлебные крошки"><a href="/">Главная</a> / <strong>Каталог</strong></nav>
      <aside className="filters">
        <div className="filter-heading"><strong>Фильтры</strong><button onClick={reset}>Сбросить</button></div>
        {filterGroups.map(([group, options], index) => {
          const shownOptions = group === 'Бренд' && brandQuery
            ? options.filter(option => option.toLowerCase().includes(brandQuery.toLowerCase()))
            : options.slice(0, expanded[group] ? options.length : [6, 5, 5, 4][index])
          return <div key={group}>
          {index === 1 && <form className="price-filter" onSubmit={applyPrice} onChange={() => setPriceError('')} aria-label="Фильтр по цене">
            <strong>Цена, ₽</strong>
            <div className="price-range" style={{
              '--price-range-start': `${lowerPosition / sliderSteps * 100}%`,
              '--price-range-end': `${upperPosition / sliderSteps * 100}%`,
            }}>
              <input aria-label="Минимальная цена на шкале" aria-valuetext={`${sliderMin} ₽`}
                type="range" min="0" max={sliderSteps} value={lowerPosition}
                onChange={e => setMinimum(String(Math.min(sliderMax, sliderToPrice(Number(e.target.value)))))} />
              <input aria-label="Максимальная цена на шкале" aria-valuetext={`${sliderMax} ₽`}
                type="range" min="0" max={sliderSteps} value={upperPosition}
                onChange={e => setMaximum(String(Math.max(sliderMin, sliderToPrice(Number(e.target.value)))))} />
            </div>
            <div className="price-filter-footer">
              <div className="price-values">
                <input aria-label="Цена от" inputMode="decimal" value={minimum} placeholder={String(minPrice)}
                  style={{ width: `${Math.max(minimum.length, 1) + 0.25}ch` }}
                  aria-describedby={priceError ? 'price-filter-error' : undefined}
                  onFocus={e => e.currentTarget.select()} onChange={e => setMinimum(e.target.value)} />
                <span aria-hidden="true">-</span>
                <input aria-label="Цена до" inputMode="decimal" value={maximum} placeholder={String(maxPrice)}
                  style={{ width: `${(maximum.length || String(maxPrice).length) + 0.25}ch` }}
                  aria-describedby={priceError ? 'price-filter-error' : undefined}
                  onFocus={e => e.currentTarget.select()} onChange={e => setMaximum(e.target.value)} />
                <span aria-hidden="true">₽</span>
              </div>
              <button type="submit">Применить</button>
            </div>
            {priceError && <p className="price-filter-error" id="price-filter-error" role="alert">{priceError}</p>}
          </form>}
          <fieldset><legend>{group}</legend>
            {group === 'Бренд' && <input className="brand-search" aria-label="Найти бренд" placeholder="Найти" value={brandQuery} onChange={e => setBrandQuery(e.target.value)} />}
            {shownOptions.map(option =>
                <label key={option}><input type="checkbox" checked={selected.includes(option)} onChange={() => {
                  setSelected(selected.includes(option) ? selected.filter(v => v !== option) : [...selected, option]); setPage(1)
                }} />{option}<small>{searchResults.filter(item => item.tags.includes(option) && matchesFilters(item, group)).length}</small></label>
              )}
            {(index < 3 && options.length > [6, 5, 5][index] && !(group === 'Бренд' && brandQuery)) && <button className="show-all" onClick={() => setExpanded({...expanded, [group]: !expanded[group]})}>{expanded[group] ? 'Свернуть' : 'Показать все'}</button>}
          </fieldset>
        </div>})}
      </aside>
      <section id="catalog-results">
        <div className="catalog-toolbar"><span aria-live="polite">Показано {visible.length} из {matches.length} товаров{pet && ' · ' + pet}{query && ' · Поиск: ' + query}</span>
          <select aria-label="Сортировка" value={sort} onChange={e => {setSort(e.target.value); setPage(1)}}>
            {Object.keys(sorting).map(value => <option key={value}>{value}</option>)}</select></div>
        {(pet || query) && <button className="show-all" onClick={clearSearchFilters}>Убрать поиск и выбор питомца</button>}
        <div className="catalog-grid">{visible.map(product => <ProductCard key={product.id} product={product}
          favorite={favorites.includes(product.id)} onFavorite={() => toggleFavorite(product.id)}
          onAdd={() => addToCart(product.id)} />)}</div>
        {!visible.length && <p>По выбранным фильтрам товаров нет.</p>}
        {pageCount > 1 && <nav className="pagination" aria-label="Страницы каталога">{pageNumbers.map(n =>
          <button key={n} aria-current={currentPage === n ? 'page' : undefined} onClick={() => changePage(n)}>{n}</button>)}
          <button className="next" onClick={() => changePage(currentPage < pageCount ? currentPage + 1 : currentPage - 1)}>{currentPage < pageCount ? 'Далее' : 'Назад'}</button></nav>}
      </section>
    </main><Footer />
  </div>
}
