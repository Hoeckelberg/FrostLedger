const magisterItems = {
  16686: ['Crown', 'Kopf', 'inv_crown_02', '11 Zaubermacht · 30 Intelligenz', 'Scholomance', 'Darkmaster Gandling'],
  16683: ['Bindings', 'Handgelenke', 'inv_jewelry_ring_23', '13 Intelligenz · 2 Zauberdurchdringung', 'Lower Blackrock Spire', 'Orc-Zauberwirker und Zigris'],
  16689: ['Mantle', 'Schultern', 'inv_shoulder_23', '8 Zaubermacht · 22 Intelligenz', 'Scholomance', 'Ras Frostwhisper'],
  16684: ['Gloves', 'Hände', 'inv_gauntlets_17', '7 Zaubermacht · 14 Intelligenz', 'Scholomance', 'Doctor Theolen Krastinov']
};

let magisterMode = 'dungeon';

function magisterLoot(id) {
  const [name,slot,texture,stats,zone,boss] = magisterItems[id];
  const buy = magisterMode === 'auction' && (id === 16683 || id === 16684);
  const equipped = profile?.items.some(piece => piece.id === id);
  return `<div class="mag-loot">
    <a href="${item(id)}" target="_blank" rel="noopener noreferrer" aria-label="Magister’s ${name} auf Wowhead">
      ${icon(texture)}<span><small>${slot}${equipped ? ' · Angelegt' : profile?.owned?.includes(id) ? ' · Im Gepäck' : ''}</small>
      <strong>Magister’s ${name}</strong></span>
    </a>
    <div class="mag-source"><b>${buy ? 'Auktionshaus' : zone}</b>
      <span>${buy ? 'Beim Anlegen gebunden' : boss}</span>
    </div>
    <small>${stats}</small>
  </div>`;
}

function renderMagister(container,route) {
  const auction = magisterMode === 'auction';
  const alternatives = auction ? [16684,16689] : [16689,16684];
  const steps = route.steps.map((entry,index) => {
    const key = stepKey(route.id,index);
    const choices = index === 2 ? alternatives : entry.items;
    const label = ['Krone','Armschienen','Schultern oder Handschuhe'][index];
    return `<li id="step-magister-${index}" class="step mag-step${completed(key) ? ' done' : ''}">
      <label>${checkbox(key,entry.title+' erhalten')}<strong>${label}</strong>
        <span class="mag-check">${worn(key) ? 'Angelegt' : detected(key) ? 'Im Gepäck' : completed(key) ? 'Erhalten' : 'Offen'}</span>
      </label>
      <div class="mag-choices">${choices.map(magisterLoot).join('')}</div>
    </li>`;
  }).join('');

  container.innerHTML = `<article id="route-magister" class="mag">
    <header class="mag-banner">
      <div><small>Dungeonset · T0</small><h3>Magister’s Regalia</h3>
      <strong>+18 Zaubermacht mit 3 Teilen</strong></div>
      <div class="mag-progress"><b id="active-count" aria-live="polite"></b> Teile
      <progress id="mag-meter" max="3" aria-label="Gesammelte T0-Teile"></progress></div>
    </header>
    <div class="mag-switch" role="group" aria-label="Farmweg wählen">
      <button data-mode="dungeon" aria-pressed="${!auction}">${svg('keep')}Dungeonroute</button>
      <button data-mode="auction" aria-pressed="${auction}">${icon('inv_misc_coin_01','mini')}Auktionshaus</button>
    </div>
    <details class="mag-directions">
      <summary>${auction ? 'Einkaufsliste für das Auktionshaus' : 'Farmweg durch LBRS und Scholomance'}</summary>
      ${auction ? `<h4>Mit vorhandener Krone direkt zum Setbonus</h4>
        <p>Suche nach <b>Magister's Bindings</b> und <b>Magister's Gloves</b>. Kaufe die fehlenden Teile und lege sie mit der Krone an. Hast du die Mantle bereits, kannst du dir die Gloves sparen.</p>`
       : `<h4>LBRS <span>·</span> Armschienen</h4>
        <p>Gehe in Blackrock Spire rechts nach unten. Töte unterwegs die Firebrand Pyromancers, Firebrand Invokers und Bloodaxe Evokers. Nimm nach den Spinnen Quartermaster Zigris mit. ${external('LBRS-Karte','https://lvren.fun/en-gb/dungeons/lower-blackrock-spire?q=Quartermaster+Zigris')}</p>
        <h4>Scholomance <span>·</span> Drittes Teil</h4>
        <p>Geh zuerst zu Ras Frostwhisper für die <b>Mantle</b>. Falls sie ausbleibt, versuch es bei Doctor Theolen Krastinov mit den <b>Gloves</b>. Fehlt die Krone, laufe bis zum Endboss Gandling weiter.</p>`}
    </details>
    <div class="mag-title"><h4>Deine Set-Teile</h4><a id="next-step">Nächster offener Schritt</a>
      <span id="mag-ready" hidden>Alle drei Teile gesammelt</span></div>
    <ol class="mag-list">${steps}</ol>
    <details class="mag-compare">
      <summary>Beispielvergleich mit dem 3er-Bonus</summary>
      <p>Beispiel mit Crown und Ironweave Bracers. Der Wechsel auf Bindings kostet 0,5 Prozentpunkte Trefferchance. Der 3er-Bonus ist jeweils eingerechnet.</p>
      <p><b>Mantle statt Mantle of Lost Hope</b><br><span>+17 Zaubermacht · +16 Intelligenz</span> · −4 Mana pro 5 Sek.</p>
      <p><b>Gloves statt Mana Shaping Handwraps</b><br><span>+9 Zaubermacht · +8 Intelligenz</span></p>
    </details>
    <p class="mag-upgrade">Vor dem <a href="#route-tier">T0.5-Tausch</a> der Bindings ein viertes T0-Teil wie den ${external('Magister’s Belt',item(16685))} bereithalten. Für den Bonus müssen drei Magister’s-Teile angelegt sein.</p>
    <div class="mag-links">${external('Set auf Wowhead',wow+'item-set=181/magisters-regalia')}
      ${external('Alle Fundorte','https://www.method.gg/wow-forever/dungeon-tier-sets-and-full-tier-dungeon-set-quest-chain-guide-in-wow-forever')}</div>
  </article>`;

  for (const button of container.querySelectorAll('[data-mode]')) {
    button.onclick = () => {
      if (button.dataset.mode === magisterMode) return;
      magisterMode = button.dataset.mode;
      const showGuide = container.querySelector('.mag-directions').open;
      const showComparison = container.querySelector('.mag-compare').open;
      buildRoute();
      container.querySelector('.mag-directions').open = showGuide;
      container.querySelector('.mag-compare').open = showComparison;
      container.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    };
  }
  for (const input of container.querySelectorAll('[data-mark]')) {
    input.onchange = () => {
      input.closest('label').querySelector('.mag-check').textContent = input.checked ? 'Erhalten' : 'Offen';
    };
  }
}
