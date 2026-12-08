document.addEventListener('DOMContentLoaded', () => {
    // Crisp inline SVG icon helpers (zero stock icon-font dependency)
    const ICONS = {
        grip: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>',
        chevronUp: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>',
        chevronDown: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
        note: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
        image: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
        sliders: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
        close: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
        trash: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
        warn: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        spinner: '<svg class="spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>',
        check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
        clock: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
        download: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4"/><path d="M2 17l.621 2.485A2 2 0 0 0 4.561 21h14.878a2 2 0 0 0 1.94-1.515L22 17"/></svg>',
        disc: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>'
    };

    // Core Elements
    const loader = document.getElementById('loader');
    const songsListBatch = document.getElementById('songs-list-batch');
    const songsListIndividual = document.getElementById('songs-list-individual');
    const trackCountBatch = document.getElementById('track-count-batch');
    const trackCountIndividual = document.getElementById('track-count-individual');
    const toast = document.getElementById('toast');
    const toastIcon = document.getElementById('toast-icon');
    const toastMsg = document.getElementById('toast-msg');

    // Unified Export Settings Dock Elements
    const exportOutputName = document.getElementById('export-output-name');
    const exportOutputMethod = document.getElementById('export-output-method');
    const exportTargetFormat = document.getElementById('export-target-format');
    const exportTargetBitrate = document.getElementById('export-target-bitrate');
    const primaryActionBtn = document.getElementById('primary-action-btn');

    function isNoiseEqualizerEnabled() {
        const checked = document.querySelector('input[name="export-noise-eq"]:checked');
        return checked ? checked.value === 'on' : false;
    }

    // --- Appearance Settings (Single Intentional Accent + Contrast-Safe Ink) ---
    const settingsBtn = document.getElementById('settings-btn');
    const settingsPanel = document.getElementById('settings-panel');
    const themePresets = document.querySelectorAll('.theme-preset');
    const primaryColorPicker = document.getElementById('primary-color-picker');
    const fontSelect = document.getElementById('font-select');

    settingsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        settingsPanel.classList.toggle('hidden');
    });

    document.addEventListener('click', (e) => {
        if (!settingsPanel.classList.contains('hidden') && !settingsPanel.contains(e.target) && !settingsBtn.contains(e.target)) {
            settingsPanel.classList.add('hidden');
        }
    });

    const themeColors = {
        amber: { accent: '#E5A03C', hover: '#D4902D' },
        teal: { accent: '#2DD4BF', hover: '#14B8A6' },
        vermilion: { accent: '#D95338', hover: '#C24127' },
        sage: { accent: '#4ADE80', hover: '#22C55E' },
        cobalt: { accent: '#60A5FA', hover: '#3B82F6' },
        silver: { accent: '#E4E4E7', hover: '#D4D4D8' }
    };

    function hexToRgb(hex) {
        const clean = (hex || '').replace('#', '');
        const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
        const num = parseInt(full, 16);
        if (isNaN(num)) return { r: 229, g: 160, b: 60 };
        return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
    }

    function getContrastInk(hex) {
        const { r, g, b } = hexToRgb(hex);
        const toLinear = (c) => {
            const s = c / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        };
        const lum = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
        return lum > 0.34 ? '#0B0B0D' : '#FFFFFF';
    }

    function darkenHex(hex, amount = 0.12) {
        const { r, g, b } = hexToRgb(hex);
        const clamp = (v) => Math.max(0, Math.min(255, Math.round(v * (1 - amount))));
        return '#' + [clamp(r), clamp(g), clamp(b)].map(v => v.toString(16).padStart(2, '0')).join('');
    }

    function applyAccentColor(accent, theme = null) {
        const root = document.documentElement.style;
        root.setProperty('--accent', accent);
        root.setProperty('--accent-ink', getContrastInk(accent));

        if (theme && themeColors[theme]) {
            root.setProperty('--accent-hover', themeColors[theme].hover);
            localStorage.setItem('aurora-theme-v2', theme);
        } else {
            root.setProperty('--accent-hover', darkenHex(accent, 0.12));
            localStorage.removeItem('aurora-theme-v2');
        }
        localStorage.setItem('aurora-accent-v2', accent);
    }

    themePresets.forEach(preset => {
        preset.addEventListener('click', () => {
            themePresets.forEach(p => p.classList.remove('active'));
            preset.classList.add('active');
            const theme = preset.getAttribute('data-theme');
            const colors = themeColors[theme];
            if (colors) {
                primaryColorPicker.value = colors.accent;
                applyAccentColor(colors.accent, theme);
            }
        });
    });

    primaryColorPicker.addEventListener('input', () => {
        themePresets.forEach(p => p.classList.remove('active'));
        applyAccentColor(primaryColorPicker.value);
    });

    const fontMapping = {
        'DM Sans': "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        'Plus Jakarta Sans': "'Plus Jakarta Sans', sans-serif",
        'Outfit': "'Outfit', sans-serif",
        'Lora': "'Lora', serif"
    };

    function applyFont(fontName) {
        const family = fontMapping[fontName] || fontMapping['DM Sans'];
        document.documentElement.style.setProperty('--font-body', family);
        localStorage.setItem('aurora-font-v2', fontName);
        if (fontSelect) fontSelect.value = fontName;
    }

    if (fontSelect) {
        fontSelect.addEventListener('change', () => applyFont(fontSelect.value));
    }

    const savedAccent = localStorage.getItem('aurora-accent-v2');
    const savedTheme = localStorage.getItem('aurora-theme-v2');
    const savedFont = localStorage.getItem('aurora-font-v2');

    if (savedAccent) {
        primaryColorPicker.value = savedAccent;
        if (savedTheme && themeColors[savedTheme]) {
            themePresets.forEach(p => p.classList.toggle('active', p.getAttribute('data-theme') === savedTheme));
            applyAccentColor(savedAccent, savedTheme);
        } else {
            themePresets.forEach(p => p.classList.remove('active'));
            applyAccentColor(savedAccent);
        }
    }
    if (savedFont) applyFont(savedFont);

    // Bulk Panel Elements
    const coverUploadArea = document.getElementById('cover-upload-area');
    const coverInput = document.getElementById('cover-input');
    const coverPreview = document.getElementById('cover-preview');
    const bulkAlbum = document.getElementById('bulk-album');
    const bulkArtist = document.getElementById('bulk-artist');
    const bulkYear = document.getElementById('bulk-year');
    const bulkGenre = document.getElementById('bulk-genre');
    const bulkComment = document.getElementById('bulk-comment');
    const bulkAlbumArtist = document.getElementById('bulk-album-artist');
    const bulkComposer = document.getElementById('bulk-composer');
    const bulkDiscnumber = document.getElementById('bulk-discnumber');
    const bulkDirectory = document.getElementById('bulk-directory');

    // Workspace State
    let selectedSongs = [];
    let uploadedCoverPath = null;
    let activeView = 'view-batch';
    let activeWebEngine = 'regular';
    let isDesktopEnv = true;

    const dropOverlay = document.getElementById('drop-overlay');
    const importBtnBatch = document.getElementById('import-btn-batch');
    const importBtnIndividual = document.getElementById('import-btn-individual');
    const batchEmptyState = document.getElementById('batch-empty-state');
    const individualEmptyState = document.getElementById('individual-empty-state');
    const batchAppendDropzone = document.getElementById('batch-append-dropzone');
    const individualAppendDropzone = document.getElementById('individual-append-dropzone');
    const batchWorkspaceContent = document.getElementById('batch-workspace-content');
    const individualWorkspaceContent = document.getElementById('individual-workspace-content');
    const clearBtnBatch = document.getElementById('clear-files-btn-batch');
    const clearBtnIndividual = document.getElementById('clear-files-btn-individual');
    const autoNumberBtn = document.getElementById('auto-number-btn');
    const autoNumberBtnBatch = document.getElementById('auto-number-btn-batch');
    const nativeImportBtnBatch = document.getElementById('native-import-btn-batch');
    const nativeImportBtnIndividual = document.getElementById('native-import-btn-individual');

    // Web Downloader Elements
    const webCardRegular = document.getElementById('web-card-regular');
    const webCardAudiomack = document.getElementById('web-card-audiomack');
    const urlInput = document.getElementById('url-input');
    const audiomackUrlInput = document.getElementById('audiomack-url-input');

    // Tab Elements (Top Tabs + Mobile Liquid Glass Bottom Bar)
    const tabBtns = document.querySelectorAll('.tab-btn');
    const mobileNavBtns = document.querySelectorAll('.mobile-nav-btn');
    const viewSections = document.querySelectorAll('.view-section');
    const exportDockSummary = document.getElementById('export-dock-summary');
    const collapseBtns = document.querySelectorAll('.section-collapse-btn');

    function updateExportDockSummary() {
        if (!exportDockSummary) return;
        const methodLabel = exportOutputMethod.value === 'folder' ? 'Folder' : 'ZIP';
        const formatLabel = exportTargetFormat.value ? exportTargetFormat.value.toUpperCase() : 'Keep Original';
        const parts = [methodLabel, formatLabel];
        if (exportTargetBitrate.value) parts.push(exportTargetBitrate.value);
        if (isNoiseEqualizerEnabled()) parts.push('-25% Vol');
        exportDockSummary.textContent = parts.join(' / ');
    }

    function syncExportDockForView() {
        const keepOriginalOpt = exportTargetFormat.querySelector('option[value=""]');

        if (activeView === 'view-web') {
            if (keepOriginalOpt) {
                keepOriginalOpt.disabled = true;
                keepOriginalOpt.hidden = true;
            }
            if (!exportTargetFormat.value) {
                exportTargetFormat.value = 'mp3';
            }

            if (activeWebEngine === 'audiomack') {
                exportOutputName.placeholder = 'Aurora_Audiomack_Converted';
                primaryActionBtn.innerHTML = '<span>Convert Audiomack</span>';
            } else {
                exportOutputName.placeholder = 'Aurora_Web_Downloads';
                primaryActionBtn.innerHTML = '<span>Download &amp; Convert</span>';
            }
        } else {
            if (keepOriginalOpt) {
                keepOriginalOpt.disabled = false;
                keepOriginalOpt.hidden = false;
            }
            exportOutputName.placeholder = activeView === 'view-batch'
                ? 'Aurora_Batch_Export'
                : 'Aurora_Individual_Export';
            primaryActionBtn.innerHTML = '<span>Process &amp; Convert</span>';
        }
        updateExportDockSummary();
    }

    function setActiveWebEngine(engine) {
        activeWebEngine = engine;
        if (webCardRegular) webCardRegular.classList.toggle('active-engine', engine === 'regular');
        if (webCardAudiomack) webCardAudiomack.classList.toggle('active-engine', engine === 'audiomack');
        if (activeView === 'view-web') syncExportDockForView();
    }

    if (webCardRegular) webCardRegular.addEventListener('click', () => setActiveWebEngine('regular'));
    if (urlInput) {
        urlInput.addEventListener('focus', () => setActiveWebEngine('regular'));
        urlInput.addEventListener('input', () => setActiveWebEngine('regular'));
    }
    if (webCardAudiomack) webCardAudiomack.addEventListener('click', () => setActiveWebEngine('audiomack'));
    if (audiomackUrlInput) {
        audiomackUrlInput.addEventListener('focus', () => setActiveWebEngine('audiomack'));
        audiomackUrlInput.addEventListener('input', () => setActiveWebEngine('audiomack'));
    }

    // --- Unified Tab Switching ---
    function switchView(targetId) {
        const targetEl = document.getElementById(targetId);
        if (!targetEl) return;

        tabBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-target') === targetId));
        mobileNavBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-target') === targetId));
        viewSections.forEach(v => v.classList.toggle('active', v.id === targetId));

        activeView = targetId;
        syncExportDockForView();
    }

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => switchView(btn.getAttribute('data-target')));
    });

    mobileNavBtns.forEach(btn => {
        btn.addEventListener('click', () => switchView(btn.getAttribute('data-target')));
    });

    // --- Display Mode Switcher (Desktop / Tablet / Mobile) ---
    const VALID_MODES = ['desktop', 'tablet', 'mobile'];
    const displayModeRadios = document.querySelectorAll('input[name="display-mode"]');

    function expandAllSections() {
        document.querySelectorAll('.surface-card.is-collapsed').forEach(card => {
            card.classList.remove('is-collapsed');
        });
        collapseBtns.forEach(btn => {
            const name = btn.getAttribute('data-section-name') || 'section';
            btn.setAttribute('aria-expanded', 'true');
            btn.setAttribute('aria-label', `Minimize ${name}`);
            btn.setAttribute('title', 'Minimize section');
        });
    }

    function applyDisplayMode(mode, { notify = false } = {}) {
        const nextMode = VALID_MODES.includes(mode) ? mode : 'desktop';
        document.documentElement.setAttribute('data-display-mode', nextMode);
        localStorage.setItem('aurora-display-mode', nextMode);

        displayModeRadios.forEach(radio => {
            radio.checked = radio.value === nextMode;
        });

        if (nextMode === 'desktop') {
            expandAllSections();
        }

        if (notify) {
            const label = nextMode.charAt(0).toUpperCase() + nextMode.slice(1);
            showToast(`Switched to ${label} display mode.`);
        }
    }

    displayModeRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.checked) {
                applyDisplayMode(radio.value, { notify: true });
                if (settingsPanel && !settingsPanel.classList.contains('hidden')) {
                    settingsPanel.classList.add('hidden');
                }
            }
        });
    });

    // --- Seamless Section Collapsing ---
    collapseBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const card = btn.closest('.surface-card');
            if (!card) return;
            const collapsed = card.classList.toggle('is-collapsed');
            const name = btn.getAttribute('data-section-name') || 'section';
            btn.setAttribute('aria-expanded', String(!collapsed));
            btn.setAttribute('aria-label', `${collapsed ? 'Expand' : 'Minimize'} ${name}`);
            btn.setAttribute('title', collapsed ? 'Expand section' : 'Minimize section');
        });
    });

    [exportOutputMethod, exportTargetFormat, exportTargetBitrate].forEach(el => {
        if (el) el.addEventListener('change', updateExportDockSummary);
    });
    document.querySelectorAll('input[name="export-noise-eq"]').forEach(el => {
        el.addEventListener('change', updateExportDockSummary);
    });

    applyDisplayMode(localStorage.getItem('aurora-display-mode') || 'desktop');

    // --- Unified Primary CTA Dispatcher ---
    primaryActionBtn.addEventListener('click', () => {
        if (activeView === 'view-web') {
            const hasRegular = urlInput && urlInput.value.trim().length > 0;
            const hasAudiomack = audiomackUrlInput && audiomackUrlInput.value.trim().length > 0;

            let engineToRun = activeWebEngine;
            if (engineToRun === 'regular' && !hasRegular && hasAudiomack) {
                engineToRun = 'audiomack';
                setActiveWebEngine('audiomack');
            } else if (engineToRun === 'audiomack' && !hasAudiomack && hasRegular) {
                engineToRun = 'regular';
                setActiveWebEngine('regular');
            }

            executeUrlDownload({
                inputElement: engineToRun === 'audiomack' ? audiomackUrlInput : urlInput,
                isAudiomack: engineToRun === 'audiomack'
            });
        } else {
            executeProcess();
        }
    });

    // --- Web & Audiomack Downloader Overlay ---
    const webOverlay = document.getElementById('web-download-overlay');
    const webDlHeaderIcon = document.getElementById('web-dl-header-icon');
    const webDlHeaderTitle = document.getElementById('web-dl-header-title');
    const webDlCounter = document.getElementById('web-dl-counter');
    const webDlProgressFill = document.getElementById('web-dl-progress-fill');
    const webDlStageText = document.getElementById('web-dl-stage-text');
    const webDlPercentText = document.getElementById('web-dl-percent-text');
    const webDlCurrentTitle = document.getElementById('web-dl-current-title');
    const webDlCurrentUrl = document.getElementById('web-dl-current-url');
    const webDlQueueList = document.getElementById('web-dl-queue-list');
    const webDlErrorBox = document.getElementById('web-dl-error-box');
    const webDlErrorList = document.getElementById('web-dl-error-list');
    const webDlFooter = document.getElementById('web-dl-footer');
    const webDlCloseBtn = document.getElementById('web-dl-close-btn');

    if (webDlCloseBtn) {
        webDlCloseBtn.addEventListener('click', () => {
            webOverlay.classList.add('hidden');
            primaryActionBtn.disabled = false;
            syncExportDockForView();
        });
    }

    async function executeUrlDownload({ inputElement, isAudiomack = false }) {
        const text = inputElement.value.trim();
        if (!text) {
            showToast('Please enter at least one URL or track title.', true);
            return;
        }

        const urls = text.split('\n').map(u => u.trim()).filter(u => u.length > 0);
        if (urls.length === 0) {
            showToast('No valid URLs found.', true);
            return;
        }

        const taskId = (isAudiomack ? 'amk_dl_' : 'web_dl_') + Date.now() + '_' + Math.floor(Math.random() * 1000);

        primaryActionBtn.disabled = true;
        primaryActionBtn.innerHTML = `${ICONS.spinner}<span>${isAudiomack ? 'Converting...' : 'Downloading...'}</span>`;

        if (webDlHeaderIcon) {
            webDlHeaderIcon.className = 'web-dl-icon text-primary';
            webDlHeaderIcon.innerHTML = isAudiomack ? ICONS.disc : ICONS.download;
        }
        if (webDlHeaderTitle) webDlHeaderTitle.innerText = isAudiomack ? 'Converting Audiomack Media' : 'Downloading Web Media';
        if (webDlCounter) webDlCounter.className = 'count-marker';
        if (webDlErrorBox) webDlErrorBox.classList.add('hidden');
        if (webDlErrorList) webDlErrorList.innerHTML = '';
        if (webDlFooter) webDlFooter.classList.add('hidden');

        webDlCounter.innerText = `File 1 of ${urls.length}`;
        webDlProgressFill.style.width = '0%';
        webDlPercentText.innerText = '0%';
        webDlStageText.innerText = isAudiomack ? 'Fetching Audiomack metadata...' : 'Connecting to server...';
        webDlCurrentTitle.innerText = urls[0];
        webDlCurrentUrl.innerText = urls[0];

        webDlQueueList.innerHTML = urls.map((u, i) => `
            <div id="dl-item-${i}" class="web-dl-queue-item ${i === 0 ? 'active' : ''}">
                <span class="web-dl-item-title">${i + 1}. ${u}</span>
                <span class="web-dl-item-status">
                    ${i === 0 ? `<span class="text-primary">${ICONS.spinner}</span> Processing...` : `<span class="text-muted">${ICONS.clock}</span> Queued`}
                </span>
            </div>
        `).join('');

        webOverlay.classList.remove('hidden');

        const encounteredErrors = [];

        const pollInterval = setInterval(async () => {
            try {
                const res = await fetch(`/api/download-progress/${taskId}`);
                if (!res.ok) return;
                const data = await res.json();
                if (data.status === 'not_found') return;

                const curIdx = data.current_index || 1;
                const total = data.total || urls.length;

                webDlCounter.innerText = `File ${curIdx} of ${total}`;

                const itemPct = data.percent || 0;
                const overallPct = Math.min(99, Math.round((((curIdx - 1) + (itemPct / 100)) / total) * 100));

                webDlProgressFill.style.width = `${overallPct}%`;
                webDlPercentText.innerText = `${overallPct}%`;

                let stageText = 'Processing file...';
                if (data.stage === 'downloading') stageText = `Downloading file ${curIdx} of ${total}...`;
                else if (data.stage === 'converting') stageText = `Converting and auto-tagging (${curIdx}/${total})...`;
                else if (data.stage === 'packaging') stageText = 'Packaging files into ZIP archive...';
                else if (data.stage === 'completed') stageText = 'Conversion completed.';
                webDlStageText.innerText = stageText;

                if (data.current_title) webDlCurrentTitle.innerText = data.current_title;
                if (data.current_url) webDlCurrentUrl.innerText = data.current_url;

                if (data.file_states && Array.isArray(data.file_states)) {
                    data.file_states.forEach((f, idx) => {
                        const el = document.getElementById(`dl-item-${idx}`);
                        if (!el) return;

                        const titleEl = el.querySelector('.web-dl-item-title');
                        const statusEl = el.querySelector('.web-dl-item-status');

                        if (f.title && titleEl) titleEl.innerText = `${idx + 1}. ${f.title}`;

                        if (f.status === 'failed' || f.error) {
                            el.className = 'web-dl-queue-item failed';
                            statusEl.innerHTML = `<span class="text-danger">${ICONS.close}</span> Failed`;
                            const errDesc = f.error || 'Failed to download or convert';
                            if (!encounteredErrors.some(e => e.idx === idx)) {
                                encounteredErrors.push({ idx, title: f.title || f.url, error: errDesc });
                            }
                        } else if (f.status === 'completed') {
                            el.className = 'web-dl-queue-item completed';
                            statusEl.innerHTML = `<span class="text-success">${ICONS.check}</span> Done`;
                        } else if (idx + 1 === curIdx) {
                            el.className = 'web-dl-queue-item active';
                            const actionLabel = data.stage === 'converting' ? 'Converting...' : 'Processing...';
                            statusEl.innerHTML = `<span class="text-primary">${ICONS.spinner}</span> ${actionLabel}`;
                        } else if (idx + 1 < curIdx) {
                            el.className = 'web-dl-queue-item completed';
                            statusEl.innerHTML = `<span class="text-success">${ICONS.check}</span> Done`;
                        } else {
                            el.className = 'web-dl-queue-item';
                            statusEl.innerHTML = `<span class="text-muted">${ICONS.clock}</span> Queued`;
                        }
                    });
                }

                if (encounteredErrors.length > 0 && webDlErrorBox && webDlErrorList) {
                    webDlErrorBox.classList.remove('hidden');
                    webDlErrorList.innerHTML = encounteredErrors.map(e => `
                        <div class="web-dl-error-item">
                            <strong>${e.idx + 1}. ${e.title}:</strong> ${e.error}
                        </div>
                    `).join('');
                }
            } catch (err) {
                console.warn('Progress poll error:', err);
            }
        }, 300);

        let responseError = null;

        try {
            const payload = {
                urls: urls,
                target_format: exportTargetFormat.value || 'mp3',
                output_name: exportOutputName.value,
                output_method: exportOutputMethod.value,
                bitrate: exportTargetBitrate.value,
                noise_equalizer: isNoiseEqualizerEnabled(),
                is_audiomack: isAudiomack,
                task_id: taskId
            };

            const response = await fetch('/api/download-urls', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const contentType = response.headers.get('content-type');

            if (contentType && contentType.includes('application/zip')) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                const defaultName = isAudiomack ? 'Aurora_Audiomack_Converted.zip' : 'Aurora_Web_Downloads.zip';
                a.download = payload.output_name ? `${payload.output_name}.zip` : defaultName;
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
            } else {
                const data = await response.json();
                if (data.status === 'error' || response.status >= 400) {
                    responseError = data.message || 'Error processing files';
                }
            }
        } catch (error) {
            console.error(error);
            responseError = `Failed to connect: ${error.message || 'Unknown network error'}`;
        } finally {
            clearInterval(pollInterval);

            if (responseError) {
                encounteredErrors.push({ idx: -1, title: 'Server / Network', error: responseError });
            }

            if (encounteredErrors.length > 0) {
                if (webDlHeaderIcon) {
                    webDlHeaderIcon.className = 'web-dl-icon text-danger';
                    webDlHeaderIcon.innerHTML = ICONS.warn;
                }
                if (webDlHeaderTitle) webDlHeaderTitle.innerText = 'Completed with Errors';
                if (webDlStageText) webDlStageText.innerText = 'Some files failed to process.';

                if (webDlErrorBox && webDlErrorList) {
                    webDlErrorBox.classList.remove('hidden');
                    webDlErrorList.innerHTML = encounteredErrors.map(e => `
                        <div class="web-dl-error-item">
                            <strong>${e.idx >= 0 ? (e.idx + 1) + '. ' : ''}${e.title}:</strong> ${e.error}
                        </div>
                    `).join('');
                }

                if (webDlFooter) webDlFooter.classList.remove('hidden');
                primaryActionBtn.disabled = false;
                syncExportDockForView();
                showToast('Completed with errors. Check details on screen.', true);
            } else {
                webDlProgressFill.style.width = '100%';
                webDlPercentText.innerText = '100%';
                webDlStageText.innerText = 'Success. Your files are ready.';

                setTimeout(() => {
                    webOverlay.classList.add('hidden');
                    primaryActionBtn.disabled = false;
                    syncExportDockForView();
                    showToast('Processing completed.');
                }, 600);
            }
        }
    }

    // --- Robust Global Drag & Drop ---
    let dragCounter = 0;

    window.addEventListener('dragenter', (e) => {
        e.preventDefault();
        if (e.dataTransfer && e.dataTransfer.types && (e.dataTransfer.types.includes('Files') || Array.from(e.dataTransfer.types).includes('Files'))) {
            dragCounter++;
            if (dragCounter === 1 && dropOverlay) dropOverlay.classList.remove('hidden');
        }
    });

    window.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    });

    window.addEventListener('dragleave', (e) => {
        e.preventDefault();
        if (e.dataTransfer && e.dataTransfer.types && (e.dataTransfer.types.includes('Files') || Array.from(e.dataTransfer.types).includes('Files'))) {
            dragCounter--;
            if (dragCounter <= 0) {
                dragCounter = 0;
                if (dropOverlay) dropOverlay.classList.add('hidden');
            }
        }
    });

    window.addEventListener('drop', async (e) => {
        e.preventDefault();
        dragCounter = 0;
        if (dropOverlay) dropOverlay.classList.add('hidden');
        const files = e.dataTransfer.files;
        if (files && files.length > 0) await handleFilesUpload(files);
    });

    const setupDropzone = (el) => {
        if (!el) return;
        el.addEventListener('click', triggerFileSelection);
        el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerFileSelection();
            }
        });
        el.addEventListener('dragover', (e) => {
            e.preventDefault();
            el.classList.add('dragover');
        });
        el.addEventListener('dragleave', (e) => {
            e.preventDefault();
            el.classList.remove('dragover');
        });
        el.addEventListener('drop', async (e) => {
            e.preventDefault();
            el.classList.remove('dragover');
            e.stopPropagation();
            dragCounter = 0;
            if (dropOverlay) dropOverlay.classList.add('hidden');
            const files = e.dataTransfer.files;
            if (files && files.length > 0) await handleFilesUpload(files);
        });
    };

    setupDropzone(batchEmptyState);
    setupDropzone(individualEmptyState);
    setupDropzone(batchAppendDropzone);
    setupDropzone(individualAppendDropzone);

    // --- File Selection & Native Import ---
    const globalAudioFileInput = document.getElementById('global-audio-file-input');

    function triggerFileSelection() {
        if (globalAudioFileInput) globalAudioFileInput.click();
    }

    if (globalAudioFileInput) {
        globalAudioFileInput.addEventListener('change', async (e) => {
            const files = e.target.files;
            if (files && files.length > 0) {
                await handleFilesUpload(files);
                globalAudioFileInput.value = '';
            }
        });
    }

    if (importBtnBatch) importBtnBatch.addEventListener('click', triggerFileSelection);
    if (importBtnIndividual) importBtnIndividual.addEventListener('click', triggerFileSelection);

    function ingestSongs(songs) {
        songs.forEach(s => {
            s.custom_filename = (s.title && s.title.trim()) ? s.title.trim() : s.filename.replace(/\.[^/.]+$/, '');
            s.album = s.album || bulkAlbum.value || '';
            s.artist = s.artist || bulkArtist.value || '';
            s.year = s.year || bulkYear.value || '';
            s.genre = s.genre || (bulkGenre ? bulkGenre.value : '') || '';
            s.comment = s.comment || (bulkComment ? bulkComment.value : '') || '';
            s.album_artist = s.album_artist || (bulkAlbumArtist ? bulkAlbumArtist.value : '') || '';
            s.composer = s.composer || (bulkComposer ? bulkComposer.value : '') || '';
            s.discnumber = s.discnumber || (bulkDiscnumber ? bulkDiscnumber.value : '') || '';
        });

        selectedSongs = [...selectedSongs, ...songs];

        if (songs[0].path && (songs[0].path.includes('/') || songs[0].path.includes('\\'))) {
            const separator = songs[0].path.includes('\\') ? '\\' : '/';
            const parts = songs[0].path.split(separator);
            parts.pop();
            if (bulkDirectory) bulkDirectory.value = parts.join(separator) + separator;
        }

        renderSongs();
        updateTrackCounts();
        autofillBulkData(selectedSongs);
    }

    async function handleDirectImport(e) {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        loader.classList.remove('hidden');
        try {
            const response = await fetch('/api/select-files');
            if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
            const data = await response.json();
            if (data.error) {
                triggerFileSelection();
                return;
            }
            if (data.songs && data.songs.length > 0) {
                ingestSongs(data.songs);
                showToast(`Imported ${data.songs.length} audio tracks.`);
            }
        } catch (error) {
            console.warn('Native direct import failed, falling back to browser file picker:', error);
            triggerFileSelection();
        } finally {
            loader.classList.add('hidden');
        }
    }

    if (nativeImportBtnBatch) nativeImportBtnBatch.addEventListener('click', handleDirectImport);
    if (nativeImportBtnIndividual) nativeImportBtnIndividual.addEventListener('click', handleDirectImport);

    async function handleFilesUpload(files) {
        try {
            loader.classList.remove('hidden');
            const formData = new FormData();
            for (let i = 0; i < files.length; i++) {
                formData.append('files', files[i]);
            }
            const response = await fetch('/api/upload-files', { method: 'POST', body: formData });
            const data = await response.json();

            if (data.error) {
                showToast(`Error: ${data.error}`, true);
                return;
            }
            if (data.songs && data.songs.length > 0) {
                ingestSongs(data.songs);
                showToast(`Added ${data.songs.length} file${data.songs.length === 1 ? '' : 's'}.`);
            }
        } catch (error) {
            console.error(error);
            showToast(`Failed to upload: ${error.message || 'Unknown error'}`, true);
        } finally {
            loader.classList.add('hidden');
        }
    }

    // --- Clear Files ---
    const clearDefaultHTML = `${ICONS.trash}<span>Clear</span>`;
    let clearConfirmTimeout = null;
    function handleClearBtnClick(btn) {
        if (btn.dataset.confirming === 'true') {
            selectedSongs = [];
            renderSongs();
            updateTrackCounts();
            btn.dataset.confirming = 'false';
            btn.innerHTML = clearDefaultHTML;
            clearTimeout(clearConfirmTimeout);
            showToast('Workspace cleared.');
        } else {
            btn.dataset.confirming = 'true';
            btn.innerHTML = `${ICONS.warn}<span>Confirm?</span>`;
            clearConfirmTimeout = setTimeout(() => {
                btn.dataset.confirming = 'false';
                btn.innerHTML = clearDefaultHTML;
            }, 3000);
        }
    }
    if (clearBtnBatch) clearBtnBatch.addEventListener('click', () => handleClearBtnClick(clearBtnBatch));
    if (clearBtnIndividual) clearBtnIndividual.addEventListener('click', () => handleClearBtnClick(clearBtnIndividual));

    // --- Cover Art Upload ---
    coverUploadArea.addEventListener('click', () => coverInput.click());

    coverUploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
        coverUploadArea.style.borderColor = 'var(--accent)';
    });

    coverUploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        coverUploadArea.style.borderColor = '';
    });

    coverUploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        coverUploadArea.style.borderColor = '';
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleCoverUpload(e.dataTransfer.files[0]);
        }
    });

    coverInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) handleCoverUpload(e.target.files[0]);
    });

    async function handleCoverUpload(file) {
        if (!file.type.startsWith('image/')) {
            showToast('Please select an image file.', true);
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            coverPreview.style.backgroundImage = `url(${e.target.result})`;
            coverPreview.classList.add('has-image');
        };
        reader.readAsDataURL(file);

        const formData = new FormData();
        formData.append('file', file);
        try {
            const response = await fetch('/api/upload-cover', { method: 'POST', body: formData });
            const data = await response.json();
            if (data.error) showToast('Failed to upload cover.', true);
            else {
                uploadedCoverPath = data.cover_path;
                showToast('Cover art ready.');
            }
        } catch (error) {
            console.error(error);
            showToast('Error uploading cover.', true);
        }
    }

    // --- Auto Output Name ---
    function updateOutputName() {
        if (!exportOutputName.value || exportOutputName.getAttribute('data-auto') === 'true') {
            const parts = [];
            if (bulkAlbum.value) parts.push(bulkAlbum.value);
            if (bulkArtist.value) parts.push(bulkArtist.value);
            if (parts.length > 0) {
                exportOutputName.value = parts.join(' - ');
                exportOutputName.setAttribute('data-auto', 'true');
            }
        }
    }

    exportOutputName.addEventListener('input', () => {
        exportOutputName.setAttribute('data-auto', 'false');
    });

    bulkAlbum.addEventListener('input', () => {
        updateOutputName();
        selectedSongs.forEach(s => s.album = bulkAlbum.value);
    });
    bulkArtist.addEventListener('input', () => {
        updateOutputName();
        selectedSongs.forEach(s => s.artist = bulkArtist.value);
    });
    bulkYear.addEventListener('input', () => selectedSongs.forEach(s => s.year = bulkYear.value));
    if (bulkGenre) bulkGenre.addEventListener('input', () => selectedSongs.forEach(s => s.genre = bulkGenre.value));
    if (bulkComment) bulkComment.addEventListener('input', () => selectedSongs.forEach(s => s.comment = bulkComment.value));
    if (bulkAlbumArtist) bulkAlbumArtist.addEventListener('input', () => selectedSongs.forEach(s => s.album_artist = bulkAlbumArtist.value));
    if (bulkComposer) bulkComposer.addEventListener('input', () => selectedSongs.forEach(s => s.composer = bulkComposer.value));
    if (bulkDiscnumber) bulkDiscnumber.addEventListener('input', () => selectedSongs.forEach(s => s.discnumber = bulkDiscnumber.value));

    // --- Pointer-based Drag-to-Sort ---
    let pointerDragState = null;
    const _sortableInited = new WeakSet();

    function initSortable(listContainer) {
        if (!listContainer || _sortableInited.has(listContainer)) return;
        _sortableInited.add(listContainer);

        listContainer.addEventListener('mousedown', (e) => {
            const handle = e.target.closest('.drag-handle');
            if (!handle) return;
            e.preventDefault();

            const item = handle.closest('.song-item');
            if (!item) return;
            const fromIdx = parseInt(item.getAttribute('data-index'));
            if (isNaN(fromIdx)) return;

            const itemRect = item.getBoundingClientRect();
            const ghost = item.cloneNode(true);
            ghost.style.cssText = `
                position: fixed;
                left: ${itemRect.left}px;
                top: ${itemRect.top}px;
                width: ${itemRect.width}px;
                opacity: 0.92;
                pointer-events: none;
                z-index: 99999;
                border: 1px solid var(--accent);
                background: var(--bg-control-hover);
                border-radius: 8px;
                box-shadow: 0 12px 24px rgba(0, 0, 0, 0.55);
            `;
            document.body.appendChild(ghost);

            const placeholder = document.createElement('div');
            placeholder.style.cssText = `
                height: ${itemRect.height}px;
                background: var(--accent-subtle);
                border: 1px dashed var(--accent);
                border-radius: 8px;
                flex-shrink: 0;
            `;
            item.parentNode.insertBefore(placeholder, item);
            item.setAttribute('data-dragging', 'true');
            item.style.visibility = 'hidden';
            item.style.pointerEvents = 'none';

            pointerDragState = {
                fromIdx,
                ghost,
                placeholder,
                offsetY: e.clientY - itemRect.top,
                item,
                listContainer,
                currentToIdx: fromIdx
            };
        });
    }

    document.addEventListener('mousemove', (e) => {
        if (!pointerDragState) return;
        const { ghost, placeholder, offsetY, listContainer, fromIdx } = pointerDragState;
        ghost.style.top = `${e.clientY - offsetY}px`;

        const items = Array.from(listContainer.querySelectorAll('.song-item:not([data-dragging="true"])'));
        let toIdx = fromIdx;
        let insertBefore = null;

        for (let i = 0; i < items.length; i++) {
            const r = items[i].getBoundingClientRect();
            if (e.clientY < r.top + r.height / 2) {
                insertBefore = items[i];
                toIdx = parseInt(items[i].getAttribute('data-index'));
                break;
            }
            toIdx = parseInt(items[i].getAttribute('data-index'));
        }

        if (insertBefore) listContainer.insertBefore(placeholder, insertBefore);
        else listContainer.appendChild(placeholder);

        pointerDragState.currentToIdx = toIdx;
    });

    document.addEventListener('mouseup', () => {
        if (!pointerDragState) return;
        const { fromIdx, currentToIdx, ghost, item, placeholder } = pointerDragState;

        ghost.remove();
        item.style.visibility = '';
        item.style.pointerEvents = '';
        item.removeAttribute('data-dragging');
        if (placeholder.parentNode) placeholder.remove();
        pointerDragState = null;

        if (fromIdx !== currentToIdx) {
            const moved = selectedSongs.splice(fromIdx, 1)[0];
            selectedSongs.splice(currentToIdx, 0, moved);
            selectedSongs.forEach((song, idx) => { song.track = (idx + 1).toString(); });
            renderSongs();
            updateTrackCounts();
        }
    });

    // --- Normalized Single-Row Track Renderer ---
    function escapeAttr(str) {
        return (str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    }

    function createTrackRowHTML(song, index, mode) {
        const isFirst = index === 0;
        const isLast = index === selectedSongs.length - 1;
        const formatLabel = song.format ? song.format.toUpperCase() : 'AUDIO';
        const paddedIndex = String(index + 1).padStart(2, '0');
        const coverStyle = (mode === 'individual' && song.cover_path)
            ? `style="background-image:url('/api/cover/${encodeURIComponent(song.cover_path)}');"`
            : '';
        const iconInner = (mode === 'individual' && song.cover_path) ? '' : ICONS.note;

        const drawerBody = mode === 'batch'
            ? `
                <div class="drawer-grid-batch">
                    <div class="drawer-field-group">
                        <label>Track Title Tag</label>
                        <input type="text" class="surface-input song-title-input" data-index="${index}" value="${escapeAttr(song.title)}" placeholder="Title Tag">
                    </div>
                    <div class="drawer-field-group">
                        <label>Track #</label>
                        <input type="number" class="surface-input batch-track-input" data-index="${index}" value="${escapeAttr(song.track)}" placeholder="#" min="1">
                    </div>
                </div>
                <div class="drawer-orig-file">Original: <code>${escapeAttr(song.filename)}</code></div>
            `
            : `
                <div class="drawer-ind-layout">
                    <div class="ind-cover-btn" data-index="${index}" title="Click to set track cover art" ${coverStyle}>
                        ${song.cover_path ? '' : ICONS.image}
                    </div>
                    <input type="file" class="ind-cover-input hidden" data-index="${index}" accept="image/jpeg,image/png">
                    <div class="drawer-ind-fields">
                        <div class="drawer-field-group">
                            <label>Title Tag</label>
                            <input type="text" class="surface-input song-title-input" data-index="${index}" value="${escapeAttr(song.title)}" placeholder="Title">
                        </div>
                        <div class="drawer-field-group">
                            <label>Artist</label>
                            <input type="text" class="surface-input song-artist-input" data-index="${index}" value="${escapeAttr(song.artist)}" placeholder="Artist">
                        </div>
                        <div class="drawer-field-group">
                            <label>Track #</label>
                            <input type="number" class="surface-input song-track-input" data-index="${index}" value="${escapeAttr(song.track)}" placeholder="#" min="1">
                        </div>
                        <div class="drawer-field-group" style="grid-column: span 2;">
                            <label>Album</label>
                            <input type="text" class="surface-input song-album-input" data-index="${index}" value="${escapeAttr(song.album)}" placeholder="Album">
                        </div>
                        <div class="drawer-field-group">
                            <label>Year</label>
                            <input type="text" class="surface-input song-year-input" data-index="${index}" value="${escapeAttr(song.year)}" placeholder="2026">
                        </div>
                    </div>
                </div>
                <div class="drawer-orig-file">Original: <code>${escapeAttr(song.filename)}</code></div>
            `;

        return `
            <div class="song-row-main">
                <div class="drag-handle" title="Drag to reorder">${ICONS.grip}</div>
                <div class="reorder-btns">
                    <button class="btn-reorder-up" data-index="${index}" title="Move Up" type="button" ${isFirst ? 'disabled' : ''}>${ICONS.chevronUp}</button>
                    <button class="btn-reorder-down" data-index="${index}" title="Move Down" type="button" ${isLast ? 'disabled' : ''}>${ICONS.chevronDown}</button>
                </div>
                <div class="track-index-cell" title="Track Position">${paddedIndex}</div>
                <div class="song-icon" ${coverStyle}>${iconInner}</div>
                <input type="text" class="surface-input song-filename-input" data-index="${index}" value="${escapeAttr(song.custom_filename)}" placeholder="Rename File...">
                <span class="song-format-pill">${escapeAttr(formatLabel)}</span>
                <button class="btn-more-meta" data-index="${index}" title="Edit Track Metadata" type="button">${ICONS.sliders}</button>
                <button class="btn-remove" data-index="${index}" title="Remove Track" type="button">${ICONS.close}</button>
            </div>
            <div class="more-metadata-drawer" data-index="${index}">
                ${drawerBody}
            </div>
        `;
    }

    function renderSongs() {
        if (songsListBatch) songsListBatch.innerHTML = '';
        if (songsListIndividual) songsListIndividual.innerHTML = '';

        selectedSongs.forEach((song, index) => {
            if (songsListBatch) {
                const batchEl = document.createElement('div');
                batchEl.className = 'song-item';
                batchEl.setAttribute('data-index', index);
                batchEl.innerHTML = createTrackRowHTML(song, index, 'batch');
                songsListBatch.appendChild(batchEl);
            }

            if (songsListIndividual) {
                const indEl = document.createElement('div');
                indEl.className = 'song-item';
                indEl.setAttribute('data-index', index);
                indEl.innerHTML = createTrackRowHTML(song, index, 'individual');
                songsListIndividual.appendChild(indEl);
            }
        });

        initSortable(songsListBatch);
        initSortable(songsListIndividual);

        document.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.currentTarget.getAttribute('data-index'));
                selectedSongs.splice(idx, 1);
                renderSongs();
                updateTrackCounts();
            });
        });

        document.querySelectorAll('.btn-reorder-up').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(e.currentTarget.getAttribute('data-index'));
                if (!isNaN(idx) && idx > 0) {
                    const moved = selectedSongs.splice(idx, 1)[0];
                    selectedSongs.splice(idx - 1, 0, moved);
                    selectedSongs.forEach((song, sIdx) => { song.track = (sIdx + 1).toString(); });
                    renderSongs();
                    updateTrackCounts();
                }
            });
        });

        document.querySelectorAll('.btn-reorder-down').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(e.currentTarget.getAttribute('data-index'));
                if (!isNaN(idx) && idx < selectedSongs.length - 1) {
                    const moved = selectedSongs.splice(idx, 1)[0];
                    selectedSongs.splice(idx + 1, 0, moved);
                    selectedSongs.forEach((song, sIdx) => { song.track = (sIdx + 1).toString(); });
                    renderSongs();
                    updateTrackCounts();
                }
            });
        });

        document.querySelectorAll('.btn-more-meta').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                btn.classList.toggle('active');
                const card = btn.closest('.song-item');
                const drawer = card.querySelector('.more-metadata-drawer');
                if (drawer) drawer.classList.toggle('expanded');
            });
        });

        document.querySelectorAll('.ind-cover-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = btn.getAttribute('data-index');
                const fileInput = document.querySelector(`.ind-cover-input[data-index="${idx}"]`);
                if (fileInput) fileInput.click();
            });
        });

        document.querySelectorAll('.ind-cover-input').forEach(input => {
            input.addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const idx = parseInt(e.target.getAttribute('data-index'));
                const btn = document.querySelector(`.ind-cover-btn[data-index="${idx}"]`);
                const reader = new FileReader();
                reader.onload = ev => {
                    if (btn) {
                        btn.style.backgroundImage = `url(${ev.target.result})`;
                        btn.innerHTML = '';
                    }
                };
                reader.readAsDataURL(file);

                const formData = new FormData();
                formData.append('file', file);
                try {
                    const res = await fetch('/api/upload-cover', { method: 'POST', body: formData });
                    const data = await res.json();
                    if (data.cover_path) {
                        selectedSongs[idx].cover_path = data.cover_path;
                        showToast(`Cover set for track ${idx + 1}.`);
                    }
                } catch (err) {
                    showToast('Cover upload failed.', true);
                }
            });
        });

        document.querySelectorAll('.song-title-input').forEach(input => {
            input.addEventListener('change', (e) => {
                selectedSongs[e.target.getAttribute('data-index')].title = e.target.value;
            });
        });

        document.querySelectorAll('.song-track-input, .batch-track-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const idx = parseInt(e.target.getAttribute('data-index'));
                const newTrackNum = parseInt(e.target.value);
                if (!isNaN(idx) && !isNaN(newTrackNum) && newTrackNum > 0) {
                    const targetIdx = Math.min(newTrackNum - 1, selectedSongs.length - 1);
                    if (idx !== targetIdx) {
                        const moved = selectedSongs.splice(idx, 1)[0];
                        selectedSongs.splice(targetIdx, 0, moved);
                    }
                }
                selectedSongs.forEach((song, sIdx) => { song.track = (sIdx + 1).toString(); });
                renderSongs();
                updateTrackCounts();
            });
        });

        document.querySelectorAll('.song-artist-input').forEach(input => {
            input.addEventListener('change', (e) => {
                selectedSongs[e.target.getAttribute('data-index')].artist = e.target.value;
            });
        });

        document.querySelectorAll('.song-album-input').forEach(input => {
            input.addEventListener('change', (e) => {
                selectedSongs[e.target.getAttribute('data-index')].album = e.target.value;
            });
        });

        document.querySelectorAll('.song-year-input').forEach(input => {
            input.addEventListener('change', (e) => {
                selectedSongs[e.target.getAttribute('data-index')].year = e.target.value;
            });
        });

        document.querySelectorAll('.song-filename-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const idx = parseInt(e.target.getAttribute('data-index'));
                const val = e.target.value.trim();
                selectedSongs[idx].custom_filename = val;
                if (val) {
                    selectedSongs[idx].title = val.replace(/\.(mp3|flac|wav|m4a|ogg|aac|wma)$/i, '');
                }
            });
        });
    }

    function updateTrackCounts() {
        const count = selectedSongs.length;
        const countLabel = String(count).padStart(2, '0');
        if (trackCountBatch) trackCountBatch.textContent = countLabel;
        if (trackCountIndividual) trackCountIndividual.textContent = countLabel;

        const sortSelectB = document.getElementById('sort-select-batch');
        const sortSelectI = document.getElementById('sort-select-individual');
        const populated = count > 0;

        if (batchEmptyState) batchEmptyState.classList.toggle('hidden', populated);
        if (batchWorkspaceContent) batchWorkspaceContent.classList.toggle('hidden', !populated);
        if (individualEmptyState) individualEmptyState.classList.toggle('hidden', populated);
        if (individualWorkspaceContent) individualWorkspaceContent.classList.toggle('hidden', !populated);

        [autoNumberBtnBatch, clearBtnBatch, sortSelectB, autoNumberBtn, clearBtnIndividual, sortSelectI].forEach(el => {
            if (el) el.classList.toggle('hidden', !populated);
        });

        if (nativeImportBtnBatch) nativeImportBtnBatch.classList.toggle('hidden', !(isDesktopEnv && populated));
        if (nativeImportBtnIndividual) nativeImportBtnIndividual.classList.toggle('hidden', !(isDesktopEnv && populated));
    }

    // Quick Sort handler for both Batch and Individual
    function handleSortChange(e) {
        const val = e.target.value;
        if (!val || selectedSongs.length < 2) return;

        if (val === 'name-asc') {
            selectedSongs.sort((a, b) => (a.custom_filename || a.title || a.filename).toLowerCase().localeCompare((b.custom_filename || b.title || b.filename).toLowerCase()));
        } else if (val === 'name-desc') {
            selectedSongs.sort((a, b) => (b.custom_filename || b.title || b.filename).toLowerCase().localeCompare((a.custom_filename || a.title || a.filename).toLowerCase()));
        } else if (val === 'track-asc') {
            selectedSongs.sort((a, b) => (parseInt(a.track) || 999999) - (parseInt(b.track) || 999999));
        } else if (val === 'reverse') {
            selectedSongs.reverse();
        }

        selectedSongs.forEach((song, sIdx) => { song.track = (sIdx + 1).toString(); });
        renderSongs();
        updateTrackCounts();
        showToast('Track order updated.');
        e.target.value = '';
    }

    const sortSelectBatch = document.getElementById('sort-select-batch');
    const sortSelectIndividual = document.getElementById('sort-select-individual');
    if (sortSelectBatch) sortSelectBatch.addEventListener('change', handleSortChange);
    if (sortSelectIndividual) sortSelectIndividual.addEventListener('change', handleSortChange);

    function doAutoNumber() {
        if (selectedSongs.length === 0) return;
        selectedSongs.forEach((song, idx) => { song.track = (idx + 1).toString(); });
        renderSongs();
        showToast('Auto-numbered tracks.');
    }
    if (autoNumberBtn) autoNumberBtn.addEventListener('click', doAutoNumber);
    if (autoNumberBtnBatch) autoNumberBtnBatch.addEventListener('click', doAutoNumber);

    function autofillBulkData(songs) {
        if (songs.length === 0) return;
        const getMostCommon = (key) => {
            const counts = {};
            songs.forEach(s => { if (s[key]) counts[s[key]] = (counts[s[key]] || 0) + 1; });
            const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
            return sorted.length > 0 ? sorted[0][0] : '';
        };

        bulkAlbum.value = getMostCommon('album');
        bulkArtist.value = getMostCommon('artist');
        bulkYear.value = getMostCommon('year');
        if (bulkGenre) bulkGenre.value = getMostCommon('genre');
        if (bulkComment) bulkComment.value = getMostCommon('comment');
        if (bulkAlbumArtist) bulkAlbumArtist.value = getMostCommon('album_artist');
        if (bulkComposer) bulkComposer.value = getMostCommon('composer');
        if (bulkDiscnumber) bulkDiscnumber.value = getMostCommon('discnumber');
        updateOutputName();
    }

    async function executeProcess() {
        if (selectedSongs.length === 0) {
            showToast('No files to process.', true);
            return;
        }

        primaryActionBtn.disabled = true;
        primaryActionBtn.innerHTML = `${ICONS.spinner}<span>Processing...</span>`;
        loader.classList.remove('hidden');

        const isBatchActive = activeView === 'view-batch';
        const outName = exportOutputName.value;
        const outMethod = exportOutputMethod.value;
        const targetFormatVal = exportTargetFormat.value;
        const bitrateVal = exportTargetBitrate.value;
        const noiseEqualizerVal = isNoiseEqualizerEnabled();

        const payload = {
            songs: selectedSongs.map(s => ({
                path: s.path,
                title: s.title || s.filename.replace(/\.[^/.]+$/, ''),
                track: s.track || '',
                custom_filename: s.custom_filename || '',
                album: s.album || '',
                artist: s.artist || '',
                year: s.year || '',
                cover_path: s.cover_path || '',
                genre: s.genre || '',
                comment: s.comment || '',
                album_artist: s.album_artist || '',
                composer: s.composer || '',
                discnumber: s.discnumber || ''
            })),
            bulk_album: isBatchActive ? bulkAlbum.value : '',
            bulk_artist: isBatchActive ? bulkArtist.value : '',
            bulk_year: isBatchActive ? bulkYear.value : '',
            target_format: targetFormatVal,
            cover_path: isBatchActive ? uploadedCoverPath : null,
            output_name: outName,
            output_method: outMethod,
            bitrate: bitrateVal,
            noise_equalizer: noiseEqualizerVal,
            bulk_genre: isBatchActive && bulkGenre ? bulkGenre.value : '',
            bulk_comment: isBatchActive && bulkComment ? bulkComment.value : '',
            bulk_album_artist: isBatchActive && bulkAlbumArtist ? bulkAlbumArtist.value : '',
            bulk_composer: isBatchActive && bulkComposer ? bulkComposer.value : '',
            bulk_discnumber: isBatchActive && bulkDiscnumber ? bulkDiscnumber.value : ''
        };

        try {
            const response = await fetch('/api/process', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const contentType = response.headers.get('content-type');

            if (contentType && contentType.includes('application/zip')) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = outName ? `${outName}.zip` : 'Aurora_Studio_Processed.zip';
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
                showToast('Files downloaded.');
            } else {
                const data = await response.json();
                showToast(data.message || 'Process completed.', data.status === 'error');
            }
        } catch (error) {
            console.error(error);
            showToast('Failed to process files.', true);
        } finally {
            primaryActionBtn.disabled = false;
            syncExportDockForView();
            loader.classList.add('hidden');
        }
    }

    // --- Resizer Handle Dragging ---
    const resizer = document.getElementById('batch-resizer');
    const songsPanel = document.querySelector('.workspace-grid > .songs-panel');
    const bulkPanel = document.querySelector('.workspace-grid > .bulk-panel');
    const workspaceGrid = document.querySelector('.workspace-grid');

    if (resizer && songsPanel && bulkPanel && workspaceGrid) {
        let isDragging = false;

        resizer.addEventListener('mousedown', (e) => {
            isDragging = true;
            resizer.classList.add('dragging');
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const gridRect = workspaceGrid.getBoundingClientRect();
            let newWidth = e.clientX - gridRect.left;
            const minLeft = 420;
            const maxLeft = gridRect.width - 270;
            if (newWidth < minLeft) newWidth = minLeft;
            if (newWidth > maxLeft) newWidth = maxLeft;
            songsPanel.style.flex = `0 0 ${newWidth}px`;
        });

        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                resizer.classList.remove('dragging');
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
            }
        });
    }

    // --- Environment Setup ---
    async function checkEnvironment() {
        try {
            const response = await fetch('/api/status');
            const data = await response.json();
            const environment = data.environment || 'desktop';
            isDesktopEnv = environment !== 'web';

            if (!isDesktopEnv) {
                const folderOpt = exportOutputMethod.querySelector('option[value="folder"]');
                if (folderOpt) {
                    folderOpt.disabled = true;
                    folderOpt.hidden = true;
                }
                exportOutputMethod.value = 'zip';
                updateExportDockSummary();
            }
            updateTrackCounts();
        } catch (e) {
            console.error('Failed to check environment:', e);
        }
    }

    syncExportDockForView();
    checkEnvironment();

    // --- Toast Notifications ---
    let toastTimeout;
    function showToast(message, isError = false) {
        toastMsg.textContent = message;
        toast.className = 'toast show';
        if (toastIcon) {
            toastIcon.innerHTML = isError ? ICONS.warn : ICONS.check;
        }
        if (isError) toast.classList.add('error');
        else toast.classList.remove('error');

        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
});
