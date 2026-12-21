(() => {
  'use strict';
  const P = window.Portal;
  const issue = {edition: 'Vecka 51 · 14–20 december 2026', price: '193,3', change: '−16 %'};
  P.mountMarketReport = (view) => {
    const user = P.prototypeUsers?.current();
    if (P.page !== 'overview' || !user || user.role.startsWith('customer')) return;
    view.prepend(marketCard(P.role === 'internal' && P.prototypeUsers.internal()));
  };

  function marketCard(includeActions) {
    function element(tag, cls, label) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (label) node.textContent = label;
      return node;
    }
    let report;
    const linkTo = (index) => {
      const [label, url] = report.sources[index];
      const link = element('a', '', label);
      if (new URL(url).protocol === 'https:') {
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      return link;
    };
    const box = element('div', 'market-brief');
    const button = element('button', 'market-open');
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    const title = element('span', 'market-edition');
    title.append(element('strong', '', 'Elmarknaden'), element('span', '', issue.edition));
    const price = element('span', 'market-quote');
    price.append(element('strong', '', 'SE4  ' + issue.price + ' öre/kWh'),
      element('span', 'market-change', issue.change), element('span', 'market-unit', 'Spotpris exkl. moms'));
    button.append(title, price, element('span', 'market-cta', 'Läs rapporten'));
    box.append(button);

    function open() {
      const dialog = element('dialog', 'market-reader');
      dialog.setAttribute('aria-labelledby', 'market-title');
      const bar = element('div', 'market-bar');
      const close = element('button', 'market-close', 'Stäng');
      close.type = 'button';
      close.addEventListener('click', () => dialog.close());
      bar.append(element('strong', '', 'Elmarknaden · ' + report.date), close);
      const article = element('article', 'market-article');
      const heading = element('h2', '', report.headline);
      heading.id = 'market-title';
      article.append(element('p', 'market-date', report.edition), heading,
        element('p', 'market-lead', report.intro), element('h3', '', 'Veckans spotpriser'));
      const table = element('table', 'market-prices');
      const top = table.createTHead().insertRow();
      for (const label of ['Elområde', 'Öre/kWh', 'Mot föreg. vecka']) {
        const col = element('th', '', label);
        col.scope = 'col';
        top.append(col);
      }
      const body = table.createTBody();
      for (const [area, value, delta] of report.prices) {
        const row = body.insertRow();
        const name = element('th', '', area);
        name.scope = 'row';
        row.append(name, element('td', '', value), element('td', '', delta));
        if (area === 'SE4') row.className = 'market-se4';
      }
      article.append(table, element('p', 'market-caption',
        'Veckomedel exklusive moms, energiskatt, elnät, påslag och fasta avgifter. Kundens totala kostnad beror på avtal och förbrukning.'),
        element('p', '', report.notes), linkTo(0));
      for (const [section, subtitle, text, refs] of report.sections) {
        if (section) article.append(element('h3', '', section));
        article.append(element('h4', '', subtitle), element('p', '', text));
        if (refs?.length) {
          const links = element('div', 'market-sources');
          for (const ref of refs) links.append(linkTo(ref));
          article.append(links);
        }
      }
      if (includeActions && report.actions?.length) {
        const list = element('ol');
        for (const action of report.actions) list.append(element('li', '', action));
        article.append(element('h3', '', 'Tre rekommendationer för Kraftringens sälj- och marknadsarbete'), list);
      }
      const back = element('button', 'market-close', 'Tillbaka till översikten');
      back.type = 'button';
      back.addEventListener('click', () => dialog.close());
      article.append(back);
      dialog.append(bar, article);
      box.append(dialog);
      dialog.addEventListener('close', () => {
        dialog.remove();
        if (button.isConnected) button.focus({preventScroll:true});
      }, {once:true});
      dialog.showModal();
    }
    button.addEventListener('click', async () => {
      if (button.hasAttribute('aria-busy')) return;
      const label = button.querySelector('.market-cta');
      button.setAttribute('aria-busy', 'true');
      label.textContent = 'Hämtar …';
      try {
        if (!report) {
          const response = await fetch('/api/market-report.json' + (includeActions ? '?actions=1' : ''), {cache:'no-store'});
          if (!response.ok) throw Error();
          const data = await response.json();
          if (data.edition !== issue.edition) throw Error();
          report = data;
        }
        if (button.isConnected) open();
      } catch {
        report = undefined;
        if (button.isConnected) P.toast('Rapporten kunde inte hämtas. Försök igen om en stund.');
      } finally {
        label.textContent = 'Läs rapporten';
        button.removeAttribute('aria-busy');
      }
    });
    return box;
  }
})();
