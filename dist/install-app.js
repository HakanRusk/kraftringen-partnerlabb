(() => {
  'use strict';
  // Installation is optional. No service worker, cache or portal-data writes:
  // the existing private Site and its regular updates remain the source.
  const displayMode = window.matchMedia('(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)');
  const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let installPrompt = null;
  let installed = false;
  let prompting = false;
  const inApp = () => installed || displayMode.matches || navigator.standalone === true;
  const activeGuide = () => document.querySelector('#portal-dialog')?.open && document.querySelector('#install-app-guide');

  function refresh() {
    const entry = document.querySelector('#install-app');
    if (entry) entry.hidden = inApp();
    const banner = document.querySelector('#install-app-banner');
    if (banner) banner.hidden = inApp() || !['', '#overview'].includes(window.location?.hash || '');
    if (!activeGuide()) return;
    const button = document.querySelector('#install-app-confirm');
    button.hidden = !installPrompt || inApp();
    button.disabled = prompting;
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    if (!inApp()) installPrompt = event;
    refresh();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    installPrompt = null;
    if (activeGuide()) document.querySelector('#install-app-status').textContent = 'Partnerlabb har lagts till. Öppna appen från dess ikon.';
    refresh();
  });
  displayMode.addEventListener('change', refresh);
  window.addEventListener('pageshow', refresh);
  window.addEventListener('hashchange', refresh);

  document.addEventListener('DOMContentLoaded', () => {
    const P = window.Portal;
    const entry = document.querySelector('#install-app');
    if (!P || !entry) return;
    document.querySelector('#install-app-banner-open')?.addEventListener('click', () => entry.click());
    entry.setAttribute('aria-haspopup', 'dialog');
    entry.addEventListener('click', () => {
      if (inApp()) return;
      // Reuse the menu's close/focus behavior without navigating or saving.
      if (document.querySelector('#sidebar').classList.contains('open')) document.querySelector('#menu-toggle').click();
      const guides = {
        desktop: {
          steps: '<li>Öppna Partnerlabb i <strong>Chrome eller Edge</strong> och logga in vid behov.</li><li>Välj installationsikonen vid adressfältet eller <strong>Installera app</strong> i webbläsarens meny.</li><li>Öppna Partnerlabb från datorns appmeny.</li>',
          tip: 'På Mac i Safari: välj Arkiv → Lägg till i Dock.'
        },
        ios: {
          steps: '<li>Öppna Partnerlabb i <strong>Safari</strong>. Öppna länken i Safari först om du är i ChatGPT.</li><li>Tryck på <strong>Dela → Lägg till på hemskärmen</strong>.</li><li>Behåll <strong>Öppna som webbapp</strong> aktiverat om valet visas. Tryck på <strong>Lägg till</strong>.</li>',
          tip: 'Öppna sedan Partnerlabb från ikonen på hemskärmen.'
        },
        android: {
          steps: '<li>Öppna Partnerlabb i <strong>Chrome</strong> och logga in vid behov.</li><li>Öppna menyn <strong>⋮</strong> och välj <strong>Installera app</strong> eller <strong>Lägg till på startskärmen</strong>.</li><li>Bekräfta och öppna Partnerlabb från appikonen.</li>',
          tip: 'Menyns alternativ kan heta olika beroende på telefon och webbläsare.'
        }
      };
      const initialPlatform = isAppleMobile ? 'ios' : /Android/.test(navigator.userAgent) ? 'android' : 'desktop';
      const options = [['ios', 'iPhone / iPad'], ['android', 'Android'], ['desktop', 'Dator']];
      const platformButtons = options.map(([key, label]) => `<button type="button" class="btn install-app-platform" data-install-platform="${key}" aria-pressed="${key === initialPlatform}" aria-controls="install-app-instructions">${label}</button>`).join('');
      P.openDialog('Partnerlabb som app', `<section id="install-app-guide"><div class="install-app-heading"><img src="assets/app-icon-192.png" width="64" height="64" alt=""><div><strong>Ett tryck bort.</strong><p>Lägg Partnerlabb på hemskärmen eller i datorns appmeny. Appen öppnas i ett eget fönster.</p></div></div><button type="button" id="install-app-confirm" class="btn btn-primary install-app-action" hidden>Installera Partnerlabb</button><p id="install-app-status" class="install-app-status" role="status"></p><div class="install-app-platforms" role="group" aria-label="Välj enhet">${platformButtons}</div><div id="install-app-instructions"><ol id="install-app-steps" class="install-app-guide">${guides[initialPlatform].steps}</ol><p id="install-app-tip" class="install-app-tip">${guides[initialPlatform].tip}</p></div><p class="install-app-note">Internet och samma inloggning behövs. Sparade testuppgifter och utbildningsframsteg är lokala; de kan vara separata i appen och webbläsaren.</p></section>`, () => {
        const button = document.querySelector('#install-app-confirm');
        const status = document.querySelector('#install-app-status');
        const platformControls = document.querySelectorAll('#install-app-guide [data-install-platform]');
        for (const control of platformControls) {
          control.addEventListener('click', () => {
            const platform = control.dataset.installPlatform;
            if (!Object.hasOwn(guides, platform)) return;
            document.querySelector('#install-app-steps').innerHTML = guides[platform].steps;
            document.querySelector('#install-app-tip').textContent = guides[platform].tip;
            for (const item of platformControls) item.setAttribute('aria-pressed', String(item === control));
          });
        }
        button.addEventListener('click', async () => {
          if (!installPrompt || prompting || inApp()) return;
          const prompt = installPrompt;
          installPrompt = null;
          prompting = true;
          button.disabled = true;
          try {
            await prompt.prompt();
            const choice = await prompt.userChoice;
            if (!installed) status.textContent = choice.outcome === 'accepted'
              ? 'Följ webbläsarens sista steg. Öppna sedan Partnerlabb från appikonen.'
              : 'Installationen avbröts. Du kan lägga till appen senare via webbläsarens meny.';
          } catch {
            status.textContent = 'Installationen kunde inte öppnas. Använd stegen ovan i webbläsaren.';
          } finally {
            prompting = false;
            // Refresh the current guide after the shared pending state clears.
            // refresh() leaves other portal dialogs untouched.
            refresh();
          }
        });
        refresh();
      });
    });
    const view = document.querySelector('#view');
    if (view) new MutationObserver(refresh).observe(view, {childList: true});
    refresh();
  });
})();
