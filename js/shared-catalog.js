(() => {
  const root = document.getElementById('sharedCatalog');
  if (!root) return;
  const category = root.closest('[data-category]').dataset.category;
  const text = (tag, value, cls) => { const el = document.createElement(tag); el.textContent = value; if (cls) el.className = cls; return el; };
  fetch('data/products.json', { cache: 'no-store' }).then(response => {
    if (!response.ok) throw new Error('Catalog unavailable');
    return response.json();
  }).then(products => {
    if (!Array.isArray(products)) throw new Error('Invalid catalog');
    const visible = products.filter(p => p && p.published === true && (category === 'all' || p.category === category));
    root.replaceChildren();
    if (!visible.length) { root.append(text('p', 'No products are available here yet. Please contact us for current stock.', 'catalog-empty')); return; }
    const grid = text('div', '', 'catalog-grid');
    visible.forEach(p => {
      const card = text('article', '', 'catalog-card');
      if (typeof p.image === 'string' && /^https:\/\//i.test(p.image)) { const img = document.createElement('img'); img.src = p.image; img.alt = p.name || ''; img.loading = 'lazy'; card.append(img); }
      card.append(text('h3', p.name || 'Product'));
      card.append(text('strong', Number.isFinite(p.price) ? '$' + p.price.toFixed(2) : 'Contact for price'));
      if (p.description) card.append(text('p', p.description));
      card.append(text('p', p.inStock ? 'In stock' : 'Out of stock'));
      const link = text('a', 'Ask on Telegram'); link.href = 'https://t.me/Sounvisal?text=' + encodeURIComponent('Hello, I am interested in ' + (p.name || 'this product')); link.target = '_blank'; link.rel = 'noopener noreferrer'; card.append(link); grid.append(card);
    });
    const search = document.createElement('input');
    search.type = 'search'; search.placeholder = 'Search products'; search.setAttribute('aria-label', 'Search catalog'); search.className = 'catalog-search';
    const filter = value => {
      const query = value.trim().toLowerCase();
      Array.from(grid.children).forEach(card => { card.hidden = !card.textContent.toLowerCase().includes(query); });
    };
    search.addEventListener('input', () => filter(search.value));
    document.querySelectorAll('.cc-search input[type="search"]').forEach(input => input.addEventListener('input', () => filter(input.value)));
    root.append(search, grid);
  }).catch(() => { root.replaceChildren(text('p', 'The catalog could not be loaded. Please try again later.', 'catalog-empty')); });
})();
