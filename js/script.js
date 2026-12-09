// Convert Chinese date format (e.g. "2026年4月15日") to English (e.g. "April 15, 2026")
function formatDate(dateStr, lang) {
    if (lang !== 'en') return dateStr;
    const months = ['January','February','March','April','May','June',
                    'July','August','September','October','November','December'];
    const match = dateStr.match(/(\d+)年(\d+)月(\d+)日/);
    if (!match) return dateStr;
    const [, year, month, day] = match;
    return `${months[parseInt(month, 10) - 1]} ${parseInt(day, 10)}, ${year}`;
}

// Data storage
let mediaData = null;
let teamsData = null;
let leaderboardData = null;
let timelineData = null;
let highlightsData = null;
let translationsData = null;
let hopeStandingsData = null;

// Current language — default English; flipped to 'zh' only if visitor is confirmed in China
let currentLang = 'en';
let isShowingAll = false;

// Detect initial language: respect saved choice, else infer from the browser itself.
//
// This used to call a third-party geo-IP API (api.country.is). Two problems:
//   1. It is a cross-border request — unreliable or blocked from mainland China.
//   2. Its failure path returned 'en', so the very visitors it existed to serve
//      were the ones most likely to be handed the English site, after a 1.5s stall.
//
// navigator.languages is both instant and a better signal than IP: a Chinese
// reader abroad still wants Chinese. Time zone is the fallback for the case where
// the browser is set to English but the machine sits in mainland China.
function detectInitialLanguage() {
    const saved = localStorage.getItem('userLang');
    if (saved === 'zh' || saved === 'en') return saved;

    const langs = navigator.languages && navigator.languages.length
        ? navigator.languages
        : [navigator.language || ''];
    // 只看首选语言 (第一个), 英文首选、中文只是备选的人看英文
    if (/^zh\b/i.test(langs[0] || '')) return 'zh';

    try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        if (['Asia/Shanghai', 'Asia/Chongqing', 'Asia/Chungking',
             'Asia/Harbin', 'Asia/Urumqi', 'Asia/Kashgar'].includes(tz)) return 'zh';
    } catch (e) {
        /* Intl 不可用时按英文处理 */
    }

    return 'en';
}

function applyLanguageUI(lang) {
    document.documentElement.lang = (lang === 'zh') ? 'zh-CN' : 'en';
    // 带 data-href-zh / data-href-en 的链接按语言换网址 (如青瞳 logo)
    document.querySelectorAll('[data-href-zh][data-href-en]').forEach(a => {
        a.href = a.getAttribute(`data-href-${lang}`);
    });
    document.querySelectorAll('.lang-btn').forEach(btn => {
        const onclickAttr = btn.getAttribute('onclick') || '';
        btn.classList.toggle('active', onclickAttr.includes(`'${lang}'`));
    });
}

// Track modal titles
const trackTitles = {
    'oval': {
        zh: '仿真椭圆赛道',
        en: 'Simulation Oval Track'
    },
    'formula': {
        zh: '仿真复赛方程式赛道',
        en: 'Simulation Formula Track'
    },
    'tianmen': {
        zh: '天门山决赛赛道',
        en: 'Tianmen Mountain Final Track'
    },
    'pingpong2026': {
        zh: 'HOPE AI Challenge',
        en: 'HOPE AI Challenge'
    },
    'tianmen2026': {
        zh: '天门山正赛',
        en: 'Tianmen Mountain Main Race'
    },
    'shanghai2026': {
        zh: 'Hitch Open 2026决赛',
        en: 'Hitch Open 2026 Finals'
    }
};

