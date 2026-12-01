import '../src/index.css';
import { enhance, toast } from '../src/javascript/index.ts';
export const dispose = enhance(document);
const announce = (message) => {
  const status = document.querySelector('#example-status');
  if (status) status.textContent = message;
};
function download(name, content, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
document.querySelectorAll('[data-local-form]').forEach((form) =>
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const message = form.dataset.localForm;
    const localStatus = form.querySelector('[role="status"]');
    if (localStatus) localStatus.textContent = message;
    else announce(message);
  }),
);
document.querySelectorAll('[data-plan]').forEach((button) =>
  button.addEventListener('click', () => {
    document.querySelector('#selected-plan').textContent = button.dataset.plan;
  }),
);
document.querySelectorAll('[data-theme]').forEach((control) =>
  control.addEventListener('change', () => {
    document.documentElement.dataset.upTheme = control.value;
  }),
);
document.querySelectorAll('[data-save-article]').forEach((button) => {
  const key = 'unpolished-article-' + button.dataset.saveArticle;
  try {
    if (localStorage.getItem(key) === 'saved') {
      button.setAttribute('aria-pressed', 'true');
      button.textContent = 'Saved';
    }
  } catch {
    /* Storage is optional. */
  }
  button.addEventListener('click', () => {
    const selected = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = selected ? 'Saved' : 'Save article';
    try {
      localStorage.setItem(key, selected ? 'saved' : '');
    } catch {
      /* State remains usable in memory. */
    }
    announce(selected ? 'Article saved in this browser.' : 'Article removed from saved items.');
  });
});
document.querySelectorAll('[data-copy]').forEach((button) =>
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById(button.dataset.copy).textContent);
      announce('Code copied.');
    } catch {
      announce('Select and copy the code manually. Clipboard access is unavailable.');
    }
  }),
);
const filter = document.querySelector('[data-filter-items]');
const category = document.querySelector('[data-category]');
function filterItems() {
  let count = 0;
  document.querySelectorAll('[data-filter-item]').forEach((item) => {
    const query = filter?.value.toLowerCase() || '';
    const group = category?.value || 'all';
    item.hidden = !(
      item.textContent.toLowerCase().includes(query) &&
      (group === 'all' || item.dataset.category === group)
    );
    if (!item.hidden) count++;
  });
  const status = document.querySelector('#filter-status');
  if (status) status.textContent = `${count} results`;
}
filter?.addEventListener('input', filterItems);
category?.addEventListener('change', filterItems);
document.querySelector('[data-api-demo]')?.addEventListener('click', () => {
  document.querySelector('#api-output').textContent = JSON.stringify(
    { demo: true, id: 'evt_example', type: 'project.created', delivered: true, latency_ms: 42 },
    null,
    2,
  );
  announce('Local example response rendered. No network request was sent.');
});
const memberInput = document.querySelector('#member-count');
memberInput?.addEventListener('input', () => {
  document.querySelector('#member-value').textContent = memberInput.value;
  document.querySelector('#hours-value').textContent = String(Number(memberInput.value) * 3);
});
const period = document.querySelector('#period');
const metrics = {
  week: [12840, 842, 6.6, [120, 180, 140, 220, 260, 190, 300]],
  month: [48210, 3271, 6.8, [180, 230, 200, 290, 240, 310, 360]],
  quarter: [142680, 9812, 6.9, [200, 290, 250, 340, 310, 390, 430]],
};
function setPeriod() {
  const values = metrics[period.value];
  ['visitors', 'conversions', 'rate'].forEach((id, index) => {
    document.querySelector('#metric-' + id).textContent =
      values[index].toLocaleString('en-US') + (id === 'rate' ? '%' : '');
  });
  document.querySelectorAll('[data-chart-bar]').forEach((bar, index) => {
    const height = values[3][index] / 2;
    bar.setAttribute('height', String(height));
    bar.setAttribute('y', String(240 - height));
  });
  document.querySelector('#chart-description').textContent =
    `Illustrative traffic across seven intervals: ${values[3].join(', ')} visits.`;
  announce('Sample metrics updated for the selected period.');
}
period?.addEventListener('change', setPeriod);
document.querySelector('[data-export-csv]')?.addEventListener('click', () => {
  const rows = [
    ['Page', 'Views', 'Conversions'],
    ...[...document.querySelectorAll('#analytics-table tbody tr')].map((row) =>
      [...row.cells].map((cell) => cell.textContent.trim()),
    ),
  ];
  download(
    'signal-sample-data.csv',
    rows
      .map((row) => row.map((cell) => '"' + cell.replaceAll('"', '""') + '"').join(','))
      .join('\n'),
    'text/csv',
  );
  announce('Sample analytics exported as CSV.');
});
document.querySelector('[data-sort-views]')?.addEventListener('click', (event) => {
  const th = event.target.closest('th');
  const descending = th.getAttribute('aria-sort') !== 'descending';
  th.setAttribute('aria-sort', descending ? 'descending' : 'ascending');
  const body = document.querySelector('#analytics-table tbody');
  [...body.rows]
    .sort(
      (a, b) =>
        (Number(a.cells[1].textContent.replaceAll(',', '')) -
          Number(b.cells[1].textContent.replaceAll(',', ''))) *
        (descending ? -1 : 1),
    )
    .forEach((row) => body.append(row));
});
const products = {
  notebook: ['Grid notebook', 18],
  lamp: ['Block desk lamp', 68],
  mug: ['Everyday mug', 24],
  tray: ['Catch-all tray', 32],
};
let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem('unpolished-cart') || '{}');
  for (const key of Object.keys(products))
    if (Number.isInteger(saved[key]) && saved[key] > 0 && saved[key] <= 99) cart[key] = saved[key];
} catch {
  /* Empty cart is the fallback. */
}
function renderCart() {
  const target = document.querySelector('#cart-items');
  if (!target) return;
  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  document.querySelector('#cart-count').textContent = String(count);
  target.replaceChildren();
  let total = 0;
  for (const [id, quantity] of Object.entries(cart)) {
    const [name, price] = products[id];
    total += price * quantity;
    const row = document.createElement('li');
    row.className = 'up-cluster up-justify-between';
    const text = document.createElement('span');
    text.textContent = `${name} × ${quantity} — $${price * quantity}`;
    const remove = document.createElement('button');
    remove.className = 'up-btn up-btn-ghost up-btn-sm';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + name);
    remove.addEventListener('click', () => {
      const restoreFocus = document.activeElement === remove;
      const removedIndex = Object.keys(cart).indexOf(id);
      delete cart[id];
      renderCart();
      if (restoreFocus) {
        const remaining = target.querySelectorAll('button');
        const next =
          remaining[Math.min(removedIndex, remaining.length - 1)] ??
          document.querySelector('#cart-dialog [data-up-close]');
        next?.focus();
      }
      announce(name + ' removed.');
    });
    row.append(text, remove);
    target.append(row);
  }
  if (!count) {
    const empty = document.createElement('li');
    empty.textContent = 'Your cart is empty.';
    target.append(empty);
  }
  document.querySelector('#cart-total').textContent = '$' + total;
  document.querySelector('[data-export-order]').disabled = count === 0;
  try {
    localStorage.setItem('unpolished-cart', JSON.stringify(cart));
  } catch {
    /* Memory cart still works. */
  }
}
document.querySelectorAll('[data-add-product]').forEach((button) =>
  button.addEventListener('click', () => {
    const id = button.dataset.addProduct;
    cart[id] = Math.min((cart[id] || 0) + 1, 99);
    renderCart();
    toast(products[id][0] + ' added to your demo cart.');
  }),
);
document.querySelector('[data-export-order]')?.addEventListener('click', () => {
  download(
    'odd-objects-demo-order.json',
    JSON.stringify(
      {
        demo: true,
        currency: 'USD',
        items: Object.entries(cart).map(([id, quantity]) => ({
          id,
          name: products[id][0],
          unitPrice: products[id][1],
          quantity,
        })),
      },
      null,
      2,
    ),
    'application/json',
  );
  announce('Demo order summary exported. No payment or order was placed.');
});
renderCart();
