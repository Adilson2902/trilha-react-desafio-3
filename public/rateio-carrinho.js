// In-memory comparison tool. Only an explicit export moves data out of this page.
(function () {
  'use strict';
  if (
    typeof window === 'undefined' ||
    !window.customElements ||
    !window.HTMLDialogElement
  )
    return;

  const slug = 'rateio-carrinho';
  const title = 'Simular pagamento';
  const accent = '#284f92';
  const enUS = false;
  const hint =
    'Frete, cupom e parcelamento são hipóteses. A simulação não altera o carrinho. A diferença de centavos vai para as primeiras parcelas.';
  const fields = [
    ['Produtos (R$)', 0, 1000000, 0.01],
    ['Pares', 1, 1000],
    ['Frete (R$)', 0, 1000000, 0.01],
    ['Desconto nos produtos (%)', 0, 100, 0.1],
    ['Parcelas', 1, 24],
    ['Limite por parcela (R$)', 0, 1000000, 0.01],
  ];
  const examples = [
    ['À vista', [349.9, 2, 25, 10, 1, 350]],
    ['Parcelado', [349.9, 2, 25, 0, 3, 120]],
  ];
  function analyze([price, pairs, freight, discount, parts, limit]) {
    const gross = Math.round(price * 100),
      saving = Math.round((gross * Math.round(discount * 10)) / 1000),
      total = gross - saving + Math.round(100 * freight),
      base = Math.floor(total / parts),
      extra = total % parts;
    return {
      'Economia com cupom': real(saving / 100),
      'Total com entrega': real(total / 100),
      'Média por par': real(total / 100 / pairs),
      'Peso do frete': total ? num((freight * 10000) / total) + '%' : 'Sem custo',
      'Parcelas regulares': parts - extra + ' × ' + real(base / 100),
      'Parcelas com centavo extra': extra
        ? extra + ' × ' + real((base + 1) / 100)
        : 'Nenhuma',
      'Margem na maior parcela': real(limit - Math.ceil(total / parts) / 100),
      'Parcelas mínimas pelo limite': limit
        ? Math.max(1, Math.ceil(total / Math.round(limit * 100)))
        : total
          ? 'Sem limite disponível'
          : 1,
      'Produtos após desconto': real((gross - saving) / 100),
      'Maior parcela prevista': real(Math.ceil(total / parts) / 100),
    };
  }
  function contextAction(parent, apply, say) {
    button(parent, 'Usar meu carrinho', () => {
      const rows = Array.from(document.querySelectorAll('tr[data-testid=product]'));
      if (!rows.length) {
        say('Carrinho vazio.');
        return;
      }
      const sum = rows.reduce(
        (n, row) =>
          n +
          Number(
            row.querySelector('td:nth-child(4) strong').textContent.replace(/\D/g, ''),
          ),
        0,
      );
      const pairs = rows.reduce(
        (n, row) => n + Number(row.querySelector('[data-testid=product-amount]').value),
        0,
      );
      apply({ 0: sum / 100, 1: pairs });
    });
  }

  const t = (pt, en) => (enUS ? en : pt);
  const lang = t('pt-BR', 'en-US');
  function num(value, digits = 2) {
    return Number(value).toLocaleString(lang, { maximumFractionDigits: digits });
  }
  function real(amount) {
    return amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
  function duration(minutes) {
    const total = Math.round(minutes),
      h = Math.floor(total / 60),
      m = total % 60;
    return [h ? h + ' h' : '', m || !h ? m + ' min' : ''].filter(Boolean).join(' ');
  }
  function time(minutes) {
    const total = Math.round(minutes),
      day = Math.floor(total / 1440),
      within = total - day * 1440;
    const pad = (n) => String(n).padStart(2, '0');
    return (
      pad(Math.floor(within / 60)) +
      ':' +
      pad(within % 60) +
      (day ? ' (' + (day > 0 ? '+' : '') + day + ' d)' : '')
    );
  }
  function clockValue(s) {
    const [h, m] = s.split(':').map(Number);
    return h * 60 + m;
  }

  const tag = 'plan-' + slug;
  if (customElements.get(tag)) return;
  const style = `
:host {display:block; font: 500 15px/1.45 system-ui,sans-serif; color:#172338; text-align:left; text-transform:none; letter-spacing:normal; min-width:0; isolation:isolate; color-scheme:light}
* {box-sizing:border-box; min-width:0; overflow-wrap:anywhere}
[hidden] {display:none!important}
dialog {color:#172338;background:#f5f6f9;border:0;border-radius:20px;padding:0;width:min(940px,96vw);max-width:96vw;max-height:92vh;max-height:92dvh;margin:auto;box-shadow:0 25px 110px #07132d50;overscroll-behavior:contain}
dialog::backdrop {background:#07162abf}
h2,h3,p {margin:0}
h2 {font-size:clamp(20px,3vw,26px);line-height:1.2;letter-spacing:-.03em}
h3,summary {font-size:17px;font-weight:750}
p {color:#4d5b71}
.wrap {padding:clamp(12px,3vw,24px);display:grid;gap:16px}
.head,.row {display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.head {position:sticky;top:0;z-index:2;justify-content:space-between;flex-wrap:nowrap;background:#fff;padding:12px clamp(12px,3vw,24px); border-bottom:1px solid #dce1e9}
button,select,input,textarea {font:inherit;border:1px solid #a3afc4;min-height:42px;padding:8px 11px;background:#fff;color:#172338;border-radius:9px;max-width:100%}
button {cursor:pointer;font-size:14px;font-weight:650;line-height:1.35}
button:hover,summary:hover {box-shadow:0 0 0 2px var(--accent)}
button:disabled{opacity:.55;cursor:default;box-shadow:none}
button[aria-pressed=true],button.solid,.launch {background:var(--accent);color:#fff;border-color:var(--accent)}
.launch {display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:10px 16px;margin:10px 1px;box-shadow:0 2px 7px #0f172a17}
.launch::before{content:'';display:inline-block;width:14px;height:15px;flex:none;background:linear-gradient(currentColor 0 0) bottom left/3px 50% no-repeat,linear-gradient(currentColor 0 0) bottom center/3px 100% no-repeat,linear-gradient(currentColor 0 0) bottom right/3px 70% no-repeat}
:focus-visible{outline:3px solid #1975ef;outline-offset:2px}
input,select,textarea {display:block;font-size:16px;width:100%;margin-top:4px}
textarea {resize:vertical}
label {font-weight:600;font-size:14px}
input:invalid {border-color:#b31f44;box-shadow:inset 0 0 0 1px #b31f44}
small {display:block;font-weight:500;color:#536076}
.cols {display:grid;align-items:start;gap:14px;grid-template-columns:1fr 1fr}
.card {border-radius:16px;padding:16px;background:#fff;border:1px solid #dce1e9;display:grid;gap:13px}
.fields {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;align-items:end}
table {width:100%;table-layout:fixed;border-collapse:collapse;font-variant-numeric:tabular-nums}
th,td {padding:10px 6px;text-align:right;border-bottom:1px solid #dee4eb;font-size:14px}
th:first-child {width:40%;font-weight:550;text-align:left}
tr.different td {background:#f3f6fa}
td.active {font-weight:750;color:var(--accent)}
summary {cursor:pointer;padding-block:5px}
details .row {margin-top:10px}
.archive {display:grid;gap:8px;margin-top:12px}
.archive article {border-top:1px solid #dce1e9;padding-top:12px}
.archive p {white-space:pre-wrap}
[role=status] {font-weight:650;color:var(--accent)}
[role=alert]{color:#9b1938}
.head button {flex:none;white-space:nowrap}
.explore {background:#fff;border:1px solid #c7d4e6;padding:10px 16px;border-radius:14px}
.explore summary{color:var(--accent)}
.explore .settings {display:grid;gap:12px;padding:10px 0}
.explore .row {margin-top:0}
.explore th:first-child{width:35%}
.explore th:last-child{width:29%}
.explore button {padding:7px 9px}
.explore .row[role=group] button{font-variant-numeric:tabular-nums}
.explore select {text-overflow:ellipsis}
@media(min-width:761px){
  .explore .settings{grid-template-columns:4fr 5fr;align-items:start;column-gap:30px;grid-template-rows:auto auto auto auto auto 1fr}
  .explore .settings > :not(table){grid-column:1}
  .explore table{grid-column:2;grid-row:1/7}
}
@media(max-width:425px){.explore{padding:8px 10px}.explore td button{padding:7px 4px;width:100%}}
@media(max-width:760px){.cols{grid-template-columns:1fr}.card{padding:12px}th,td{font-size:13px;padding:9px 4px}}
@media(max-width:425px){.fields{grid-template-columns:1fr}.row button{flex-grow:1}}
`;

  function node(parent, type, txt, cls) {
    const el = document.createElement(type);
    if (txt !== undefined) el.textContent = txt;
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  }
  function button(parent, label, act, cls) {
    const el = node(parent, 'button', label, cls);
    el.type = 'button';
    el.addEventListener('click', act);
    return el;
  }
  function clean(value) {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }
  function download(data, extension, mime, suffix = '') {
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([data], { type: mime + ';charset=utf-8' }));
    a.href = url;
    a.download = slug + suffix + '.' + extension;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function csv(value) {
    let s = String(value);
    if (/^[\s\u0000-\u001f]*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  const draft = (index) => ({
    name: examples[index][0],
    values: examples[index][1].slice(),
    notes: '',
  });
  const plans = [draft(0), draft(1)],
    saved = [];
  let active = 0,
    deleted = null;
  function display(i, v) {
    const kind = fields[i][1];
    if (Array.isArray(kind)) return kind[v];
    if (kind === 'time') return time(v);
    return num(v, 3);
  }
  // Work in legal step counts, including fractional inputs. Keep the current
  // value in the sample and move the range inward at either endpoint.
  function candidates(index, current, spread) {
    const [, kind, limit, step = 1] = fields[index];
    if (Array.isArray(kind)) return kind.map((_, i) => i);
    const clock = kind === 'time';
    const min = clock ? 0 : kind;
    const max = clock ? 1439 : limit;
    const count = Math.round((max - min) / step);
    const center = Math.round((current - min) / step);
    const gap = clock
      ? [1, 15, 60][spread]
      : Math.max(1, Math.round((Math.abs(current) * [0, 0.1, 0.25][spread]) / step));
    const start = Math.max(
      0,
      Math.min(2, Math.floor(center / gap)),
      Math.min(4, 4 - Math.floor((count - center) / gap)),
    );
    const points = [];
    for (let n = -start; n <= 4 - start; n++) {
      const tick = center + n * gap;
      if (tick >= 0 && tick <= count) points.push(Number((min + step * tick).toFixed(6)));
    }
    return points;
  }

  function report() {
    return [
      [title, ...plans.map((p) => p.name)],
      ...fields.map(([name], i) => [name, ...plans.map((p) => display(i, p.values[i]))]),
      ...rows(),
      [t('Notas', 'Notes'), ...plans.map((p) => p.notes)],
    ];
  }
  function rows() {
    const [a, b] = plans.map((p) => analyze(p.values));
    return Object.keys(a).map((key) => [key, String(a[key]), String(b[key])]);
  }
  function attach(root) {
    root.host.style.setProperty('--accent', accent);
    root.host.lang = lang;
    node(root, 'style', style);
    const launch = button(
      root,
      title,
      () => {
        dialog.showModal();
        dialog.scrollTop = 0;
        close.focus();
      },
      'launch',
    );
    launch.setAttribute('aria-haspopup', 'dialog');
    const dialog = node(root, 'dialog');
    dialog.setAttribute('aria-labelledby', 'title');
    const head = node(dialog, 'div', undefined, 'head');
    node(head, 'h2', title).id = 'title';
    const close = button(head, t('Fechar', 'Close'), () => dialog.close());
    dialog.addEventListener('close', () => launch.focus());
    const wrap = node(dialog, 'section', undefined, 'wrap');
    node(wrap, 'p', hint);
    const switches = node(wrap, 'div', undefined, 'row');
    const tabs = ['A', 'B'].map((letter, i) =>
      button(switches, t('Editar ', 'Edit ') + letter, () => {
        active = i;
        fill();
      }),
    );
    const duplicate = button(switches, '', () => {
      plans[1 - active] = clone();
      draw();
      say(t('Cópia concluída.', 'Copied.'));
    });
    const reset = button(switches, t('Repor exemplo', 'Reset example'), () => {
      plans[active] = draft(active);
      fill();
    });
    const cols = node(wrap, 'div', undefined, 'cols');
    const form = node(cols, 'section', undefined, 'card');
    const name = node(node(form, 'label', t('Nome da opção', 'Option name')), 'input');
    name.maxLength = 48;
    name.oninput = () => {
      plans[active].name = name.value.trim() || 'AB'[active];
      draw();
    };
    const grid = node(form, 'div', undefined, 'fields');
    const controls = fields.map(([label, kind, max, step = 1]) => {
      const box = node(grid, 'label', label);
      const select = Array.isArray(kind);
      const el = node(box, select ? 'select' : 'input');
      if (select) kind.forEach((s, i) => (node(el, 'option', s).value = String(i)));
      else if (kind === 'time') el.type = 'time';
      else {
        el.type = 'number';
        el.min = kind;
        el.max = max;
        el.step = step;
        node(box, 'small', num(kind, 3) + ' – ' + num(max, 3));
      }
      el.required = true;
      el.oninput = update;
      return el;
    });
    const error = node(form, 'p');
    error.setAttribute('role', 'alert');
    const notes = node(
      node(form, 'label', t('Notas opcionais', 'Optional notes')),
      'textarea',
    );
    notes.rows = 2;
    notes.maxLength = 500;
    notes.oninput = () => {
      plans[active].notes = notes.value;
    };
    const formActions = node(form, 'div', undefined, 'row');
    const save = button(
      formActions,
      t('Guardar nesta página', 'Save on this page'),
      () => {
        saved.unshift(clone());
        archive.open = true;
        query.value = '';
        onlyStars = false;
        search();
        say(t('Opção guardada até recarregar a página.', 'Saved until reload.'));
      },
      'solid',
    );
    if (typeof contextAction === 'function') contextAction(formActions, apply, say);
    const results = node(cols, 'section', undefined, 'card');
    const summary = node(results, 'h3');
    const table = node(results, 'table');
    table.setAttribute('aria-label', t('Comparação de resultados', 'Results comparison'));
    const outputs = node(results, 'div', undefined, 'row');
    const copy = button(outputs, t('Copiar resumo', 'Copy summary'), async () => {
      const plain = report()
        .map((r) => r.join('  |  '))
        .join('\n');
      try {
        await navigator.clipboard.writeText(plain);
        say(t('Resumo copiado.', 'Summary copied.'));
      } catch {
        download(plain, 'txt', 'text/plain');
        say(
          t(
            'Cópia indisponível. Resumo baixado em TXT.',
            'Clipboard unavailable. Downloaded a TXT file.',
          ),
        );
      }
    });
    const exportCSV = button(outputs, t('Baixar CSV', 'Export CSV'), () =>
      download(
        '\uFEFF' +
          report()
            .map((r) => r.map(csv).join(';'))
            .join('\r\n'),
        'csv',
        'text/csv',
      ),
    );
    const live = node(results, 'p');
    live.setAttribute('role', 'status');
    const explore = node(wrap, 'details', undefined, 'explore');
    cols.before(explore);
    const caption = node(explore, 'summary');
    const options = node(explore, 'div', undefined, 'settings');
    const guidance = node(
      options,
      'p',
      'Experimente números de parcelas e compare o espaço restante no limite.',
    );
    const axis = node(
      node(options, 'label', t('Variar somente', 'Change only')),
      'select',
    );
    fields.forEach(([label], i) => (node(axis, 'option', label).value = String(i)));
    axis.selectedIndex = 4;
    const metric = node(
      node(options, 'label', t('Ver o efeito em', 'See the effect on')),
      'select',
    );
    Object.keys(analyze(plans[active].values)).forEach((label) =>
      node(metric, 'option', label),
    );
    metric.value = 'Margem na maior parcela';
    const scale = node(options, 'div', undefined, 'row');
    scale.setAttribute('role', 'group');
    scale.setAttribute(
      'aria-label',
      t('Intervalo entre valores', 'Spacing between values'),
    );
    let spread = 1;
    let previous = null;
    const ranges = [0, 1, 2].map((i) =>
      button(scale, '', () => {
        spread = i;
        preview();
      }),
    );
    const matrix = node(options, 'table');
    const flat = node(
      options,
      'small',
      t('O resultado não muda nesta faixa.', 'The result stays the same in this range.'),
    );
    const foot = node(options, 'div', undefined, 'row');
    const undoChange = button(foot, t('Desfazer escolha', 'Undo choice'), () => {
      const { index, value } = previous;
      controls[index].value =
        controls[index].type === 'time' ? time(value) : String(value);
      update();
      axis.focus();
      say(t('Valor anterior restaurado.', 'Previous value restored.'));
    });
    button(foot, t('Baixar variações', 'Export variations'), () => {
      const lines = [
        [title, 'AB'[active], plans[active].name],
        [fields[axis.selectedIndex][0], metric.value, t('Atual', 'Current')],
        ...scenarios().map(({ label, output, current }) => [
          label,
          output,
          current ? t('Sim', 'Yes') : '',
        ]),
      ];
      download(
        '\uFEFF' + lines.map((line) => line.map(csv).join(';')).join('\r\n'),
        'csv',
        'text/csv',
        '-' + t('variacoes', 'variations'),
      );
    });
    axis.onchange = metric.onchange = explore.ontoggle = preview;
    function scenarios() {
      const values = plans[active].values;
      const index = axis.selectedIndex;
      return candidates(index, values[index], spread).map((value) => {
        const next = values.slice();
        next[index] = value;
        return {
          value,
          label: display(index, value),
          output: analyze(next)[metric.value],
          current: value === values[index],
        };
      });
    }
    function preview() {
      caption.textContent =
        t('Testar variações de ', 'Explore variations for ') + 'AB'[active];
      if (!explore.open || explore.hidden) return;
      const index = axis.selectedIndex;
      const [field, kind] = fields[index];
      guidance.hidden = index !== 4 || metric.value !== 'Margem na maior parcela';
      scale.hidden = Array.isArray(kind);
      ranges.forEach((control, i) => {
        control.textContent = (
          kind === 'time'
            ? ['1 min', '15 min', '60 min']
            : [t('Passo mínimo', 'Smallest step'), '≈10%', '≈25%']
        )[i];
        control.setAttribute('aria-pressed', String(i === spread));
      });
      matrix.replaceChildren();
      matrix.setAttribute('aria-label', caption.textContent);
      const row = node(node(matrix, 'thead'), 'tr');
      [field, metric.value, t('Escolha', 'Choice')].forEach(
        (label) => (node(row, 'th', label).scope = 'col'),
      );
      const body = node(matrix, 'tbody');
      const variants = scenarios();
      flat.hidden = variants.some((row) => row.output !== variants[0].output);
      variants.forEach(({ value, label, output, current }) => {
        const tr = node(body, 'tr', undefined, current ? 'different' : '');
        node(tr, 'th', label).scope = 'row';
        node(tr, 'td', output, current ? 'active' : '');
        const cell = node(tr, 'td');
        if (current) cell.textContent = t('Atual', 'Current');
        else {
          const choose = button(cell, t('Usar', 'Apply'), () => {
            const old = plans[active].values[index];
            controls[index].value = kind === 'time' ? time(value) : String(value);
            update();
            previous = { index, value: old };
            undoChange.hidden = false;
            undoChange.focus();
            say(field + ' · ' + label + ' · ' + metric.value + ' · ' + output);
          });
          choose.setAttribute(
            'aria-label',
            choose.textContent + ' ' + field + ' · ' + label,
          );
        }
      });
      undoChange.hidden = !previous;
    }
    const archive = node(wrap, 'details', undefined, 'card');
    const count = node(archive, 'summary');
    node(
      archive,
      'p',
      t(
        'Suas opções ficam nesta página até recarregar. Baixe o CSV para levar os dados.',
        'Options last until reload. Download CSV to keep your data.',
      ),
    );
    const query = node(
      node(archive, 'label', t('Buscar por nome ou notas', 'Search names or notes')),
      'input',
    );
    query.type = 'search';
    query.oninput = search;
    const filters = node(archive, 'div', undefined, 'row');
    let onlyStars = false;
    const favorites = button(filters, t('Só favoritas', 'Favorites only'), () => {
      onlyStars = !onlyStars;
      search();
    });
    const undo = button(filters, t('Desfazer exclusão', 'Undo deletion'), () => {
      saved.splice(deleted.i, 0, deleted.plan);
      deleted = null;
      search();
      query.focus();
    });
    const list = node(archive, 'div', undefined, 'archive');
    function clone() {
      return { ...plans[active], values: plans[active].values.slice(), star: false };
    }
    function say(message) {
      live.textContent = message;
    }
    function search() {
      count.textContent =
        t('Opções guardadas', 'Saved options') + ' (' + saved.length + ')';
      favorites.setAttribute('aria-pressed', String(onlyStars));
      undo.hidden = !deleted;
      list.replaceChildren();
      saved.forEach((plan, i) => {
        if (
          (onlyStars && !plan.star) ||
          !clean(plan.name + ' ' + plan.notes).includes(clean(query.value))
        )
          return;
        const entry = node(list, 'article');
        node(entry, 'strong', plan.name);
        if (plan.notes) node(entry, 'p', plan.notes);
        const row = node(entry, 'div', undefined, 'row');
        ['A', 'B'].forEach((x, index) =>
          button(row, t('Abrir em ', 'Load into ') + x, () => {
            plans[index] = { ...plan, values: plan.values.slice() };
            active = index;
            fill();
            name.focus();
          }),
        );
        const star = button(row, t('Favorita', 'Favorite'), () => {
          plan.star = !plan.star;
          search();
          favorites.focus();
        });
        star.setAttribute('aria-pressed', String(plan.star));
        button(row, t('Excluir', 'Delete'), () => {
          saved.splice(i, 1);
          deleted = { i, plan };
          search();
          undo.focus();
        });
      });
      if (!list.childElementCount)
        node(list, 'p', t('Nenhuma opção encontrada.', 'No matches.'));
    }
    function apply(pairs) {
      const values = plans[active].values.slice();
      for (const [i, v] of Object.entries(pairs)) {
        const [, min, max, step = 1] = fields[i];
        if (
          !Number.isFinite(v) ||
          v < min ||
          v > max ||
          Math.abs((v - min) / step - Math.round((v - min) / step)) > 1e-6
        ) {
          say(
            t(
              'Valor fora dos limites. Preencha manualmente.',
              'Outside limits. Enter manually.',
            ),
          );
          return;
        }
        values[i] = v;
      }
      plans[active].values = values;
      fill();
      say(t('Valores atualizados.', 'Values updated.'));
    }
    function fill() {
      const p = plans[active];
      name.value = p.name;
      notes.value = p.notes;
      tabs.forEach((el, i) => el.setAttribute('aria-pressed', String(active === i)));
      duplicate.textContent = t('Copiar ', 'Copy ') + (active ? 'B → A' : 'A → B');
      controls.forEach((el, i) => {
        el.value = el.type === 'time' ? time(p.values[i]) : p.values[i];
      });
      update();
    }
    function update() {
      const invalid = controls.find((el) => !el.validity.valid);
      error.hidden = !invalid;
      error.textContent = invalid
        ? invalid.parentElement.firstChild.textContent + ' · ' + invalid.validationMessage
        : '';
      for (const control of [duplicate, save, copy, exportCSV])
        control.disabled = Boolean(invalid);
      previous = null;
      explore.hidden = Boolean(invalid);
      results.hidden = Boolean(invalid);
      if (invalid) return;
      plans[active].values = controls.map((el) =>
        el.type === 'time' ? clockValue(el.value) : Number(el.value),
      );
      say('');
      draw();
    }
    function draw() {
      preview();
      const data = rows();
      summary.textContent =
        t('Resultados', 'Results') +
        ' · ' +
        data.filter(([, a, b]) => a !== b).length +
        t(' diferenças', ' differences');
      table.replaceChildren();
      const h = node(node(table, 'thead'), 'tr');
      node(h, 'th', t('Indicador', 'Measure')).scope = 'col';
      plans.forEach((p, i) => {
        node(h, 'th', 'AB'[i] + ' · ' + p.name).scope = 'col';
      });
      const body = node(table, 'tbody');
      data.forEach(([label, a, b]) => {
        const tr = node(body, 'tr', undefined, a === b ? '' : 'different');
        node(tr, 'th', label).scope = 'row';
        [a, b].forEach((value, i) => node(tr, 'td', value, i === active ? 'active' : ''));
      });
    }
    fill();
    search();
  }
  class ComparisonPanel extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) attach(this.attachShadow({ mode: 'open' }));
    }
  }
  customElements.define(tag, ComparisonPanel);

  // Keep the action beside its feature even when the router replaces the view.
  const target = '#root h1';
  function mount() {
    if (document.querySelector(tag)) return;
    const anchor = document.querySelector(target);
    if (!anchor) return;
    const host = document.createElement(tag);
    anchor.after(host);
  }
  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      mount();
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
  mount();
})();