// Track detailed descriptions (HTML allowed)
const trackDetails = {
    'pingpong2026': {
        zh: {
            intro: `HOPE AI Challenge 是 Hitch Open 2026 赛季全新旗舰赛项，全球首个 AI 自主决策机器人乒乓球赛事。机器人全程无人工干预，依托视觉实时感知、轨迹预测、战术选择与击球规划，与人类高水平选手高速连续对抗。两大核心节点贯穿 2026 赛季——7 月 WAIC 全球首发，8 月世界人形机器人运动会世界级实战验证。`,
            body: `
            <div class="track-events">
                <div class="track-event-card">
                    <div class="track-event-date">2026.7</div>
                    <h4 class="track-event-title">WAIC 世界人工智能大会</h4>
                    <p class="track-event-body">WAIC 是全球人工智能领域最具影响力的国家级顶级盛会之一，由国家部委、中科院、中国科协及上海市人民政府共同主办，是中国面向全球展示 AI 前沿趋势、产业方向与国际合作的重要窗口。</p>
                    <p class="track-event-body">Hitch Open 将在 2026 WAIC 期间呈现 AI 自主决策机器人乒乓表演赛，以高观赏性、高互动性和高技术密度的机器人竞技场景，展示物理智能在真实运动对抗中的感知、决策与执行能力。</p>
                </div>
                <div class="track-event-card">
                    <div class="track-event-date">2026.8.22-26</div>
                    <h4 class="track-event-title">世界人形机器人运动会</h4>
                    <p class="track-event-body">世界人形机器人运动会是全球最具话题性和前瞻性的机器人竞技舞台之一，依托国家级平台、央级媒体传播势能和北京"冰丝带"这一世界级地标，具备极强的科技传播力、公众关注度和国际影响力。</p>
                    <p class="track-event-body">Hitch Open 将在这一顶级舞台上承办 AI 自主决策机器人乒乓官方比赛项目，以高观赏性、高技术密度和高实战价值的机器人竞技形式，集中呈现人形机器人在感知、决策、控制、协调与实时反应能力上的综合水平，帮助品牌占位具身智能与人形机器人未来赛道。</p>
                </div>
            </div>
        `
        },
        en: {
            intro: `HOPE AI Challenge is the flagship new event of the Hitch Open 2026 season — the world's first AI autonomous decision-making robot table-tennis competition. Robots run end-to-end with no human intervention: real-time vision, trajectory prediction, tactical choice and swing planning enable sustained high-speed rallies against elite human players. Two anchor moments shape the 2026 season — global launch at WAIC in July, and world-class field validation at the World Humanoid Robot Games in August.`,
            body: `
            <div class="track-events">
                <div class="track-event-card">
                    <div class="track-event-date">2026.7</div>
                    <h4 class="track-event-title">WAIC · World AI Conference</h4>
                    <p class="track-event-body">WAIC is one of the most influential national-level AI summits worldwide, co-organized by central ministries, the Chinese Academy of Sciences, the China Association for Science and Technology and the Shanghai Municipal Government. It is China's principal window for presenting AI frontier trends, industry direction and international collaboration to the world.</p>
                    <p class="track-event-body">At WAIC 2026, Hitch Open will present an AI autonomous decision-making robot table-tennis exhibition — a highly watchable, highly interactive, highly technical competition scene that showcases physical AI's perception, decision-making and execution in real, full-speed sports.</p>
                </div>
                <div class="track-event-card">
                    <div class="track-event-date">2026.8.22-26</div>
                    <h4 class="track-event-title">World Humanoid Robot Games</h4>
                    <p class="track-event-body">The World Humanoid Robot Games is among the most talked-about and forward-looking robot competition stages globally. Backed by a national-level platform, top-tier state media reach and Beijing's world-class "Ice Ribbon" landmark, it commands exceptional tech-communication power, public attention and international influence.</p>
                    <p class="track-event-body">Hitch Open will host the official AI autonomous decision-making robot table-tennis competition on this premier stage. A highly watchable, technically dense and combat-ready format showcases humanoid robots' integrated abilities in perception, decision-making, control, coordination and real-time reaction — anchoring the brand in the future track of embodied AI and humanoid robotics.</p>
                </div>
            </div>
        `
        }
    }
};

// Load JSON data
async function loadData() {
    try {
        console.log('Loading data from JSON files...');

        // Load all JSON files
        const v = '20260803';
        const fetchOpts = { cache: 'no-cache' };
        const [media, teams, leaderboard, timeline, highlights, translations] = await Promise.all([
            fetch(`data/media.json?v=${v}`, fetchOpts).then(r => r.json()),
            fetch(`data/teams.json?v=${v}`, fetchOpts).then(r => r.json()),
            fetch(`data/leaderboard.json?v=${v}`, fetchOpts).then(r => r.json()),
            fetch(`data/timeline.json?v=${v}`, fetchOpts).then(r => r.json()),
            fetch(`data/highlights.json?v=${v}`, fetchOpts).then(r => r.json()),
            fetch(`data/translations.json?v=${v}`, fetchOpts).then(r => r.json())
        ]);

        // 积分榜只在 HOPE 页出现，其它页面不必多拉一次
        if (document.querySelector('.standings-table')) {
            hopeStandingsData = await fetch(`data/hope-standings.json?v=${v}`, fetchOpts).then(r => r.json());
        }

        mediaData = media;
        teamsData = teams;
        leaderboardData = leaderboard;
        timelineData = timeline;
        highlightsData = highlights;
        translationsData = translations;

        console.log('Data loaded:', {
            media: mediaData.items.length,
            teams: teamsData.items.length,
            leaderboard: leaderboardData.items.length,
            timeline2025: (timelineData.items2025 || []).length,
            timeline2026: (timelineData.items2026 || []).length,
            highlights: highlightsData.items.length
        });

        // Render all sections with current language
        renderMedia();
        renderHopeStandings();
        renderTeams();
        renderLeaderboard();
        renderTimeline();
        renderHighlights();

        // Apply translations from JSON to initial page load
        updateStaticContent(currentLang);

        console.log('✓ All data loaded and rendered successfully');
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// Render media coverage
function renderMedia() {
    const mediaGrid = document.getElementById('mediaGrid');
    const mediaCoverageTitle = document.getElementById('mediaCoverageTitle');
    const moreNewsBtn = document.getElementById('moreNewsBtn');

    if (!mediaGrid) {
        console.error('mediaGrid element not found');
        return;
    }

    // Check if data exists and has items
    if (!mediaData || !mediaData.items || mediaData.items.length === 0) {
        mediaGrid.innerHTML = '<div class="no-data">No Data</div>';
        if (moreNewsBtn) moreNewsBtn.style.display = 'none';
        return;
    }

    // Update section title
    if (mediaCoverageTitle) {
        mediaCoverageTitle.textContent = mediaData.title[currentLang];
    }

    // Show more button if hidden
    if (moreNewsBtn) moreNewsBtn.style.display = 'inline-block';

    // Render media cards
    mediaGrid.innerHTML = mediaData.items.map((item, index) => {
        // 卡片一样大 (不再分大卡小卡); 标题最多 3 行, 完整标题放 title 提示
        const cardClass = `media-card ${item.isHidden ? 'media-card-hidden' : ''}`;
        const title = item.title[currentLang];
        const titleAttr = String(title).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const source = item.source[currentLang];

        // 获取图片路径：优先使用item.image，其次使用defaultImage，最后使用占位图
        const imagePath = item.image || mediaData.defaultImage || 'images/news-placeholder.jpg';

        // 如果有URL，添加点击事件和样式
        const clickable = item.url ? 'media-card-clickable' : '';
        const clickHandler = item.url ? `onclick="window.open('${item.url}', '_blank')"` : '';
        const cursorStyle = item.url ? 'cursor: pointer;' : '';

        return `
            <div class="${cardClass} ${clickable}" ${clickHandler} style="${cursorStyle}">
                <div class="media-image"><img ${index < 4 ? `src="${imagePath}"` : `data-src="${imagePath}"`} alt="" decoding="async" onerror="this.parentElement.classList.add('img-failed')"></div>
                <div class="media-content">
                    <div class="media-date">${formatDate(item.date, currentLang)}</div>
                    <h3 class="media-title" title="${titleAttr}">${title}</h3>
                    <div class="media-source">${source}</div>
                </div>
            </div>
        `;
    }).join('');

    // Update button text
    if (moreNewsBtn) {
        moreNewsBtn.textContent = isShowingAll ? mediaData.lessButton[currentLang] : mediaData.moreButton[currentLang];
    }

    // Hide hidden cards
    document.querySelectorAll('.media-card-hidden').forEach(card => {
        card.style.display = isShowingAll ? 'flex' : 'none';
    });

    initMediaLazyLoad();

    console.log(`✓ Rendered ${mediaData.items.length} media items in ${currentLang}`);
}

// Manual lazy loading via IntersectionObserver — native loading="lazy" is
// unreliable for innerHTML-inserted images on iOS Safari (stays blank until
// a reflow, e.g. pinch-zoom). Falls back to eager loading without IO support.
function initMediaLazyLoad() {
    const imgs = document.querySelectorAll('.media-image img[data-src]');
    if (!('IntersectionObserver' in window)) {
        imgs.forEach(img => { img.src = img.dataset.src; img.removeAttribute('data-src'); });
        return;
    }
    const io = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const img = entry.target;
            if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
            obs.unobserve(img);
        });
    }, { rootMargin: '400px 0px' });
    imgs.forEach(img => io.observe(img));
}

