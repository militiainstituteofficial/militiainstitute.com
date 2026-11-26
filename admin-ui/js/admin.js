const TAB_TITLES = {
  overview: 'Overview dashboard',
  funnel: 'Admissions funnel',
  sources: 'Lead sources',
  banners: 'Banners & popups',
  contact: 'Contact actions',
  content: 'Content performance',
  devices: 'Devices & technical',
  reports: 'Reports & alerts',
  blog: 'Blog manager',
  events: 'Events manager',
  gallery: 'Gallery manager',
};

const RANGE_DATA = {
  today: {
    visitors: '412',
    unique: '328 unique',
    dVisitors: '▲ 6% vs yesterday',
    apps: '8',
    dApps: '▲ 14% vs yesterday',
    enquiries: '14',
    dEnquiries: '▲ 8% vs yesterday',
    whatsapp: '19',
    dWhatsapp: '▲ 12% vs yesterday',
    calls: '7',
    dCalls: '▼ 2% vs yesterday',
    conversion: '6.71%',
    dConversion: '▲ 0.4% vs yesterday',
    chartVisitors: [210, 260, 310, 290, 350, 390, 412],
    chartEnquiries: [6, 8, 9, 7, 11, 12, 14],
    chartApps: [2, 3, 4, 3, 5, 6, 8],
    labels: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'],
  },
  '7d': {
    visitors: '3,120',
    unique: '2,340 unique',
    dVisitors: '▲ 11% vs prev 7d',
    apps: '46',
    dApps: '▲ 9% vs prev 7d',
    enquiries: '78',
    dEnquiries: '▲ 5% vs prev 7d',
    whatsapp: '108',
    dWhatsapp: '▲ 15% vs prev 7d',
    calls: '39',
    dCalls: '▲ 2% vs prev 7d',
    conversion: '5.30%',
    dConversion: '▲ 0.3% vs prev 7d',
    chartVisitors: [380, 420, 410, 460, 490, 450, 510],
    chartEnquiries: [9, 11, 10, 12, 13, 11, 12],
    chartApps: [5, 6, 6, 7, 8, 6, 8],
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  '30d': {
    visitors: '12,480',
    unique: '9,140 unique',
    dVisitors: '▲ 18% vs prev',
    apps: '184',
    dApps: '▲ 14% vs prev',
    enquiries: '312',
    dEnquiries: '▲ 9% vs prev',
    whatsapp: '428',
    dWhatsapp: '▲ 22% vs prev',
    calls: '156',
    dCalls: '▼ 3% vs prev',
    conversion: '5.42%',
    dConversion: '▲ 0.6% vs prev',
    chartVisitors: [320, 390, 360, 440, 480, 520, 560],
    chartEnquiries: [28, 36, 34, 42, 48, 52, 58],
    chartApps: [16, 22, 19, 26, 29, 31, 35],
    labels: ['Nov 01', 'Nov 05', 'Nov 10', 'Nov 15', 'Nov 20', 'Nov 23', 'Nov 26'],
  },
  month: {
    visitors: '10,890',
    unique: '8,020 unique',
    dVisitors: '▲ 16% vs last mo',
    apps: '162',
    dApps: '▲ 12% vs last mo',
    enquiries: '274',
    dEnquiries: '▲ 7% vs last mo',
    whatsapp: '376',
    dWhatsapp: '▲ 19% vs last mo',
    calls: '138',
    dCalls: '▼ 4% vs last mo',
    conversion: '5.44%',
    dConversion: '▲ 0.5% vs last mo',
    chartVisitors: [300, 350, 380, 410, 460, 490, 540],
    chartEnquiries: [24, 30, 33, 38, 44, 48, 53],
    chartApps: [14, 18, 20, 23, 27, 29, 33],
    labels: ['Nov 01', 'Nov 05', 'Nov 10', 'Nov 15', 'Nov 20', 'Nov 23', 'Nov 26'],
  },
};

const BLOG_POSTS = [
  { title: 'Career in Mobile Repair 2026', slug: 'career-in-mobile-repair-2026', category: 'Careers', author: 'Militia Team', words: 780, date: 'Nov 22, 2026', content: '## Why mobile repair?\nDemand for skilled chip-level technicians continues to grow...' },
  { title: 'Diploma vs Chip-Level Course', slug: 'diploma-vs-chip-level-course', category: 'Courses', author: 'Abhishek Santhosh', words: 620, date: 'Nov 18, 2026', content: '## Choosing your track\nCompare hands-on lab hours and placement support...' },
  { title: 'Diagnosing iPhone No-Power Issues', slug: 'diagnosing-iphone-no-power', category: 'Repair guides', author: 'Militia Lab', words: 940, date: 'Nov 12, 2026', content: '## DC Power Supply Check\nStart by checking current draw before boot...' },
];

async function loadComponents() {
  const slots = document.querySelectorAll('[data-component]');
  await Promise.all(
    Array.from(slots).map(async (el) => {
      const res = await fetch(el.dataset.component);
      el.outerHTML = await res.text();
    })
  );
  setRange('30d');
  renderBlogList();
  animatePanelCards(document.getElementById('tab-overview'));
}

function animatePanelCards(panelEl) {
  if (!panelEl) return;
  const cards = panelEl.querySelectorAll('.shadow-card');
  cards.forEach((card, i) => {
    card.classList.remove('animate-card');
    card.style.animationDelay = `${i * 70}ms`;
    void card.offsetWidth;
    card.classList.add('animate-card');
  });

  const bars = panelEl.querySelectorAll('[style*="width:"]');
  bars.forEach((bar) => {
    const target = bar.style.width;
    bar.classList.add('bar-fill');
    bar.style.width = '0%';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        bar.style.width = target;
      });
    });
  });
}

