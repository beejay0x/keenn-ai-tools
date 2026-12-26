{
const HANDLE = 'keenn_eth';
const $ = id => document.getElementById(id);
const steps = [...document.querySelectorAll('.step')];
let at = 0;
let done = [false, false, false];
let currentId = null;

function parsePost(value) {
  const v = value.trim();
  const m = v.match(/^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/(\w+)\/status\/(\d+)(?:\/(?:photo|video)\/\d+)?\/?(?:[?#][^\s]*)?$/i);
  return m && m[1].toLowerCase() === HANDLE.toLowerCase() ? m[2] : null;
}

function draw() {
  steps.forEach((s, i) => { s.hidden = i !== at; });
  [...$('bar').children].forEach((b, i) => b.classList.toggle('on', i <= at));
  $('pos').textContent = at === 3 ? 'Complete' : (at + 1) + ' / 4';
  $('cardLabel').textContent = at === 3 ? 'AI directory' : 'How it works';
  $('intro').hidden = at === 3;
  $('back').disabled = at === 0;
  $('next').disabled = at === 3 || !done[at];
  $('next').textContent = at === 2 ? 'Unlock →' : 'Next →';
  $('nav').hidden = at === 3;
  $('count').textContent = done.filter(Boolean).length + ' of 3 steps done';
  $('followMsg').textContent = done[1] ? 'Step marked complete. Continue when you return.' : '';
  $('repostMsg').textContent = done[2] ? 'Step marked complete. Unlock the directory when you return.' : '';
}

function check() {
  const id = parsePost($('link').value);
  const v = $('link').value.trim();
  if (id !== currentId) {
    done[2] = false;
    currentId = id;
  }
  done[0] = !!id;
  $('msg').textContent = id ? 'Link added.' : v ? 'That needs to be a link to a post by @' + HANDLE + '.' : '';
  $('link').setAttribute('aria-invalid', String(!!v && !id));
  if (id) $('repost').href = 'https://x.com/intent/retweet?tweet_id=' + id;
  else $('repost').removeAttribute('href');
  draw();
}

function advance() {
  if (at < 3 && done[at]) {
    at++;
    draw();
    if (at === 3) window.scrollTo({top: 0});
  }
}

$('link').addEventListener('input', check);
$('linkForm').addEventListener('submit', e => {
  e.preventDefault();
  check();
  if (!done[0] && !$('link').value.trim()) $('msg').textContent = 'Paste a link to a post by @' + HANDLE + '.';
  advance();
});
$('paste').addEventListener('click', async () => {
  try {
    $('link').value = await navigator.clipboard.readText();
    check();
  } catch {
    $('link').focus();
    $('msg').textContent = 'Your browser blocked the button. Paste into the box instead.';
  }
});
for (const [id, index] of [['follow', 1], ['repost', 2]]) {
  const mark = () => {
    if (at !== index || !done[0]) return;
    done[index] = true;
    draw();
  };
  $(id).addEventListener('click', mark);
  $(id).addEventListener('auxclick', e => { if (e.button === 1) mark(); });
}
$('back').addEventListener('click', () => { if (at > 0) { at--; draw(); } });
$('next').addEventListener('click', advance);
check();
}