// Render teams
function renderTeams() {
    const teamsGrid = document.querySelector('.teams-grid');
    const teamsTitle = document.querySelector('#teams .section-title');
    const teamsSubtitle = document.querySelector('#teams .section-subtitle');

    if (!teamsGrid) {
        console.error('teams-grid element not found');
        return;
    }

    // Check if data exists and has items
    if (!teamsData || !teamsData.items || teamsData.items.length === 0) {
        teamsGrid.innerHTML = '<div class="no-data">No Data</div>';
        return;
    }

    // Update title and subtitle
    if (teamsTitle) {
        teamsTitle.textContent = teamsData.title[currentLang];
    }
    if (teamsSubtitle) {
        teamsSubtitle.textContent = teamsData.subtitle[currentLang];
    }

    // Render team cards
    teamsGrid.innerHTML = teamsData.items.map((team, index) => {
        const logoPath = team.logo || 'images/teams/logos/placeholder.png';
        return `
        <div class="team-card" data-team-index="${index}" style="cursor: pointer;">
            <div class="team-logo">
                <img src="${logoPath}" alt="${team.name[currentLang]} Logo" onerror="this.src='images/teams/logos/placeholder.png'">
            </div>
            <div class="team-name">${team.name[currentLang]}</div>
        </div>
        `;
    }).join('');

    // Add click event listeners to all team cards
    const teamCards = teamsGrid.querySelectorAll('.team-card');
    teamCards.forEach(card => {
        card.addEventListener('click', function() {
            const teamIndex = parseInt(this.getAttribute('data-team-index'));
            openTeamModal(teamIndex);
        });
    });

    console.log(`✓ Rendered ${teamsData.items.length} teams in ${currentLang}`);
}

// Team modal functions
function openTeamModal(teamIndex) {
    console.log('openTeamModal called with index:', teamIndex);

    if (!teamsData || !teamsData.items) {
        console.error('teamsData not available');
        return;
    }

    const team = teamsData.items[teamIndex];
    if (!team) {
        console.error('Team not found at index:', teamIndex);
        return;
    }

    console.log('Team data:', team);

    const modal = document.getElementById('teamModal');
    if (!modal) {
        console.error('Team modal element not found');
        return;
    }

    console.log('Modal found, updating content...');

    // Check if required fields exist
    if (!team.teamName || !team.description) {
        console.error('Team data incomplete:', team);
        alert('队伍数据不完整，请刷新页面（Ctrl+Shift+R 或 Cmd+Shift+R）清除缓存后重试');
        return;
    }

    // Update modal content
    document.getElementById('teamModalUniversityName').textContent = team.name[currentLang];
    document.getElementById('teamModalTeamName').textContent = team.teamName[currentLang];
    document.getElementById('teamModalDescription').textContent = team.description[currentLang];

    // Render professors (supports multiple professors)
    const professorsContainer = document.getElementById('teamModalProfessors');

    if (!team.professors || team.professors.length === 0) {
        professorsContainer.innerHTML = '<div class="no-data" style="margin: 20px 0;">No Data</div>';
    } else {
        professorsContainer.innerHTML = team.professors.map(professor => `
            <div class="team-modal-professor">
                <img class="professor-avatar" src="${professor.avatar}" alt="${professor.name[currentLang]}">
                <div class="professor-info">
                    <h5 class="professor-name">${professor.name[currentLang]}</h5>
                    <p class="professor-bio">${professor.bio[currentLang]}</p>
                </div>
            </div>
        `).join('');
    }

    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    console.log('✓ Team modal opened for:', team.name[currentLang]);
}

