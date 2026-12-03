(() => {
  'use strict';
  const api = 'https://api.github.com/repos/non48485-web/VRSCOMPUTER/contents/data/products.json';
  const $ = id => document.getElementById(id);
  let token = '', products = [], sha = '', editing = null, busy = false;
  const status = message => { $('status').textContent = message; };
  function decodeBase64(value) { return new TextDecoder().decode(Uint8Array.from(atob(value.replace(/\s/g, '')), c => c.charCodeAt(0))); }
  function encodeBase64(value) { const bytes = new TextEncoder().encode(value); let binary = ''; bytes.forEach(b => { binary += String.fromCharCode(b); }); return btoa(binary); }
  async function request(options = {}, url = api) {
    const response = await fetch(url, { ...options, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token, 'X-GitHub-Api-Version': '2022-11-28', ...(options.headers || {}) } });
    if (!response.ok) { const data = await response.json().catch(() => ({})); throw new Error(response.status === 409 ? 'The catalog changed elsewhere. Reconnect and try again.' : (data.message || 'GitHub request failed') + ' (' + response.status + ')'); }
    return response.json();
  }
  async function connect() {
    token = $('token').value.trim(); $('token').value = '';
    if (!token) { status('Enter a GitHub token.'); return; }
    try { const data = await request(); const loaded = JSON.parse(decodeBase64(data.content)); if (!Array.isArray(loaded)) throw new Error('Invalid catalog format.'); products = loaded; sha = data.sha; $('manager').hidden = false; $('disconnect').hidden = false; $('connect').hidden = true; $('token').disabled = true; status('Connected. Changes will publish to the repository.'); render(); }
    catch (error) { token = ''; status('Connection failed: ' + error.message); }
  }
  function disconnect() { token = ''; products = []; sha = ''; $('manager').hidden = true; $('editor').hidden = true; $('disconnect').hidden = true; $('connect').hidden = false; $('token').disabled = false; status('Disconnected.'); }
  function render() {
    const container = $('products'); container.replaceChildren();
    if (!products.length) { container.textContent = 'No products yet. Select Add product to begin.'; return; }
    products.forEach(p => {
      const row = document.createElement('div'); row.className = 'product'; const info = document.createElement('div'); const name = document.createElement('strong'); name.textContent = p.name; const meta = document.createElement('div'); meta.textContent = '$' + Number(p.price).toFixed(2) + ' · ' + p.category + ' · ' + (p.published ? 'Visible' : 'Hidden'); info.append(name, meta);
      const actions = document.createElement('div'); const edit = document.createElement('button'); edit.className = 'secondary'; edit.textContent = 'Edit'; edit.onclick = () => open(p.id); const del = document.createElement('button'); del.className = 'danger'; del.textContent = 'Delete'; del.onclick = () => remove(p.id); actions.append(edit, del); row.append(info, actions); container.append(row);
    });
  }
  function open(id = null) { editing = id; const p = products.find(item => item.id === id); $('productForm').reset(); $('editorTitle').textContent = p ? 'Edit product' : 'Add product'; if (p) { for (const field of ['name','category','price','image','description']) $(field).value = p[field] ?? ''; $('inStock').checked = !!p.inStock; $('published').checked = !!p.published; } $('editor').hidden = false; $('editor').scrollIntoView({behavior:'smooth'}); }
  async function save(next, message, imageUpload = null) {
    if (busy) return false; busy = true; document.querySelectorAll('button').forEach(b => b.disabled = true); status('Publishing…');
    let imageUploaded = false;
    try {
      if (imageUpload) {
        status('Uploading photo?');
        const bytes = new Uint8Array(await imageUpload.file.arrayBuffer());
        let binary = '';
        for (const byte of bytes) binary += String.fromCharCode(byte);
        const path = 'assets/product-images/' + crypto.randomUUID() + '.' + imageUpload.extension;
        await request({ method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({message:'Upload product photo', content:btoa(binary), branch:'main'}) }, 'https://api.github.com/repos/non48485-web/VRSCOMPUTER/contents/' + path);
        imageUploaded = true;
        imageUpload.product.image = 'https://non48485-web.github.io/VRSCOMPUTER/' + path;
        $('image').value = imageUpload.product.image;
        $('imageFile').value = '';
        status('Publishing product?');
      }
      const result = await request({ method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({message, content:encodeBase64(JSON.stringify(next, null, 2) + '\n'), sha, branch:'main'}) }); sha = result.content.sha; products = next; render(); status('Published to GitHub. The public website may take a few minutes to update.'); return true; }
    catch (error) { status('Product not published: ' + error.message + (imageUploaded ? ' The photo was uploaded; its URL is retained so you can retry.' : '')); return false; }
    finally { busy = false; document.querySelectorAll('button').forEach(b => b.disabled = false); }
  }
  async function remove(id) { const p = products.find(item => item.id === id); if (!p || !confirm('Delete "' + p.name + '" from the public catalog?')) return; await save(products.filter(item => item.id !== id), 'Remove product from catalog'); }
  $('connect').onclick = connect; $('disconnect').onclick = disconnect; $('newProduct').onclick = () => open(); $('cancel').onclick = () => { $('editor').hidden = true; };
  $('productForm').onsubmit = async event => {
    event.preventDefault(); const image = $('image').value.trim(); if (image && !/^https:\/\//i.test(image)) { status('Image URL must begin with https://'); return; }
    const p = { id: editing || crypto.randomUUID(), name:$('name').value.trim(), category:$('category').value, price:Number($('price').value), image, description:$('description').value.trim(), inStock:$('inStock').checked, published:$('published').checked };
    if (!p.name || !Number.isFinite(p.price) || p.price < 0) { status('Enter a name and valid price.'); return; }
    const file = $('imageFile').files[0];
    const extensions = { 'image/jpeg':'jpg', 'image/png':'png', 'image/webp':'webp' };
    if (file && (!extensions[file.type] || file.size > 1024 * 1024 || file.size === 0)) { status('Choose a JPEG, PNG or WebP photo no larger than 1 MB.'); return; }
    const next = editing ? products.map(item => item.id === editing ? p : item) : [...products, p];
    if (await save(next, editing ? 'Update product' : 'Add product', file ? {file, extension:extensions[file.type], product:p} : null)) $('editor').hidden = true;
  };
})();
