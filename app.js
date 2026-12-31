(() => {
const F = window.FUND, $ = id => document.getElementById(id);
const fresh = () => F.companies.map(c => ({...c}));
let list = fresh(), opener = null, showAll = false, changed = false, flip = 1, rove = null, toastTimer;
const FEW = 8, calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const STEPS = ['none','invited','quoted'];
const LABEL = {confirmed:'Confirmed with Corgi', none:'Not confirmed', invited:'Invited', quoted:'Quoted'};
const STAGES = ['Pre-seed','Seed','Early','Series A','Series B','Series C','Series D','Series E','Series F','Growth'];
const stageNo = c => (STAGES.indexOf(c.stage) + 1) || 99;
const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const money = n => '$' + n.toLocaleString('en-US');
const short = n => n >= 1e6 ? '$' + +(n/1e6).toFixed(1) + 'M' : '$' + Math.round(n/1e3) + 'K';
const month = d => { const [y,m] = d.split('-'); return !m ? y : ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-1] + ' ' + y; };
const band = c => F.bands[c.band];
// far bigger than the published Seed and Series A ranges are meant for
const custom = c => c.band !== 'growth' && ((c.amount || 0) >= 1e8 || (c.headcount || 0) >= 200);
const price = c => { if (custom(c)) return 'Needs a custom quote'; const b = band(c); return `${money(b.low)} to ${money(b.high)}${b.open ? '+' : ''}`; };
const SAMPLE = '<span class="sample">Sample data</span>', made = c => c.status === 'invited' || c.status === 'quoted';
const find = d => list.find(c => c.domain === d);
const missing = t => `<span class="none">${t}</span>`;
const link = (u,t) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`;
const site = u => new URL(u).hostname.replace(/^www\./, '');
const gap = c => missing(c.detailed ? 'Not disclosed' : 'Not looked up');
const people = c => c.headcount ? c.headcount.toLocaleString('en-US') : c.headcountRange || '';
const amount = c => c.amount ? short(c.amount) : 'Amount not disclosed';

let cols = 10;
function roof() {
  cols = ([[30,3],[40,4],[48,5],[60,6],[80,8]].find(([w]) => matchMedia(`(max-width:${w}rem)`).matches) || [0,10])[1];
  const n = Math.ceil(list.length / cols); let h = '';
  for (let i = 0; i < n; i++) h += `<div class="course${i % 2 ? ' off' : ''}" style="z-index:${n - i}">` +
    list.slice(i*cols, (i+1)*cols).map(c => `<button class="shingle s-${c.status}" data-open="${c.domain}" tabindex="${c.domain === (find(rove) || list[0]).domain ? 0 : -1}" aria-label="${esc(c.name)}: ${LABEL[c.status]}${made(c) ? ', sample data' : ''}">${esc(c.name)}</button>`).join('') + '</div>';
  $('roof').style.setProperty('--cols', cols); $('roof').innerHTML = h;
}
function summary() {
  const n = k => list.filter(c => c.status === k).length, open = list.filter(c => !c.confirmed), est = open.filter(c => !custom(c)), large = open.length - est.length;
  $('headline').innerHTML = `${n('confirmed')} of these ${list.length} <span class="nb fund">${esc(F.name)}</span> companies are named Corgi customers.`;
  $('lede').textContent = `Corgi would plug in its real customer list to show where the other ${open.length} stand.`;
  $('legend').innerHTML = Object.keys(LABEL).filter(k => k === 'none' || n(k)).map(k => `<li><span class="key s-${k}"></span>${n(k)} ${LABEL[k]}</li>`).join('') + (list.some(made) ? `<li>${SAMPLE}</li>` : '');
  const lo = est.reduce((s,c) => s + band(c).low, 0), hi = est.reduce((s,c) => s + band(c).high, 0);
  $('cost-h').textContent = `What the other ${open.length} could be worth to Corgi`;
  $('cost-if').textContent = `If none of them are customers yet, insuring them could bring in:`;
  $('cost-range').textContent = `${short(lo)} to ${short(hi)}+ a year`;
  $('cost-note').textContent = `Estimate from Corgi’s published price ranges, not a quote. Leaves out ${large} larger companies that would need a custom quote.`;
  $('gain').textContent = `That’s up to ${open.length} warm introductions from one fund.`;
  $('cost-bands').innerHTML = [['seed','Seed'],['a','Series A'],['growth','Series B and later']].map(([k,t]) => { const m = est.filter(c => c.band === k).length, b = F.bands[k];
    return `<div><dt>${m} priced as ${t}</dt><dd>${short(b.low)} to ${short(b.high)}${b.open ? '+' : ''} each</dd></div>`; }).join('') + `<div><dt>${large} much larger</dt><dd>Custom quote</dd></div>`;
}
const state = c => `<div class="cover"><span class="key s-${c.status}"></span>${c.confirmed ? `<a class="confirmed" href="${F.confirmedUrl}" target="_blank" rel="noopener">${LABEL.confirmed}</a>` : `<b>${LABEL[c.status]}</b>${made(c) ? SAMPLE : ''}`}</div>`;
const SORT = {name:[c => c.name.toLowerCase(), 1], status:[c => Object.keys(LABEL).indexOf(c.status), 1], stage:[stageNo, 1],
  headcount:[c => c.headcount || (c.headcountRange ? 1 : null), -1], date:[c => c.date || null, -1]};
function rows() {
  const q = $('search').value.trim().toLowerCase(), f = $('filter').value, s = $('sort').value;
  let v = list.filter(c => (f === 'all' || c.confirmed === (f === 'confirmed')) && (!q || [c.name, c.sector, c.region, c.stage].join(' ').toLowerCase().includes(q)));
  const [get, first] = SORT[s], way = first * flip;
  v.sort((a,b) => { const x = get(a), y = get(b); // missing facts always go last
    return (x == null) - (y == null) || (x < y ? -way : x > y ? way : 0) || a.name.localeCompare(b.name); });
  document.querySelectorAll('.sort').forEach(e => { const on = e.dataset.sort === s; if (on) e.parentNode.setAttribute('aria-sort', way > 0 ? 'ascending' : 'descending'); else e.parentNode.removeAttribute('aria-sort'); });
  $('rows').innerHTML = (showAll ? v : v.slice(0, FEW)).map(c => `<tr>
<td class="c-co"><button class="co" data-open="${c.domain}">${esc(c.name)}</button><span class="sub">${esc(c.sector)}, ${esc(c.region)}</span>${c.sold ? `<span class="sub sold">${link(c.src.sold, c.sold)}</span>` : ''}</td>
<td class="c-stage" data-l="Stage">${esc(c.stage)}${c.stageFrom === 'fund' ? '<span class="sub">Fund’s label</span>' : ''}</td>
<td class="c-round" data-l="Last round">${c.round ? `<span${c.amount ? ' class="nb"' : ''}>${amount(c)}, ${month(c.date)}</span>` + `<span class="sub">${esc(c.round)}</span>` : gap(c)}</td>
<td class="num" data-l="People (est.)">${people(c) || gap(c)}</td>
<td class="num" data-l="Founded">${c.founded || gap(c)}</td>
<td class="c-cover" data-l="Status">${state(c)}</td>
<td class="num c-price" data-l="Yearly price estimate">${c.confirmed ? missing('Already a customer') : custom(c) ? missing(price(c)) : price(c)}</td>
<td class="act"><button class="btn${c.status === 'none' ? '' : ' btn-text'}" data-open="${c.domain}" aria-label="${c.status === 'none' ? 'Invite' : 'View'} ${esc(c.name)}">${c.status === 'none' ? 'Invite' : 'View'}</button></td></tr>`).join('');
  $('empty').hidden = v.length > 0; $('list').hidden = !v.length;
  const shown = showAll ? v.length : Math.min(v.length, FEW), t = v.length ? `${shown < v.length ? `Showing ${shown} of ` : ''}${v.length} ${v.length < list.length ? (v.length === 1 ? 'match' : 'matches') : 'companies'}` : '';
  if ($('count').textContent !== t) $('count').textContent = t;
  $('more').hidden = v.length <= FEW;
  $('more').textContent = showAll ? `Show only ${FEW}` : `Show all ${v.length} companies`;
  $('more').setAttribute('aria-expanded', showAll);
}
// redrawing replaces the buttons, so put keyboard focus back on the same company
const again = (box, d, main) => { const all = [...box.querySelectorAll('[data-open]')].filter(b => b.dataset.open === d); return all.find(b => b.matches('.co') !== main) || all[0]; };
function keep(draw) {
  const a = document.activeElement, box = a && a.closest('#roof,#rows'), d = a && a.dataset.open, main = a && !a.matches('.co');
  draw();
  if (box && d && !a.isConnected) { const b = again(box, d, main); if (b) b.focus({preventScroll:true}); }
}
function render() {
  keep(() => { roof(); summary(); rows(); });
  $('reset').hidden = !changed;
  $('slice').innerHTML = `A selection of ${F.companies.length} from the ${link(F.portfolioUrl, F.portfolioCount.toLocaleString('en-US') + ' companies the fund lists')}: Corgi’s 3 named customers, plus ${F.companies.length - 3} of its other US companies.`;
}
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), 3500); }

function origin(c) {
  if (!c.detailed) return '';
  const n = [c.roundNote, c.amountNote, c.headcountNote, c.foundedNote].filter(Boolean).map(esc);
  if (!c.src) return `<p class="fine">Last round${c.headcount ? ', people (estimate)' : ''} and founding year: Crustdata. ${n.join(' ')}</p>`;
  const s = [['round','Last round'],['headcount','People (estimate)'],['founded','Founding year'],['sold','Sale']].filter(([k]) => c.src[k]).map(([k,t]) => `${t}: ${link(c.src[k], site(c.src[k]))}.`);
  return `<p class="fine">${[...s, ...n].join(' ') || 'No public source found for last round, people or founding year.'}</p>`;
}
// what the invite's question brings back to the fund; the month is made up, so it is tagged
const back = c => `<span class="back">Fund gets back: <b>${c.status === 'quoted' ? 'renews in March' : 'renewal month'}</b></span>${c.status === 'quoted' ? SAMPLE : ''}`;
function show(d) {
  const c = find(d), i = STEPS.indexOf(c.status), n = esc(c.name);
  const mail = (subj, body) => `<div class="mail"><header><p>Email preview, to the founder of ${n}</p><p>${subj}</p></header><div class="txt">${body}</div></div>`;
  const P = {
    none: [`Corgi’s site doesn’t name ${n}, so we can’t tell whether it’s a customer or insured somewhere else. If it isn’t a customer, its founder could get this invite.`, mail('Your insurance, sorted through Alumni Ventures', `<p>Hi,</p><p>As an Alumni Ventures company you can get your business insurance through Corgi. ${custom(c) ? '' : 'The application takes about five minutes and your price comes back online.'}</p><p>${custom(c) ? 'Your company is bigger than Corgi’s published price ranges are meant for, so yours would be a custom quote.' : `For a company at your stage, Corgi’s published range is ${price(c)} a year.`}</p><p>When does your current policy renew?</p><span class="fake">Get your quote</span>`), 'Send sample invite', 'invited', `Sample invite sent to ${c.name}`],
    invited: ['The founder has the invite. When they reply, the fund gets back the month their policy renews. Then the founder fills in a short application.', '<p>In the real version, this moves to “Quoted” by itself as soon as the founder gets a price.</p>', 'Skip ahead to the quote', 'quoted', `${c.name} has a sample quote`],
    quoted: ['The fund has the renewal month, so it knows when to follow up. The founder has a price and can buy online.', mail('Your quote is ready', `<p>Your price is ready to review. The real version would show the actual quote here. ${custom(c) ? 'A company this size needs a custom quote, so no estimate is shown.' : `Until then, the published range for your stage is ${price(c)} a year.`}</p><span class="fake">Review and buy</span>`)],
    confirmed: ['Corgi names this company as a customer on its website.', '']
  }[c.status];
  $('dlg-body').innerHTML = `<div class="dlg-top"><div><h2 id="dlg-h" tabindex="-1" autofocus>${n}</h2><p class="fine">${esc(c.stage)}${c.stageFrom === 'fund' ? ' (fund’s label)' : ''}, ${esc(c.sector)}<br>${link('https://' + c.domain, c.domain)}</p></div>${state(c)}</div>
${made(c) ? `<ol class="steps">${STEPS.map((s,j) => `<li class="${j <= i ? 'done' : ''}"${j === i ? ' aria-current="step"' : ''}>${LABEL[s]}${s === 'invited' ? back(c) : ''}</li>`).join('')}</ol>` : ''}
<p>${P[0]}</p>${P[1]}<p class="fine">${c.confirmed ? '' : 'This is a demo. No email is sent and nobody is contacted.'}</p>${origin(c)}
<div class="dlg-act">${P[2] ? `<button class="btn btn-main" data-to="${P[3]}" data-d="${c.domain}" data-t="${esc(P[4])}">${P[2]}</button>` : ''}<button class="btn" data-close>Close</button></div>`;
  if (!$('dlg').open) { $('dlg-status').textContent = ''; $('dlg').showModal(); }
  $('dlg').scrollTop = 0;
}
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'), t = e.target.closest('[data-to]');
  if (o) {
    const box = o.closest('#roof,#rows'); rove = o.dataset.open;
    opener = {el:o, d:o.dataset.open, box, main:!o.matches('.co'), i:[...box.querySelectorAll('[data-open]')].indexOf(o), was:find(o.dataset.open).status};
    show(o.dataset.open);
  }
  else if (t) { const c = find(t.dataset.d); c.status = t.dataset.to; changed = true; render(); show(c.domain); $('dlg-status').textContent = `${t.dataset.t}.`; $('dlg-h').focus(); }
  else if (e.target.closest('[data-close]') || e.target === $('dlg')) $('dlg').close();
});
// a change redraws the page, so the button that opened the window is gone: focus its replacement, or the next one along
$('dlg').addEventListener('close', () => {
  if (!opener) return;
  const c = find(opener.d), s = $('roof').querySelector(`[data-open="${opener.d}"]`);
  if (c.status !== opener.was) s.classList.add('fresh');
  if (opener.el.isConnected) return;
  const all = [...opener.box.querySelectorAll('[data-open]')];
  (again(opener.box, opener.d, opener.main) || all[Math.min(opener.i, all.length - 1)] || $('filter')).focus();
});
$('more').onclick = () => {
  showAll = !showAll; rows();
  if (showAll) $('rows').children[FEW].querySelector('.co').focus();
  else { $('table-h').scrollIntoView(); $('more').focus({preventScroll:true}); }
};
$('see').onclick = () => {
  const open = $('data').hidden; $('data').hidden = !open;
  $('see').setAttribute('aria-expanded', open); $('see').textContent = open ? 'Hide the data' : 'See the data';
  if (open) { $('table-h').focus({preventScroll:true}); $('table-h').scrollIntoView({behavior: calm() ? 'auto' : 'smooth'}); }
};
$('reset').onclick = () => { changed = false; flip = 1; rove = null; list = fresh(); showAll = false; $('search').value = ''; $('filter').value = 'all'; $('sort').value = 'name'; render(); toast('Demo reset'); $('headline').focus({preventScroll:true}); };
$('clear').onclick = () => { $('search').value = ''; $('filter').value = 'all'; rows(); $('search').focus(); };
$('filter').innerHTML = [['all','All companies'],['confirmed',LABEL.confirmed],['none',LABEL.none]].map(([v,t]) => `<option value="${v}">${t}</option>`).join('');
['search','filter'].forEach(i => $(i).addEventListener('input', rows));
$('sort').addEventListener('input', () => { flip = 1; rows(); });
document.querySelectorAll('.sort').forEach(b => b.onclick = () => { flip = $('sort').value === b.dataset.sort ? -flip : 1; $('sort').value = b.dataset.sort; rows(); });
// the roof is one Tab stop; arrow keys move inside it
$('roof').addEventListener('focusin', e => { const b = e.target.closest('.shingle'); if (!b) return; rove = b.dataset.open; $('roof').querySelectorAll('.shingle').forEach(s => s.tabIndex = s === b ? 0 : -1); });
$('roof').addEventListener('keydown', e => {
  const all = [...$('roof').querySelectorAll('.shingle')], i = all.indexOf(e.target), to = {ArrowLeft:i-1, ArrowRight:i+1, ArrowUp:i-cols, ArrowDown:i+cols, Home:0, End:all.length-1}[e.key];
  if (i < 0 || to === undefined || e.metaKey || e.ctrlKey || e.altKey) return;
  e.preventDefault(); if (all[to]) all[to].focus();
});
let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; keep(roof); } });

const web = F.companies.filter(c => c.src && Object.keys(c.src).length).length, day = new Date(F.readOn + 'T12:00').toLocaleDateString('en-US', {day:'numeric', month:'long', year:'numeric'});
$('sample-of').textContent = `Showing ${F.companies.length} of the ${F.portfolioCount.toLocaleString('en-US')} companies ${F.name} lists. The real version would show them all.`;
$('funds').innerHTML = [{name: F.name, listed: F.portfolioCount, listedUrl: F.portfolioUrl, customers: F.companies.filter(c => c.confirmed).map(c => ({name: c.name, url: F.portfolioUrl})), here: true}, ...F.otherFunds]
  .map(f => `<tr><th scope="row">${esc(f.name)}${f.here ? '<span class="sub">Shown on this page</span>' : ''}</th><td data-l="Companies on its site">${link(f.listedUrl, f.listed.toLocaleString('en-US'))}</td><td data-l="Named Corgi customers it backs"><ul>${f.customers.map(c => `<li><span class="key s-confirmed"></span>${link(c.url, c.name)}</li>`).join('')}</ul></td></tr>`).join('');
$('funds-note').innerHTML = `All three are on ${link(F.partnerUrl, 'Corgi’s partner page')}. Company counts are from each fund’s own site, read on ${day}, and may not be the full portfolio. Each customer links to the page showing the investment. There may be others we couldn’t confirm.`;
$('sources').innerHTML = `<ul>
<li><a href="${F.portfolioUrl}" target="_blank" rel="noopener">The fund’s own portfolio page</a> gives the company list, sector, region and the stage where it says “Fund’s label”. Read on ${day}.</li>
<li>Last round, people and founding year come from Crustdata, a company database, for ${F.crustdata} companies, and from news reports and public company profiles for ${web} more. Select a company in the roof to see its sources. All headcounts are estimates. “Not disclosed” means we found no public figure, or sources disagreed.</li>
<li><a href="${F.confirmedUrl}" target="_blank" rel="noopener">Corgi’s customer page</a> names the 3 confirmed customers. “Not confirmed” only means that page doesn’t name the company. It may still be a customer, or have insurance somewhere else.</li>
<li><a href="${F.pricesUrl}" target="_blank" rel="noopener">Corgi’s published price ranges</a> give the estimates. They are not quotes. Where only the fund’s label is known, “Early” is priced as Series A and “Growth” as Series B or later. We mark a company “Needs a custom quote” if it would be priced as Series A or earlier but raised $100M or more in its last round, or has 200 or more people. That cutoff is ours, not Corgi’s.</li></ul>`;
render();
})();
