(() => {
  const root = document.documentElement;
  const gearList = document.getElementById('gear-list');
  const routeList = document.getElementById('route-list');
  const routeIndex = document.getElementById('route-index');
  const tabs = [...document.querySelectorAll('[data-tab]')];
  const narrow = matchMedia('(max-width: 1000px)');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const icons = {
    eye:'inv_jewelry_talisman_08', blackrock:'inv_misc_key_14', reals:'inv_misc_coin_01',
    scho:'spell_shadow_raisedead', princess:'inv_jewelry_crown_01', ony:'inv_misc_head_dragon_black',
    tier:'inv_chest_cloth_38', alterac:'inv_bannerpvp_02', staffs:'inv_staff_07'
  };
  const slotIcon = {
    'Kopf':'inv_helmet_62','Schultern':'inv_shoulder_05','Hals':'inv_jewelry_necklace_10',
    'Brust':'inv_chest_cloth_38','Rücken':'inv_misc_cape_05','Ring':'inv_jewelry_ring_05',
    'Trinket':'inv_jewelry_talisman_08','Gürtel':'inv_belt_29','Hände':'inv_gauntlets_14',
    'Handgelenke':'inv_bracer_09','Füße':'inv_boots_cloth_02','Beine':'inv_pants_13',
    'Waffe':'inv_staff_07','Zauberstab':'inv_wand_01','Nebenhand':'inv_misc_book_11'
  };
  const sourceIcon = {
    Quest:'inv_scroll_03',Dungeon:'inv_misc_key_14',Händler:'inv_misc_coin_01',
    Handwerk:'inv_hammer_04',Auktionshaus:'inv_misc_coin_01',Ruf:'inv_misc_note_01'
  };
  const assets = 'https://wow.zamimg.com/images/wow/icons/medium/';

  function icon(name, fallback, className) {
    const image = document.createElement('img');
    image.className = className;
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = assets + name + '.jpg';
    image.addEventListener('error', () => { image.src = assets + fallback + '.jpg'; }, {once:true});
    return image;
  }

  function decorateEquipment() {
    for (const control of gearList.querySelectorAll('.item-title:not([data-illustrated])')) {
      const entry = upgrades.find(gear => gear.id === control.dataset.item);
      if (!entry) continue;
      const fallback = slotIcon[entry.slot] || 'inv_misc_bag_10';
      const label = document.createElement('span');
      label.className = 'item-label';
      label.append(...control.childNodes);
      control.append(icon(itemIcons[entry.id] || fallback,fallback,'loot-icon'),label);
      const source = control.parentElement.querySelector(':scope > span');
      if (source && sourceIcon[entry.type]) {
        source.classList.add('source-label');
        source.prepend(icon(sourceIcon[entry.type],'inv_scroll_03','source-icon'));
      }
      control.dataset.illustrated = '';
    }
  }

  function highlightNext() {
    const steps = routeList.querySelectorAll('.step');
    let nextFound = false;
    for (const step of steps) {
      const isNext = !nextFound && !step.querySelector('input').checked;
      step.toggleAttribute('data-next',isNext);
      nextFound ||= isNext;
    }
  }

  function decorateRoute() {
    const active = routeList.querySelector('.route-detail');
    const meta = active?.querySelector('.route-meta');
    if (meta && !meta.closest('.route-badge')) {
      const name = active.id.slice(6);
      const badge = document.createElement('div');
      badge.className = 'route-badge';
      meta.before(badge);
      badge.append(icon(icons[name] || 'inv_scroll_03','inv_scroll_03','route-icon'),meta);
      for (const [index, label] of [...active.querySelectorAll('.step-body strong')].entries()) {
        label.prepend(icon(index % 2 ? 'inv_misc_note_01' : 'inv_scroll_03','inv_scroll_03','source-icon'));
      }
    }
    highlightNext();
  }

  function reflectView(scroll = false) {
    const hash = location.hash;
    const paths = hash === '#paths' || hash.startsWith('#route-') || hash.startsWith('#step-');
    root.dataset.view = paths ? 'paths' : 'gear';
    for (const tab of tabs) {
      if (tab.dataset.tab === root.dataset.view) tab.setAttribute('aria-current','location');
      else tab.removeAttribute('aria-current');
    }
    if (!scroll || !narrow.matches) return;
    if (paths && hash !== '#paths') {
      document.getElementById(hash.slice(1))?.scrollIntoView({block:'start'});
    } else {
      window.scrollTo(0,0);
    }
  }

  function updateMotion() {
    const enabled = !narrow.matches && motion.matches;
    const running = window.ScrollCraft?.instances[0];
    if (enabled && !running && window.ScrollCraft) window.ScrollCraft.mount(document.querySelector('.journal'));
    if (!enabled && running) {
      running.destroy();
      document.querySelectorAll('.rail-art,.intro-decoration').forEach(element => {
        element.style.removeProperty('transform');
        element.style.removeProperty('opacity');
      });
    }
  }

  for (const route of routes) {
    const label = routeIndex.querySelector('#index-' + route.id + ' .route-link-text');
    label?.prepend(icon(icons[route.id] || 'inv_scroll_03','inv_scroll_03','route-icon'));
  }
  new MutationObserver(decorateEquipment).observe(gearList,{childList:true});
  new MutationObserver(decorateRoute).observe(routeList,{childList:true});
  routeList.addEventListener('change',highlightNext);
  window.addEventListener('hashchange',() => reflectView(true));
  narrow.addEventListener('change',() => { reflectView(); updateMotion(); });
  motion.addEventListener('change',updateMotion);
  decorateEquipment();
  decorateRoute();
  reflectView(Boolean(location.hash));
  updateMotion();
})();