function closeTeamModal() {
    const modal = document.getElementById('teamModal');
    if (!modal) return;

    modal.classList.remove('active');
    document.body.style.overflow = '';

    console.log('Closing team modal');
}

// Render leaderboard
function renderLeaderboard() {
    const tbody = document.querySelector('.leaderboard-table tbody');
    const leaderboardTitle = document.querySelector('#leaderboard .section-title');
    const headers = document.querySelectorAll('.leaderboard-table th');

    if (!tbody) {
        console.error('leaderboard tbody element not found');
        return;
    }

    // Check if data exists and has items
    if (!leaderboardData || !leaderboardData.items || leaderboardData.items.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="no-data">No Data</td></tr>';
        return;
    }

    // Update title
    if (leaderboardTitle) {
        leaderboardTitle.textContent = leaderboardData.title[currentLang];
    }

    // Update table headers
    if (headers.length >= 4) {
        headers[0].textContent = leaderboardData.headers.rank[currentLang];
        headers[1].textContent = leaderboardData.headers.team[currentLang];
        headers[2].textContent = leaderboardData.headers.record[currentLang];
        headers[3].textContent = leaderboardData.headers.points[currentLang];
    }

    // Render leaderboard rows
    tbody.innerHTML = leaderboardData.items.map(item => `
        <tr class="${item.rankClass}">
            <td>${item.rank}</td>
            <td>${item.team[currentLang]}</td>
            <td>${item.record}</td>
            <td>${item.points}</td>
        </tr>
    `).join('');

    console.log(`✓ Rendered ${leaderboardData.items.length} leaderboard entries in ${currentLang}`);
}

// Render timeline
// Render HOPE Beijing standings (hope.html only)
function renderHopeStandings() {
    const tbody = document.querySelector('.standings-table tbody');
    if (!tbody || !hopeStandingsData) return;

    const d = hopeStandingsData;
    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setText('standingsTitle', d.title[currentLang]);
    setText('standingsSub', d.subtitle[currentLang]);
    setText('standingsTier', typeof d.tier === 'string' ? d.tier : d.tier[currentLang]);

    const th = document.querySelectorAll('.standings-table th');
    if (th.length >= 4) {
        th[0].textContent = d.headers.rank[currentLang];
        th[1].textContent = d.headers.team[currentLang];
        th[2].textContent = d.headers.result[currentLang];
        th[3].textContent = d.headers.points[currentLang];
    }

    const row = (rank, team, result, points, cls) => `
        <tr class="${cls || ''}">
            <td class="col-rank">${rank}</td>
            <td class="col-team">${team}</td>
            <td class="col-result">${result}</td>
            <td class="col-points">${points}</td>
        </tr>`;

    let html = d.items.map(i =>
        row(i.rank, i.team[currentLang], i.result[currentLang], i.points, i.rankClass)
    ).join('');

    // 5–8 名：组委会确认前只给并列一行，确认后展开成 4 行
    const p = d.pending;
    if (p) {
        if (p.confirmed) {
            html += p.teams.map(t =>
                row(p.rank, t[currentLang], p.result[currentLang], p.points, '')
            ).join('');
        } else {
            html += row(
                p.rank,
                `<span class="standings-pending">${p.placeholder[currentLang]}</span>`,
                p.result[currentLang], p.points, 'row-pending'
            );
        }
    }
    tbody.innerHTML = html;

    const notes = document.querySelector('.standings-notes');
    if (notes && d.notes) {
        notes.innerHTML = d.notes.map(n => `<li>${n[currentLang]}</li>`).join('');
    }

    const shown = d.items.length + (p ? (p.confirmed ? p.teams.length : 1) : 0);
    console.log(`\u2713 Rendered ${shown} standings rows in ${currentLang}`);

    renderHopeRules();
}


// 积分规则弹窗。数据来自 hope-standings.json 的 rules 段；
// 由 renderHopeStandings() 调用，所以初次加载和切换语言都会自动重渲染。
function renderHopeRules() {
    const r = hopeStandingsData && hopeStandingsData.rules;
    const modal = document.getElementById('rulesModal');
    if (!modal) return;

    const link = document.getElementById('standingsRulesLink');
    if (!r) {                       // 没有 rules 数据就把入口藏掉,别留个点不开的链接
        if (link) link.style.display = 'none';
        return;
    }
    // 字段可能是字符串,也可能是 {zh,en}
    const t = v => (v && typeof v === 'object') ? (v[currentLang] || v.en) : v;

    if (link) { link.style.display = ''; link.textContent = t(r.linkLabel); }
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('rulesModalTitle', t(r.title));
    set('rulesIntro', t(r.intro));

    const tb = r.table;
    const head = document.getElementById('rulesTableHead');
    if (head && tb) {
        head.innerHTML = ['place', 'atp', 'hope', 'note']
            .map(k => `<th class="rules-col-${k}">${t(tb.headers[k])}</th>`).join('');
    }
    const body = document.getElementById('rulesTableBody');
    if (body && tb) {
        const row = (x, cls) => `
            <tr class="${cls || ''}">
                <td class="rules-col-place">${t(x.place)}</td>
                <td class="rules-col-atp">${t(x.atp)}</td>
                <td class="rules-col-hope">${t(x.hope)}</td>
                <td class="rules-col-note">${t(x.note)}</td>
            </tr>`;
        body.innerHTML = tb.rows.map(x => row(x)).join('')
                       + (tb.total ? row(tb.total, 'rules-row-total') : '');
    }

    set('rulesTiersTitle', r.tiers ? t(r.tiers.title) : '');
    const tiers = document.getElementById('rulesTiers');
    if (tiers) {
        tiers.innerHTML = (r.tiers ? r.tiers.items : []).map(i => `
            <li>
                <span class="rules-tier-name">${t(i.name)}</span>
                <span class="rules-tier-points">${i.points}</span>
                <span class="rules-tier-desc">${t(i.desc)}</span>
            </li>`).join('');
    }
    const fn = document.getElementById('rulesFootnotes');
    if (fn) fn.innerHTML = (r.footnotes || []).map(n => `<li>${t(n)}</li>`).join('');
}

