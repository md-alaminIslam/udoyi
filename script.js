// Put your WhatsApp number here, with country code and no + sign, e.g. '8801XXXXXXXXX'.
// While it is empty, every contact button opens the form on udoyi.com.
const WHATSAPP = '';

if (WHATSAPP) {
  document.querySelectorAll('[data-contact]').forEach(a => { a.href = 'https://wa.me/' + WHATSAPP; });
  document.querySelectorAll('[data-label]').forEach(s => { s.textContent = 'WhatsApp us'; });
}

const day = [
  { sky: '#C6B8FF', ink: '#0E0F13', sun: '#FF5C22', product: 'Dokanbase', title: 'Last night’s orders are already in one list', text: 'Customers ordered while you slept. Nothing to copy from messages into a notebook.', rows: [['Orders since closing', '14'], ['Paid by bKash or Nagad', '9'], ['Cash on delivery', '5']] },
  { sky: '#FFC526', ink: '#0E0F13', sun: '#FF5C22', product: 'Dokanbase', title: 'The shop opens with the stock counted', text: 'Every sale takes the item off the shelf count, so you know what to buy today.', rows: [['Cotton shirt, L', '3 left'], ['Cotton shirt, M', '21 left'], ['Parcels ready for courier', '11']] },
  { sky: '#2A50F0', ink: '#FFFFFF', sun: '#FFC526', product: 'Udoyi ISP', title: 'Bills go out, payments come in', text: 'Each subscriber gets the right bill. A paid bill keeps the line on, an ended plan stops it.', rows: [['Bills sent', '412'], ['Paid today', '37'], ['Plans ending today', '9']] },
  { sky: '#FF5C22', ink: '#0E0F13', sun: '#FFC526', product: 'Custom AI automation', title: 'The common questions answer themselves', text: 'AI drafts the reply. You read it and press send, or change it first.', rows: [['Replies drafted', '26'], ['Waiting for you', '2'], ['Invoices read into the sheet', '8']] },
  { sky: '#0E0F13', ink: '#FFFFFF', sun: '#FF5C22', product: 'Closing time', title: 'The day’s sum is done. Lock the door.', text: 'Sales, payments and dues are added up as they happen, so there is nothing left to add at night.', rows: [['Sales today', '৳62,630'], ['Still to collect', '৳8,400'], ['Sums to do by hand', '0']] }
];
const $ = id => document.getElementById(id);
const range = $('sun');
const stops = [...document.querySelectorAll('.stop')];
let shown = -1;

function setHour(hour) {
  const i = Math.round((hour - 6) / 3);
  const angle = Math.PI * (1 - (hour - 6) / 12);
  range.value = hour;
  $('sundisc').setAttribute('cx', 600 + 520 * Math.cos(angle));
  $('sundisc').setAttribute('cy', 330 - 270 * Math.sin(angle));
  if (i === shown) return;
  shown = i;
  const s = day[i];
  $('hero').style.backgroundColor = s.sky;
  $('hero').style.color = s.ink;
  $('sundisc').setAttribute('fill', s.sun);
  range.setAttribute('aria-valuetext', stops[i].textContent);
  $('d-product').textContent = s.product;
  $('d-title').textContent = s.title;
  $('d-text').textContent = s.text;
  $('d-rows').replaceChildren(...s.rows.map(([a, b]) => {
    const row = document.createElement('div'), l = document.createElement('span'), v = document.createElement('strong');
    row.className = 'row'; l.textContent = a; v.textContent = b; row.append(l, v);
    return row;
  }));
  stops.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
}
range.addEventListener('input', () => setHour(Number(range.value)));
stops.forEach(b => b.addEventListener('click', () => setHour(Number(b.dataset.h))));
setHour(9);

let sent = false;
$('ai-send').addEventListener('click', () => {
  sent = !sent;
  $('ai-send').textContent = sent ? 'Undo' : 'Send the reply';
  $('ai-note').textContent = sent ? 'Sent. The customer has an answer and you typed nothing.' : 'Read it, change a word if you like, then send.';
});
