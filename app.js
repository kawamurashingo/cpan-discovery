"use strict";
const sections = [...document.querySelectorAll('[data-lang]')];
const searchInputs = [...document.querySelectorAll('[data-search]')];
function filter(query) {
  const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  for (const section of sections) {
    let count = 0;
    const cards = [...section.querySelectorAll('article')];
    for (const card of cards) {
      const haystack = (card.textContent + ' ' + (card.dataset.keywords || '')).toLocaleLowerCase();
      card.hidden = !words.every(word => haystack.includes(word));
      if (!card.hidden) count++;
    }
    const empty = section.querySelector('[data-empty]');
    if (empty) empty.hidden = count !== 0;
    section.querySelector('[data-count]').textContent = section.dataset.lang === 'ja' ? count + ' / ' + cards.length + ' 件' : count + ' of ' + cards.length + ' modules';
  }
}
function lang(value) {
  document.documentElement.lang = value;
  for (const section of sections) section.hidden = section.dataset.lang !== value;
  for (const key of ['en', 'ja']) document.getElementById(key).setAttribute('aria-pressed', String(key === value));
  try { localStorage.setItem('cpan-discovery-language', value); } catch (_) { /* storage optional */ }
}
for (const key of ['en', 'ja']) document.getElementById(key).addEventListener('click', () => lang(key));
for (const input of searchInputs) input.addEventListener('input', () => {
  for (const other of searchInputs) if (other !== input) other.value = input.value;
  filter(input.value);
});
try { if (localStorage.getItem('cpan-discovery-language') === 'ja') lang('ja'); } catch (_) { /* storage optional */ }
filter('');
