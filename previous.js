const periodSelect = document.getElementById('summary-period');
const previousPanel = document.getElementById('previous-summary');
let periodRequest = 0;

function renderPrevious(report) {
  if (!Array.isArray(report.rows) || !Array.isArray(report.cards)) {
    throw new Error('Обновите обработчик last_month в Apps Script.');
  }
  const cells = (values, tag) => values.map(v => '<'+tag+'>'+esc(v)+'</'+tag+'>').join('');
  const cards = report.cards.map(([label,value,detail]) =>
    '<div class="kpi"><div class="k-label">'+esc(label)+'</div><div class="k-value">'+esc(value || '—')+'</div><div class="k-sub">'+esc(detail)+'</div></div>').join('');
  previousPanel.innerHTML = '<h3>'+esc(report.month)+'</h3><div class="kpis">'+cards+'</div>'+
    '<div class="table-wrap"><table class="previous-grid"><thead><tr>'+cells(report.headers,'th')+'</tr></thead><tbody>'+
    report.rows.map(row => '<tr>'+cells(row,'td')+'</tr>').join('')+'</tbody><tfoot><tr>'+
    cells(report.totals,'td')+'</tr></tfoot></table></div>';
}
periodSelect.onchange = async () => {
  const request = ++periodRequest;
  const previous = periodSelect.value === 'previous';
  document.getElementById('current-summary').hidden = previous;
  previousPanel.hidden = !previous;
  if (!previous) return;
  previousPanel.textContent = 'Загрузка прошлого месяца…';
  try {
    const report = await api('last_month');
    if (request === periodRequest) renderPrevious(report);
  } catch (err) {
    if (request === periodRequest) previousPanel.textContent = 'Не удалось загрузить прошлый месяц. '+err.message;
  }
};