function animateLine(pathId) {
  const path = document.getElementById(pathId);
  if (!path || !path.getTotalLength) return;
  const len = path.getTotalLength();
  path.style.transition = 'none';
  path.style.strokeDasharray = `${len}`;
  path.style.strokeDashoffset = `${len}`;
  void path.getBoundingClientRect();
  path.style.transition = 'stroke-dashoffset 0.85s cubic-bezier(0.16, 1, 0.3, 1)';
  path.style.strokeDashoffset = '0';
}

function toggleMoreMenu(forceState) {
  const sheet = document.getElementById('mobile-more-sheet');
  const backdrop = document.getElementById('mobile-more-backdrop');
  const isOpen = typeof forceState === 'boolean' ? forceState : sheet.classList.contains('hidden');
  sheet.classList.toggle('hidden', !isOpen);
  backdrop.classList.toggle('hidden', !isOpen);
}

function switchTab(tabId) {
  document.querySelectorAll('.tab-panel').forEach((el) => el.classList.add('hidden'));
  const activePanel = document.getElementById('tab-' + tabId);
  if (activePanel) activePanel.classList.remove('hidden');

  document.querySelectorAll('.nav-item, .mobile-nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });

  const moreTabs = ['banners', 'contact', 'content', 'devices', 'reports', 'blog', 'events', 'gallery'];
  document.getElementById('mobile-more-btn')?.classList.toggle('active', moreTabs.includes(tabId));

  const isManage = ['blog', 'events', 'gallery'].includes(tabId);
  document.getElementById('analytics-controls')?.classList.toggle('hidden', isManage);

  document.getElementById('page-title').textContent = TAB_TITLES[tabId];
  document.getElementById('mobile-page-title').textContent = TAB_TITLES[tabId];
  animatePanelCards(activePanel);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function buildPath(values, maxVal) {
  const startX = 40;
  const endX = 780;
  const step = (endX - startX) / (values.length - 1);
  return values
    .map((v, i) => {
      const x = startX + i * step;
      const y = 200 - (v / maxVal) * 180;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

function setRange(rangeKey) {
  const d = RANGE_DATA[rangeKey];
  document.querySelectorAll('.range-btn').forEach((btn) => {
    const isActive = btn.dataset.range === rangeKey;
    btn.classList.toggle('bg-surface', isActive);
    btn.classList.toggle('text-ink', isActive);
    btn.classList.toggle('shadow-sm', isActive);
    btn.classList.toggle('font-semibold', isActive);
  });

  document.getElementById('kpi-visitors').textContent = d.visitors;
  document.getElementById('kpi-unique').textContent = d.unique;
  document.getElementById('delta-visitors').textContent = d.dVisitors;
  document.getElementById('kpi-apps').textContent = d.apps;
  document.getElementById('delta-apps').textContent = d.dApps;
  document.getElementById('kpi-enquiries').textContent = d.enquiries;
  document.getElementById('delta-enquiries').textContent = d.dEnquiries;
  document.getElementById('kpi-whatsapp').textContent = d.whatsapp;
  document.getElementById('delta-whatsapp').textContent = d.dWhatsapp;
  document.getElementById('kpi-calls').textContent = d.calls;
  document.getElementById('delta-calls').textContent = d.dCalls;
  document.getElementById('kpi-conversion').textContent = d.conversion;
  document.getElementById('delta-conversion').textContent = d.dConversion;

  document.getElementById('line-visitors').setAttribute('d', buildPath(d.chartVisitors, 600));
  document.getElementById('line-enquiries').setAttribute('d', buildPath(d.chartEnquiries, 600));
  document.getElementById('line-apps').setAttribute('d', buildPath(d.chartApps, 600));

  animateLine('line-visitors');
  animateLine('line-enquiries');
  animateLine('line-apps');

  const xLabels = document.getElementById('x-labels');
  const startX = 40;
  const step = 740 / (d.labels.length - 1);
  xLabels.innerHTML = d.labels
    .map((lbl, i) => `<text x="${(startX + i * step).toFixed(1)}" y="224" text-anchor="middle">${lbl}</text>`)
    .join('');
}

function renderBlogList() {
  const q = (document.getElementById('blog-search')?.value || '').toLowerCase();
  const cat = document.getElementById('blog-filter-cat')?.value || 'all';
  const container = document.getElementById('blog-posts-container');
  if (!container) return;
  const filtered = BLOG_POSTS.filter((p) => (cat === 'all' || p.category === cat) && p.title.toLowerCase().includes(q));
  container.innerHTML =
    filtered
      .map(
        (p, idx) => `
    <div onclick="openBlogEditor(${idx})" class="bg-surface border border-whisper rounded-[16px] shadow-card overflow-hidden hover:border-service/40 transition-colors cursor-pointer aspect-square flex flex-col">
      <div class="relative flex-1 bg-lab overflow-hidden">
        <img src="${p.cover || 'https://picsum.photos/seed/militia-lab/600/600'}" alt="${p.title}" class="w-full h-full object-cover" />
        <span class="absolute top-3 left-3 px-2 py-0.5 rounded-[6px] bg-surface/95 backdrop-blur-sm text-servicedeep text-[11px] font-semibold">${p.category}</span>
      </div>
      <div class="p-4 flex flex-col justify-between gap-2 bg-surface">
        <div class="font-semibold text-sm sm:text-base text-ink line-clamp-2">${p.title}</div>
        <div class="text-xs text-slatebody flex items-center justify-between gap-2">
          <span class="truncate">${p.author} · ${Math.max(1, Math.ceil(p.words / 200))} min</span>
          <span class="font-semibold text-service shrink-0">Edit →</span>
        </div>
      </div>
    </div>
  `
      )
      .join('') || '<div class="col-span-full p-6 text-sm text-slatemuted text-center bg-surface border border-whisper rounded-[16px]">No posts match your filter.</div>';
}

function filterBlogPosts() {
  renderBlogList();
}

function openBlogEditor(idx) {
  document.getElementById('blog-list-view').classList.add('hidden');
  document.getElementById('blog-editor-view').classList.remove('hidden');
  document.getElementById('blog-md-wrap').classList.add('hidden');
  if (typeof idx === 'number' && BLOG_POSTS[idx]) {
    const p = BLOG_POSTS[idx];
    document.getElementById('blog-title').value = p.title;
    document.getElementById('blog-slug').value = p.slug;
    document.getElementById('blog-category').value = p.category;
    document.getElementById('blog-author').value = p.author;
    document.getElementById('blog-content').value = p.content;
  } else {
    document.getElementById('blog-title').value = '';
    document.getElementById('blog-slug').value = '';
    document.getElementById('blog-content').value = '';
  }
  updateWordCount();
}

function closeBlogEditor() {
  document.getElementById('blog-editor-view').classList.add('hidden');
  document.getElementById('blog-list-view').classList.remove('hidden');
}

function toggleMdPreview() {
  const ta = document.getElementById('blog-content');
  const preview = document.getElementById('blog-live-preview');
  const btn = document.getElementById('btn-md-preview');
  const isPreviewing = !preview.classList.contains('hidden');
  if (isPreviewing) {
    preview.classList.add('hidden');
    ta.classList.remove('hidden');
    btn.textContent = 'Preview';
  } else {
    const raw = ta.value || 'Nothing to preview yet.';
    preview.innerHTML = raw
      .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold text-ink mt-4 mb-2">$1</h2>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      .replace(/\n/g, '<br />');
    ta.classList.add('hidden');
    preview.classList.remove('hidden');
    btn.textContent = 'Edit';
  }
}

function updateWordCount() {
  const text = document.getElementById('blog-content').value.trim();
  const words = text ? text.split(/\s+/).length : 0;
  const mins = Math.max(1, Math.ceil(words / 200));
  document.getElementById('editor-word-count').textContent = `${words} words · ${mins} min read`;
}

function insertMd(snippet) {
  const ta = document.getElementById('blog-content');
  const start = ta.selectionStart;
  ta.value = ta.value.slice(0, start) + snippet + ta.value.slice(ta.selectionEnd);
  ta.focus();
  updateWordCount();
}

function handleCoverUpload(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  document.getElementById('blog-cover-preview').src = url;
  document.getElementById('blog-cover').value = `/assets/blog/${file.name}`;
  showToast('Cover image updated');
}

function syncBlogSlug() {
  const title = document.getElementById('blog-title').value;
  const slug = title.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
  document.getElementById('blog-slug').value = slug;
}

function saveBlogPost() {
  const title = document.getElementById('blog-title').value.trim();
  const slug = document.getElementById('blog-slug').value.trim() || 'untitled-post';
  const category = document.getElementById('blog-category').value;
  const author = document.getElementById('blog-author').value;
  const coverImage = document.getElementById('blog-cover').value;
  const coverAlt = document.getElementById('blog-alt').value;
  const description = document.getElementById('blog-desc').value;
  const content = document.getElementById('blog-content').value;
  if (!title) {
    showToast('Please enter a post title');
    return;
  }

  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  BLOG_POSTS.unshift({ title, slug, category, author, words, date: 'Just now', content });
  renderBlogList();

  const md = `---\nslug: "${slug}"\ntitle: "${title}"\nseoTitle: "${title} | Militia"\ndescription: "${description}"\ndate: "${new Date().toISOString()}"\nauthor: "${author}"\ncategory: "${category}"\ncoverImage: "${coverImage}"\ncoverAlt: "${coverAlt}"\n---\n\n${content}`;
  document.getElementById('blog-md-filename').textContent = slug;
  document.getElementById('blog-md-preview').textContent = md;
  document.getElementById('blog-md-wrap').classList.remove('hidden');
  showToast('Post published & Markdown generated');
}

function copyBlogMd() {
  const md = document.getElementById('blog-md-preview').textContent;
  navigator.clipboard?.writeText(md);
  showToast('Markdown copied to clipboard');
}

let toastTimer;
function showToast(msg) {
  const el = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
}

function createEvent(e) {
  e.preventDefault();
  const title = document.getElementById('event-title').value;
  const date = document.getElementById('event-date').value;
  const time = document.getElementById('event-time').value;
  document
    .getElementById('events-list')
    .insertAdjacentHTML(
      'afterbegin',
      `<div class="bg-surface border border-whisper rounded-[16px] shadow-card overflow-hidden aspect-square flex flex-col">
        <div class="relative flex-1 bg-lab overflow-hidden">
          <img src="https://picsum.photos/seed/${encodeURIComponent(title)}/600/600" alt="${title}" class="w-full h-full object-cover" />
          <span class="absolute top-3 left-3 px-2 py-0.5 rounded-[6px] bg-surface/95 backdrop-blur-sm text-servicedeep text-[11px] font-semibold">Upcoming</span>
        </div>
        <div class="p-4 bg-surface space-y-1">
          <div class="font-semibold text-sm sm:text-base text-ink line-clamp-2">${title}</div>
          <div class="text-xs text-slatebody tabular">${date} · ${time}</div>
        </div>
      </div>`
    );
  document.getElementById('event-form-wrap').classList.add('hidden');
  showToast('Event added');
  e.target.reset();
}

function createGalleryItem(e) {
  e.preventDefault();
  const title = document.getElementById('gal-title').value;
  const cat = document.getElementById('gal-cat').value;
  const url = document.getElementById('gal-url').value;
  document
    .getElementById('gallery-grid')
    .insertAdjacentHTML(
      'afterbegin',
      `<div class="bg-surface border border-whisper rounded-[16px] shadow-card overflow-hidden aspect-square flex flex-col">
        <div class="relative flex-1 bg-lab overflow-hidden">
          <img src="${url}" alt="${title}" class="w-full h-full object-cover" />
          <span class="absolute top-3 left-3 px-2 py-0.5 rounded-[6px] bg-surface/95 backdrop-blur-sm text-servicedeep text-[11px] font-semibold">${cat}</span>
        </div>
        <div class="p-4 bg-surface">
          <div class="font-semibold text-sm sm:text-base text-ink truncate">${title}</div>
        </div>
      </div>`
    );
  document.getElementById('gallery-form-wrap').classList.add('hidden');
  showToast('Photo added to gallery');
  e.target.reset();
}

document.addEventListener('DOMContentLoaded', loadComponents);
