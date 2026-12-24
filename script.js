// Render Apple (iPhone) Emojis consistently across Android, Windows & Mac
const APPLE_EMOJI_MAP = {
  '⚠️': '26a0-fe0f',
  '🚀': '1f680',
  '🛡️': '1f6e1-fe0f',
  '⚡': '26a1',
  '⏱️': '23f1-fe0f',
  '🎲': '1f3b2',
  '📐': '1f4d0',
  '🌟': '1f31f',
  '🛠️': '1f6e0-fe0f',
  '📈': '1f4c8',
  '📚': '1f4da',
  '🔥': '1f525',
  '👩‍🏫': '1f469-200d-1f3eb'
};

function applyAppleEmojis(root = document.body) {
  const keys = Object.keys(APPLE_EMOJI_MAP).sort((a, b) => b.length - a.length);
  const regex = new RegExp(keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const nodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (node.parentElement && ['SCRIPT', 'STYLE'].includes(node.parentElement.tagName)) continue;
    if (regex.test(node.nodeValue)) nodes.push(node);
    regex.lastIndex = 0;
  }

  nodes.forEach((textNode) => {
    const frag = document.createDocumentFragment();
    const parts = textNode.nodeValue.split(regex);
    const matches = textNode.nodeValue.match(regex) || [];

    parts.forEach((part, idx) => {
      if (part) frag.appendChild(document.createTextNode(part));
      if (matches[idx]) {
        const emoji = matches[idx];
        const code = APPLE_EMOJI_MAP[emoji];
        const img = document.createElement('img');
        img.src = `https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64/${code}.png`;
        img.alt = emoji;
        img.className = 'apple-emoji';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.width = 20;
        img.height = 20;
        img.onerror = () => img.replaceWith(document.createTextNode(emoji));
        frag.appendChild(img);
      }
    });

    textNode.parentNode.replaceChild(frag, textNode);
  });
}

if ('requestIdleCallback' in window) { requestIdleCallback(() => applyAppleEmojis(), { timeout: 600 }); } else { setTimeout(() => applyAppleEmojis(), 80); }

// FAQ Accordion
document.querySelectorAll('.faq-row').forEach((row) => {
  const btn = row.querySelector('.faq-btn');
  const panel = row.querySelector('.faq-panel');

  btn.addEventListener('click', () => {
    const isOpen = row.classList.contains('open');
    document.querySelectorAll('.faq-row').forEach((other) => {
      other.classList.remove('open');
      other.querySelector('.faq-btn').setAttribute('aria-expanded', 'false');
      other.querySelector('.faq-panel').style.maxHeight = null;
    });

    if (!isOpen) {
      row.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      panel.style.maxHeight = `${panel.scrollHeight}px`;
    }
  });
});

// Checkout & Upsell Modals
const modal = document.getElementById('checkoutModal');
const closeModal = document.getElementById('closeModal');
const selectedPlanTag = document.getElementById('selectedPlanTag');
const checkoutSummary = document.getElementById('checkoutSummary');
const submitCheckoutBtn = document.getElementById('submitCheckoutBtn');
const checkoutForm = document.getElementById('checkoutForm');
const checkoutFeedback = document.getElementById('checkoutFeedback');

const upsellModal = document.getElementById('upsellModal');
const closeUpsell = document.getElementById('closeUpsell');
const basicPlanBtn = document.getElementById('basicPlanBtn');
const acceptUpsellBtn = document.getElementById('acceptUpsellBtn');
const declineUpsellBtn = document.getElementById('declineUpsellBtn');

let currentPlan = 'Plano Premium';
let currentPrice = 'R$ 27,00';

function openCheckout(plan, price) {
  currentPlan = plan;
  currentPrice = price;
  selectedPlanTag.textContent = currentPlan.toUpperCase();
  checkoutSummary.innerHTML = `Você escolheu o <strong>${currentPlan}</strong> por <strong>${currentPrice}</strong> (acesso vitalício + 7 dias de garantia).`;
  submitCheckoutBtn.textContent = `Ir para pagamento (${currentPrice}) →`;
  checkoutFeedback.hidden = true;
  modal.hidden = false;
  document.getElementById('leadName')?.focus();
}

document.querySelectorAll('.open-checkout').forEach((btn) => {
  btn.addEventListener('click', () => {
    openCheckout(btn.dataset.plan || 'Plano Premium', btn.dataset.price || 'R$ 27,00');
  });
});

// Basic plan button triggers R$ 19,90 Upsell Popup
basicPlanBtn?.addEventListener('click', () => {
  upsellModal.hidden = false;
});

closeUpsell?.addEventListener('click', () => {
  upsellModal.hidden = true;
});

upsellModal?.addEventListener('click', (e) => {
  if (e.target === upsellModal) upsellModal.hidden = true;
});

acceptUpsellBtn?.addEventListener('click', () => {
  upsellModal.hidden = true;
  openCheckout('Plano Completo (Oferta Especial)', 'R$ 19,90');
});

declineUpsellBtn?.addEventListener('click', () => {
  upsellModal.hidden = true;
  openCheckout('Plano Básico', 'R$ 10,00');
});

closeModal?.addEventListener('click', () => {
  modal.hidden = true;
});

modal?.addEventListener('click', (e) => {
  if (e.target === modal) modal.hidden = true;
});

checkoutForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('leadName').value.trim();
  const email = document.getElementById('leadEmail').value.trim();
  checkoutFeedback.hidden = false;
  checkoutFeedback.textContent = `Perfeito, ${name}! Redirecionando ${email} para o checkout do ${currentPlan} (${currentPrice}). Conecte aqui seu link da Hotmart, Kiwify ou Eduzz.`;
});
