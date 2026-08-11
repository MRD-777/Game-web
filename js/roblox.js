/* ================= صفحة دليل روبلوكس ================= */
document.addEventListener('DOMContentLoaded', () => {
  const HUES = [340, 210, 275, 25, 160, 50, 300, 190, 0, 120, 250, 30];

  document.getElementById('rbxCount').textContent = `${AR_NUM(ROBLOX_GAMES.length)} لعبة`;

  document.getElementById('rbxGrid').innerHTML = ROBLOX_GAMES.map((r, i) => `
    <article class="rbx-item">
      <div class="rbx-art" style="--hue:${HUES[i % HUES.length]}">
        <span class="genre">${esc(r.genre)}</span>
        <span aria-hidden="true">${r.emo}</span>
      </div>
      <div class="rbx-b">
        <h3>${esc(r.ar)}</h3>
        <div class="en">${esc(r.name)}</div>
        <p>${esc(r.note)}</p>
        <div class="rbx-meta">${r.tags.map(t => `<span class="tag">#${esc(t)}</span>`).join('')}</div>
        <a class="rbx-go" href="https://www.roblox.com/games/${r.id}/" target="_blank" rel="noopener noreferrer">
          افتح على روبلوكس <span class="ext" aria-hidden="true">↗</span>
          <span class="sr-only">(يفتح في نافذة جديدة على roblox.com)</span>
        </a>
      </div>
    </article>`).join('');

  const picks = GAMES_DATA.filter(g => g.flag === 'top' || g.flag === 'hot').slice(0, 6);
  document.getElementById('freeGrid').innerHTML = gridHTML(picks);
});
