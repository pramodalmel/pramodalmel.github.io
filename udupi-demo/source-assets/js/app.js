const form = document.getElementById('bill-form');
const result = document.getElementById('bill-result');
const inr = value => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(value);
const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[ch]));
form.addEventListener('submit', async event => {
  event.preventDefault();
  result.hidden = false;
  result.innerHTML = '<p>Calculating…</p>';
  const payload = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch('/bill',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to calculate the bill.');
    const rows = data.items.map(item => `<div class="bill-line"><span>${escapeHtml(item.name)} × ${item.quantity}</span><span>${inr(item.line_total)}</span></div>`).join('');
    const receiptRows = data.items.map(item => `<tr><td>${escapeHtml(item.name)}</td><td class="num">${item.quantity}</td><td class="num">${inr(item.unit_price)}</td><td class="num">${inr(item.line_total)}</td></tr>`).join('');
    result.innerHTML = `
      <div class="screen-bill">
        <h3>Bill ${escapeHtml(data.bill_no)}</h3>
        <p class="muted">${escapeHtml(data.date)} · ${escapeHtml(data.customer_name)}</p>
        ${rows}
        <div class="bill-line"><span>Food subtotal</span><b>${inr(data.subtotal)}</b></div>
        <div class="bill-line"><span>Service charge (10%)</span><span>${inr(data.service_charge)}</span></div>
        <div class="bill-line"><span>GST (18%)</span><span>${inr(data.gst)}</span></div>
        <div class="bill-line bill-total"><span>Grand total</span><span>${inr(data.total)}</span></div>
        <button type="button" class="button" id="print-bill">Print bill ↗</button>
      </div>
      <section id="print-receipt" aria-label="Udupi Restaurant receipt">
        <header class="receipt-brand">
          <span class="brand-mark receipt-mark">UR</span>
          <div><div class="receipt-name">UDUPI RESTAURANT</div><div class="receipt-tagline">South Indian Kitchen</div></div>
        </header>
        <div class="receipt-title">BILL / RECEIPT</div>
        <div class="receipt-meta">
          <div><span>Bill number</span><strong>${escapeHtml(data.bill_no)}</strong></div>
          <div><span>Date &amp; time</span><strong>${escapeHtml(data.date)}</strong></div>
          <div><span>Customer</span><strong>${escapeHtml(data.customer_name)}</strong></div>
        </div>
        <table class="receipt-items">
          <thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead>
          <tbody>${receiptRows}</tbody>
        </table>
        <div class="receipt-totals">
          <div><span>Food subtotal</span><strong>${inr(data.subtotal)}</strong></div>
          <div><span>Service charge (10%)</span><strong>${inr(data.service_charge)}</strong></div>
          <div><span>GST (18%)</span><strong>${inr(data.gst)}</strong></div>
          <div class="receipt-grand"><span>Grand total</span><strong>${inr(data.total)}</strong></div>
        </div>
        <footer class="receipt-footer"><strong>Thank you for visiting Udupi Restaurant!</strong><span>We hope to serve you again.</span></footer>
      </section>`;
    document.getElementById('print-bill').addEventListener('click', () => window.print());
  } catch (error) {
    result.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`;
  }
});
