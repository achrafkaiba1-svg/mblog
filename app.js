(() => {
  const posts = Array.isArray(window.BLOG_POSTS) ? window.BLOG_POSTS : [];
  const grid = document.getElementById('articles-grid');
  const filters = document.getElementById('filters');
  const search = document.getElementById('search');
  const empty = document.getElementById('empty-state');
  const params = new URLSearchParams(location.search);
  const slug = params.get('post');
  const dateText = value => { const d = new Date(value + 'T00:00:00'); return Number.isNaN(d.getTime()) ? value : new Intl.DateTimeFormat('ar-MA',{year:'numeric',month:'long',day:'numeric'}).format(d); };
  document.getElementById('year').textContent = new Date().getFullYear();

  if (slug) {
    const post = posts.find(p => p.slug === slug);
    document.querySelector('main').innerHTML = post ? `
      <article class="article-view">
        <a class="back-link" href="./">← العودة إلى جميع المقالات</a>
        <p class="eyebrow">${escapeHtml(post.category || 'مقال')}</p>
        <h1>${escapeHtml(post.title)}</h1>
        <div class="article-meta">${dateText(post.date || '')}</div>
        ${post.image ? `<img src="${escapeAttr(post.image)}" alt="" style="width:100%;border-radius:12px;margin-bottom:25px">` : ''}
        <div class="article-content">${(post.content || '').split(/\n\s*\n/).map(p => '<p>'+escapeHtml(p)+'</p>').join('')}</div>
      </article>` : '<div class="not-found"><h2>المقال غير موجود</h2><a class="back-link" href="./">العودة للرئيسية</a></div>';
    document.title = post ? post.title + ' | مدونتي' : 'المقال غير موجود | مدونتي';
    return;
  }

  let activeCategory = 'الكل';
  const categories = ['الكل', ...new Set(posts.map(p => p.category).filter(Boolean))];
  filters.innerHTML = categories.map(c => `<button class="filter-btn${c === activeCategory ? ' selected' : ''}" type="button" data-category="${escapeAttr(c)}">${escapeHtml(c)}</button>`).join('');
  filters.addEventListener('click', e => {
    const button = e.target.closest('button[data-category]');
    if (!button) return;
    activeCategory = button.dataset.category;
    filters.querySelectorAll('button').forEach(b => b.classList.toggle('selected', b === button));
    render();
  });
  search.addEventListener('input', render);
  function render() {
    const term = search.value.trim().toLocaleLowerCase();
    const shown = posts.filter(p => (activeCategory === 'الكل' || p.category === activeCategory) &&
      [p.title,p.excerpt,p.content,p.category].join(' ').toLocaleLowerCase().includes(term));
    grid.innerHTML = shown.map(p => `
      <article class="article-card">
        <div class="card-image">${p.image ? `<img src="${escapeAttr(p.image)}" alt="">` : 'م'}</div>
        <div class="card-body">
          <div class="card-meta"><span class="card-category">${escapeHtml(p.category || 'مقال')}</span><span>${dateText(p.date || '')}</span></div>
          <h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.excerpt || '')}</p>
          <a class="read-link" href="?post=${encodeURIComponent(p.slug)}">اقرأ المقال ←</a>
        </div>
      </article>`).join('');
    empty.hidden = shown.length > 0;
  }
  function escapeHtml(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function escapeAttr(s) { return escapeHtml(s); }
  render();
})();