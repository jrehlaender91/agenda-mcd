/* Noticias públicas: tarjetas con portada y detalle con galería. */
(() => {
  const A = AGENDA;
  const { esc } = A;
  const $ = (id) => document.getElementById(id);
  const main = $('main');
  const detail = $('detail');

  let posts = [];

  async function load() {
    try {
      const res = await fetch(
        `${A.SUPABASE_URL}/rest/v1/agenda_posts?select=*&published=eq.true&order=published_at.desc`,
        { headers: { apikey: A.SUPABASE_KEY } }
      );
      if (!res.ok) throw new Error(res.status);
      posts = await res.json();
      render();
      openFromHash();
    } catch {
      main.innerHTML = `<div class="state"><strong>No pudimos cargar las noticias</strong>Revisa tu conexión y vuelve a intentarlo.<button type="button" class="link-btn" id="retry">Reintentar</button></div>`;
      $('retry').onclick = () => { main.innerHTML = '<p class="state">Cargando noticias…</p>'; load(); };
    }
  }

  /** Quita el marcado y recorta el cuerpo para la tarjeta de la lista. */
  const excerpt = (raw, n = 140) => {
    const plain = String(raw || '').replace(/[#*_`>]/g, '').replace(/\s+/g, ' ').trim();
    return plain.length > n ? plain.slice(0, n).replace(/\s+\S*$/, '') + '…' : plain;
  };

  const dateLabel = (p) => A.cap(A.fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(p.published_at)));

  function card(p) {
    const img = A.safeUrl(p.cover_image_url);
    return `
      <li>
        <a class="post-card" href="#n-${esc(p.id)}">
          ${img ? `<img src="${esc(img)}" alt="" loading="lazy" onerror="${A.imgFallback()}">` : `<div class="post-noimg" aria-hidden="true">MCD</div>`}
          <div class="post-body">
            <span class="post-meta">${esc(dateLabel(p))}${p.author ? ' · ' + esc(p.author) : ''}</span>
            <h3>${esc(p.title)}</h3>
            ${p.body ? `<p class="post-excerpt">${esc(excerpt(p.body))}</p>` : ''}
          </div>
        </a>
      </li>`;
  }

  function render() {
    if (!posts.length) {
      main.innerHTML = `<div class="state"><strong>Todavía no hay noticias</strong>Pronto vamos a compartir lo que hace el equipo.</div>`;
      return;
    }
    main.innerHTML = `<ul class="posts">${posts.map(card).join('')}</ul>`;
  }

  function openPost(p) {
    const cover = A.safeUrl(p.cover_image_url);
    const gallery = (p.gallery_images || []).map(A.safeUrl).filter(Boolean);
    detail.style.setProperty('--c', 'var(--accent)');
    detail.innerHTML = `
      <div class="sheet">
        <div class="sheet-top">
          <span class="tag"><span class="dot"></span>Noticias</span>
          <button type="button" class="close" id="detail-close" aria-label="Cerrar">✕</button>
        </div>
        <h2 id="detail-title">${esc(p.title)}</h2>
        <p class="post-byline">${esc(dateLabel(p))}${p.author ? ' · ' + esc(p.author) : ''}</p>
        ${cover ? `<a href="${esc(cover)}" target="_blank" rel="noopener"><img class="poster" src="${esc(cover)}" alt="Foto de portada de ${esc(p.title)}" onerror="${A.imgFallback()}"></a>` : ''}
        ${p.body ? `<div class="post-content">${A.mdToHtml(p.body)}</div>` : ''}
        ${gallery.length ? `<div class="gallery">${gallery.map((g) => `<a href="${esc(g)}" target="_blank" rel="noopener"><img src="${esc(g)}" alt="" loading="lazy" onerror="${A.imgFallback()}"></a>`).join('')}</div>` : ''}
        <div class="actions"><button type="button" class="btn" id="detail-copy">Copiar enlace</button></div>
      </div>`;
    $('detail-close').onclick = () => detail.close();
    $('detail-copy').onclick = async (e) => {
      try {
        await navigator.clipboard.writeText(location.href);
        e.target.textContent = 'Enlace copiado';
      } catch {
        e.target.textContent = 'No se pudo copiar';
      }
    };
    if (!detail.open) detail.showModal();
  }

  function openFromHash() {
    const m = location.hash.match(/^#n-(.+)$/);
    const p = m && posts.find((x) => x.id === m[1]);
    if (p) openPost(p);
    else if (detail.open) detail.close();
  }
  detail.addEventListener('close', () => {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  });
  detail.addEventListener('click', (e) => { if (e.target === detail) detail.close(); });
  window.addEventListener('hashchange', openFromHash);

  load();
})();