function openRulesModal() {
    const modal = document.getElementById('rulesModal');
    if (!modal) return;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeRulesModal() {
    const modal = document.getElementById('rulesModal');
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// Esc 关闭
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        const modal = document.getElementById('rulesModal');
        if (modal && modal.classList.contains('active')) closeRulesModal();
    }
});

// Render timeline
let activeTimelineYear = '2026';

function renderTimelineItems(items) {
    const timelineItems = document.querySelector('.timeline-items');
    if (!timelineItems) return;

    timelineItems.innerHTML = items.map((item) => {
        const cardClass = item.dotState === 'active' ? 'card-active'
                        : item.status === 'upcoming' ? 'card-upcoming' : '';
        const titleClass = item.dotState === 'active' ? 'title-active'
                         : item.status === 'upcoming' ? 'title-upcoming' : '';
        const statusText = timelineData.statusLabels[item.status][currentLang];
        const statusClass = item.status === 'completed' ? 'status-done' : 'status-upcoming';
        const statusIcon = item.status === 'completed' ? '✓ ' : '● ';
        const badge = item.badge ? item.badge[currentLang] : '';
        const clickHandler = item.hasModal ? `onclick="openTrackModal('${item.track}')" style="cursor:pointer"` : '';
        const trackAttr = item.track ? `data-track="${item.track}"` : '';

        return `
            <div class="timeline-item">
                <div class="timeline-card ${cardClass}" style="background-image: url('${item.trackImage}')" ${clickHandler} ${trackAttr}>
                    <div class="sched-left">
                        <div class="sched-header">
                            ${badge ? `<span class="sched-badge">${badge}</span>` : ''}
                            <span class="sched-status ${statusClass}">${statusIcon}${statusText}</span>
                        </div>
                        <div class="sched-date">${item.date[currentLang]}</div>
                        <div class="sched-name">${item.title[currentLang]}</div>
                        <div class="sched-desc">${item.description[currentLang]}</div>
                        ${item.hasModal ? `<div class="track-preview"><img src="${item.trackImage}" alt="赛道图"></div>` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function renderTimeline() {
    const timelineTitle = document.getElementById('timelineTitle');

    if (!timelineData) {
        console.error('timelineData not loaded');
        return;
    }

    // Update title
    if (timelineTitle) {
        timelineTitle.textContent = timelineData.title[currentLang];
    }

    // Update tab labels for language
    document.querySelectorAll('.timeline-tab').forEach(tab => {
        tab.textContent = tab.getAttribute(`data-${currentLang}`) || tab.textContent;
    });

    // Render items for active year (skip isHidden)
    const rawItems = activeTimelineYear === '2026'
        ? (timelineData.items2026 || [])
        : (timelineData.items2025 || []);
    const items = rawItems.filter(item => !item.isHidden);
    renderTimelineItems(items);

    console.log(`✓ Rendered ${items.length} timeline items (${activeTimelineYear}) in ${currentLang}`);
}

function initTimelineTabs() {
    document.querySelectorAll('.timeline-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.timeline-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            activeTimelineYear = tab.getAttribute('data-year');
            renderTimeline();
        });
    });
}

// Toggle more news function
function toggleMoreNews(event) {
    console.log('=== toggleMoreNews called ===');

    const hiddenCards = document.querySelectorAll('.media-card-hidden');
    const btn = document.getElementById('moreNewsBtn');

    if (hiddenCards.length === 0) {
        console.error('ERROR: No hidden cards found!');
        return;
    }

    isShowingAll = !isShowingAll;

    hiddenCards.forEach((card, index) => {
        card.style.display = isShowingAll ? 'flex' : 'none';
    });

    if (btn && mediaData) {
        btn.textContent = isShowingAll ? mediaData.lessButton[currentLang] : mediaData.moreButton[currentLang];

        if (!isShowingAll) {
            // Scroll to media section
            const mediaSection = document.querySelector('.media-coverage');
            if (mediaSection) {
                mediaSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    }

    console.log('=== toggleMoreNews completed ===');
}

// Track modal functions
function openTrackModal(trackType) {
    const modal = document.getElementById('trackModal');
    const modalTitle = document.getElementById('trackModalTitle');
    const modalImage = document.getElementById('trackModalImage');

    // Get the track image from the timeline item
    const timelineItem = document.querySelector(`[data-track="${trackType}"]`);
    const trackImg = timelineItem ? timelineItem.querySelector('.track-preview img') : null;

    if (trackImg && trackImg.src) {
        modalImage.src = trackImg.src;
    }

    // Set title based on current language
    const lang = currentLang || 'zh';
    modalTitle.textContent = trackTitles[trackType][lang];

    // Set intro overlay + body description if available
    const detail = trackDetails[trackType];
    const langDetail = detail ? detail[lang] : null;
    const modalIntro = document.getElementById('trackModalIntro');
    const modalDesc = document.getElementById('trackModalDesc');
    if (modalIntro) modalIntro.innerHTML = langDetail && langDetail.intro ? `<p>${langDetail.intro}</p>` : '';
    if (modalDesc) modalDesc.innerHTML = langDetail && langDetail.body ? langDetail.body : '';

    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    console.log('Opening track modal:', trackType);
}

function closeTrackModal() {
    const modal = document.getElementById('trackModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';

    console.log('Closing track modal');
}

// Render highlights gallery
function renderHighlights() {
    const gallery = document.getElementById('highlightsGallery');
    const highlightsTitle = document.getElementById('highlightsTitle');

    if (!gallery) {
        console.error('highlightsGallery element not found');
        return;
    }

    // Check if data exists and has items
    if (!highlightsData || !highlightsData.items || highlightsData.items.length === 0) {
        gallery.innerHTML = '<div class="no-data">No Data</div>';
        return;
    }

    // Update section title
    if (highlightsTitle) {
        highlightsTitle.textContent = highlightsData.title[currentLang];
    }

    // Render gallery items
    gallery.innerHTML = highlightsData.items.map((item, index) => {
        const playIcon = item.type === 'video' ? '<div class="gallery-play-icon"></div>' : '';

        return `
        <div class="gallery-item" data-index="${index}" onclick="openLightbox(${index})">
            <div class="gallery-thumbnail" style="background-image: url('${item.thumbnail}');">
                ${playIcon}
            </div>
            <div class="gallery-info">
                <div class="gallery-title">${item.title[currentLang]}</div>
            </div>
        </div>
        `;
    }).join('');

    console.log('✓ Highlights gallery rendered:', highlightsData.items.length, 'items');
}

// Open lightbox with media
function openLightbox(index) {
    const item = highlightsData.items[index];
    const lightbox = document.getElementById('highlightLightbox');
    const mediaContainer = document.getElementById('lightboxMedia');
    const title = document.getElementById('lightboxTitle');
    const description = document.getElementById('lightboxDescription');

    // Set content
    if (item.type === 'video') {
        mediaContainer.innerHTML = `<iframe src="${item.source}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    } else {
        mediaContainer.innerHTML = `<img src="${item.source}" alt="${item.title[currentLang]}">`;
    }

    title.textContent = item.title[currentLang];
    description.textContent = item.description[currentLang];

    // Show lightbox
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';

    console.log('Lightbox opened:', item.title[currentLang]);
}

// Close lightbox
function closeLightbox() {
    const lightbox = document.getElementById('highlightLightbox');
    const mediaContainer = document.getElementById('lightboxMedia');

    // Stop video if playing
    mediaContainer.innerHTML = '';

    // Hide lightbox
    lightbox.classList.remove('active');
    document.body.style.overflow = '';

    console.log('Lightbox closed');
}

// Update static content with translations
function updateStaticContent(lang) {
    if (!translationsData) return;

    const t = translationsData[lang];

    // Update navigation links
    document.querySelectorAll('#navLinks a').forEach(link => {
        const text = link.getAttribute(`data-${lang}`);
        if (text) link.textContent = text;
    });

    // Hero section
    const heroSubtitle = document.querySelector('.hero-subtitle');
    const heroTagline = document.querySelector('.hero-tagline');
    const heroDesc = document.querySelector('.hero-content p');
    const heroMeta = document.querySelector('.hero-event-meta');

    if (heroSubtitle) heroSubtitle.innerHTML = t.heroSubtitle;
    if (heroTagline) heroTagline.innerHTML = t.heroTagline;
    if (heroDesc) heroDesc.innerHTML = t.heroDesc;
    if (heroMeta && t.heroMeta) heroMeta.textContent = t.heroMeta;

    // Update stat labels
    const statLabels = document.querySelectorAll('.hero-stats > div > div:last-child');
    if (statLabels[0]) statLabels[0].textContent = t.stat1;
    if (statLabels[1]) statLabels[1].textContent = t.stat2;
    if (statLabels[2]) statLabels[2].textContent = t.stat3;
    if (statLabels[3]) statLabels[3].textContent = t.stat4;

    // Update CTA buttons
    const ctaBtns = document.querySelectorAll('.cta-buttons a');
    if (ctaBtns[0]) ctaBtns[0].textContent = t.btn1;

    // Update about section
    const aboutTitle = document.querySelector('#about .section-title');
    if (aboutTitle) aboutTitle.textContent = t.aboutTitle;

    const aboutText = document.querySelector('#about .section-subtitle');
    if (aboutText) aboutText.innerHTML = t.aboutText;

    // Update mission section
    const missionTitle = document.getElementById('missionTitle');
    if (missionTitle) missionTitle.textContent = t.missionTitle;

    const missionSubtitle = document.getElementById('missionSubtitle');
    if (missionSubtitle) missionSubtitle.textContent = t.missionSubtitle;

    // Update record cards
    const recordTitles = document.querySelectorAll('.record-card h3');
    if (recordTitles[0]) recordTitles[0].innerHTML = `<strong>${t.recordsTitle1}</strong>`;
    if (recordTitles[1]) recordTitles[1].innerHTML = `<strong>${t.recordsTitle2}</strong>`;

    const recordTeams = document.querySelectorAll('.record-team');
    if (recordTeams[0]) recordTeams[0].textContent = t.recordsTeam1;
    if (recordTeams[1]) recordTeams[1].textContent = t.recordsTeam2;

    // Update impact section
    const impactTitle = document.querySelector('.impact .section-title');
    if (impactTitle) impactTitle.textContent = t.impactTitle;

    // Update contact section
    const contactTitle = document.getElementById('contactTitle');
    if (contactTitle) contactTitle.textContent = t.contactTitle;

    const contactItems = document.querySelectorAll('.contact-item');
    if (contactItems[0]) contactItems[0].innerHTML = `${t.contactGeneral}：<a href="mailto:info@intelligentracing.org">info@intelligentracing.org</a>`;
    if (contactItems[1]) contactItems[1].innerHTML = `${t.contactMedia}：<a href="mailto:media@intelligentracing.com">media@intelligentracing.com</a>`;

    // Update track section
    const trackTitle = document.getElementById('trackTitle');
    if (trackTitle) trackTitle.textContent = t.trackTitle;

    const trackSubtitle = document.getElementById('trackSubtitle');
    if (trackSubtitle) trackSubtitle.textContent = t.trackSubtitle;

    const trackSpec1Label = document.getElementById('trackSpec1Label');
    if (trackSpec1Label) trackSpec1Label.textContent = t.trackSpec1Label;

    const trackSpec1 = document.getElementById('trackSpec1');
    if (trackSpec1) trackSpec1.textContent = t.trackSpec1;

    const trackSpec2Label = document.getElementById('trackSpec2Label');
    if (trackSpec2Label) trackSpec2Label.textContent = t.trackSpec2Label;

    const trackSpec2 = document.getElementById('trackSpec2');
    if (trackSpec2) trackSpec2.textContent = t.trackSpec2;

    const trackSpec3Label = document.getElementById('trackSpec3Label');
    if (trackSpec3Label) trackSpec3Label.textContent = t.trackSpec3Label;

    const trackSpec3 = document.getElementById('trackSpec3');
    if (trackSpec3) trackSpec3.textContent = t.trackSpec3;

    const trackSpec4Label = document.getElementById('trackSpec4Label');
    if (trackSpec4Label) trackSpec4Label.textContent = t.trackSpec4Label;

    const trackSpec4 = document.getElementById('trackSpec4');
    if (trackSpec4) trackSpec4.textContent = t.trackSpec4;

    const trackDescription = document.getElementById('trackDescription');
    if (trackDescription) trackDescription.textContent = t.trackDescription;

    const trackImageTitle = document.getElementById('trackImageTitle');
    if (trackImageTitle) trackImageTitle.textContent = t.trackImageTitle;

    const trackImageDesc = document.getElementById('trackImageDesc');
    if (trackImageDesc) trackImageDesc.textContent = t.trackImageDesc;

    // Update highlights section
    const highlightsTitle = document.getElementById('highlightsTitle');
    if (highlightsTitle) highlightsTitle.textContent = t.highlightsTitle;

    // Update mission cards
    const mission1Title = document.getElementById('mission1Title');
    if (mission1Title) mission1Title.textContent = t.mission1Title;
    const mission1Text = document.getElementById('mission1Text');
    if (mission1Text) mission1Text.textContent = t.mission1Text;

    const mission2Title = document.getElementById('mission2Title');
    if (mission2Title) mission2Title.textContent = t.mission2Title;
    const mission2Text = document.getElementById('mission2Text');
    if (mission2Text) mission2Text.textContent = t.mission2Text;

    const mission3Title = document.getElementById('mission3Title');
    if (mission3Title) mission3Title.textContent = t.mission3Title;
    const mission3Text = document.getElementById('mission3Text');
    if (mission3Text) mission3Text.textContent = t.mission3Text;

    const mission4Title = document.getElementById('mission4Title');
    if (mission4Title) mission4Title.textContent = t.mission4Title;
    const mission4Text = document.getElementById('mission4Text');
    if (mission4Text) mission4Text.textContent = t.mission4Text;

    // Update impact numbers
    const impactNumber1 = document.getElementById('impactNumber1');
    if (impactNumber1) impactNumber1.textContent = t.impactNumber1;
    const impactNumber2 = document.getElementById('impactNumber2');
    if (impactNumber2) impactNumber2.textContent = t.impactNumber2;
    const impactNumber3 = document.getElementById('impactNumber3');
    if (impactNumber3) impactNumber3.textContent = t.impactNumber3;
    const impactNumber4 = document.getElementById('impactNumber4');
    if (impactNumber4) impactNumber4.textContent = t.impactNumber4;

    // Update impact labels
    const impactLabel1 = document.getElementById('impactLabel1');
    if (impactLabel1) impactLabel1.textContent = t.impactLabel1;
    const impactSublabel1 = document.getElementById('impactSublabel1');
    if (impactSublabel1) impactSublabel1.textContent = t.impactSublabel1;

    const impactLabel2 = document.getElementById('impactLabel2');
    if (impactLabel2) impactLabel2.textContent = t.impactLabel2;
    const impactSublabel2 = document.getElementById('impactSublabel2');
    if (impactSublabel2) impactSublabel2.textContent = t.impactSublabel2;

    const impactLabel3 = document.getElementById('impactLabel3');
    if (impactLabel3) impactLabel3.textContent = t.impactLabel3;
    const impactSublabel3 = document.getElementById('impactSublabel3');
    if (impactSublabel3) impactSublabel3.textContent = t.impactSublabel3;

    const impactLabel4 = document.getElementById('impactLabel4');
    if (impactLabel4) impactLabel4.textContent = t.impactLabel4;
    const impactSublabel4 = document.getElementById('impactSublabel4');
    if (impactSublabel4) impactSublabel4.textContent = t.impactSublabel4;

    // Update media stats
    const mediaStatTitle1 = document.getElementById('mediaStatTitle1');
    if (mediaStatTitle1) mediaStatTitle1.textContent = t.mediaStatTitle1;
    const mediaStatText1 = document.getElementById('mediaStatText1');
    if (mediaStatText1) mediaStatText1.textContent = t.mediaStatText1;

    const mediaStatTitle2 = document.getElementById('mediaStatTitle2');
    if (mediaStatTitle2) mediaStatTitle2.textContent = t.mediaStatTitle2;
    const mediaStatText2 = document.getElementById('mediaStatText2');
    if (mediaStatText2) mediaStatText2.textContent = t.mediaStatText2;

    const mediaStatTitle3 = document.getElementById('mediaStatTitle3');
    if (mediaStatTitle3) mediaStatTitle3.textContent = t.mediaStatTitle3;
    const mediaStatText3 = document.getElementById('mediaStatText3');
    if (mediaStatText3) mediaStatText3.textContent = t.mediaStatText3;

    const mediaStatTitle4 = document.getElementById('mediaStatTitle4');
    if (mediaStatTitle4) mediaStatTitle4.textContent = t.mediaStatTitle4;
    const mediaStatText4 = document.getElementById('mediaStatText4');
    if (mediaStatText4) mediaStatText4.textContent = t.mediaStatText4;

    const mediaStatTitle5 = document.getElementById('mediaStatTitle5');
    if (mediaStatTitle5) mediaStatTitle5.textContent = t.mediaStatTitle5;
    const mediaStatText5 = document.getElementById('mediaStatText5');
    if (mediaStatText5) mediaStatText5.textContent = t.mediaStatText5;

    // 全球媒体报道 As Covered By —— logo 条本身无需翻译，只有标题和描述两处
    ['globalPickupTitle', 'globalPickupNote'].forEach(id => {
        const el = document.getElementById(id);
        if (el && t[id]) el.textContent = t[id];
    });

    // Update team modal section titles
    const teamModalIntroTitle = document.getElementById('teamModalIntroTitle');
    if (teamModalIntroTitle) teamModalIntroTitle.textContent = t.teamModalIntroTitle;
    const teamModalProfessorsTitle = document.getElementById('teamModalProfessorsTitle');
    if (teamModalProfessorsTitle) teamModalProfessorsTitle.textContent = t.teamModalProfessorsTitle;

    // Update committee section language-specific content
    document.querySelectorAll('.committee-section .zh-content').forEach(el => {
        el.style.display = lang === 'zh' ? '' : 'none';
    });
    document.querySelectorAll('.committee-section .en-content').forEach(el => {
        el.style.display = lang === 'en' ? '' : 'none';
    });

    // Update committee expand button text
    document.querySelectorAll('.committee-expand-btn').forEach(btn => {
        const card = btn.closest('.committee-info-card');
        const span = btn.querySelector('span');
        if (card && span) {
            const isExpanded = card.classList.contains('expanded');
            span.textContent = isExpanded
                ? (lang === 'zh' ? '收起' : 'Show Less')
                : (lang === 'zh' ? '展开全文' : 'Read More');
        }
    });

    // Update all elements with data-zh and data-en attributes
    document.querySelectorAll('[data-zh][data-en]').forEach(element => {
        const text = element.getAttribute(`data-${lang}`);
        if (text) {
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.value = text;
            } else {
                element.innerHTML = text;
            }
        }
    });
}

// Committee cards expand/collapse - toggle all cards together
function toggleAllCommitteeCards() {
    const cards = document.querySelectorAll('.committee-info-card');
    const anyExpanded = Array.from(cards).some(c => c.classList.contains('expanded'));
    const shouldExpand = !anyExpanded;

    cards.forEach(card => {
        if (shouldExpand) {
            card.classList.add('expanded');
        } else {
            card.classList.remove('expanded');
        }
        const span = card.querySelector('.committee-expand-btn span');
        if (span) {
            span.textContent = shouldExpand
                ? (currentLang === 'zh' ? '收起' : 'Show Less')
                : (currentLang === 'zh' ? '展开全文' : 'Read More');
        }
    });
}

// Language switching
function switchLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('userLang', lang);
    applyLanguageUI(lang);

    // Update static content
    updateStaticContent(lang);

    // Re-render all JSON-driven sections with new language
    renderMedia();
    renderHopeStandings();
    renderTeams();
    renderLeaderboard();
    renderTimeline();
    renderHighlights();

    console.log(`✓ Language switched to ${lang}`);
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    initTimelineTabs();
    console.log('=== DOM loaded, setting up event listeners ===');

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add fade-in animation on scroll
    // threshold must be 0: a percentage threshold can never fire for sections
    // taller than the viewport (e.g. the media grid on phones), leaving them
    // permanently invisible but still clickable.
    const observerOptions = {
        threshold: 0,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.remove('section-hidden');
                entry.target.classList.add('section-visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.section').forEach(section => {
        section.classList.add('section-hidden');
        observer.observe(section);
    });

    // Close modal on ESC key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeTrackModal();
            closeTeamModal();
        }
    });

});

// Load data when window loads
window.addEventListener('load', async function() {
    console.log('=== Page fully loaded, initializing ===');

    // Decide language before rendering (geo-IP, with localStorage override)
    currentLang = await detectInitialLanguage();
    applyLanguageUI(currentLang);
    console.log(`✓ Initial language: ${currentLang}`);

    // Load data from JSON files
    await loadData();

    // Attach event listener to "View More" button
    const moreNewsBtn = document.getElementById('moreNewsBtn');
    if (moreNewsBtn) {
        console.log('Button found! Attaching click listener');
        moreNewsBtn.onclick = function(e) {
            console.log('>>> Button clicked! <<<');
            toggleMoreNews(e);
        };
    } else {
        console.error('❌ ERROR: Button with id "moreNewsBtn" not found!');
    }

    console.log('=== Initialization complete ===');
});


