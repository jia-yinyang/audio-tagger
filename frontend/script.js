document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const processBtnBatch = document.getElementById('process-btn-batch');
    const processBtnIndividual = document.getElementById('process-btn-individual');
    const loader = document.getElementById('loader');
    const songsListBatch = document.getElementById('songs-list-batch');
    const songsListIndividual = document.getElementById('songs-list-individual');
    const trackCountBatch = document.getElementById('track-count-batch');
    const trackCountIndividual = document.getElementById('track-count-individual');
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-msg');

    // --- Appearance Settings Handling ---
    const settingsBtn = document.getElementById('settings-btn');
    const settingsPanel = document.getElementById('settings-panel');
    const themePresets = document.querySelectorAll('.theme-preset');
    const primaryColorPicker = document.getElementById('primary-color-picker');
    const accentColorPicker = document.getElementById('accent-color-picker');
    const fontSelect = document.getElementById('font-select');

    // Toggle settings panel
    settingsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        settingsPanel.classList.toggle('hidden');
    });

    // Close settings panel when clicking outside
    document.addEventListener('click', (e) => {
        if (!settingsPanel.classList.contains('hidden') && !settingsPanel.contains(e.target) && e.target !== settingsBtn && !settingsBtn.contains(e.target)) {
            settingsPanel.classList.add('hidden');
        }
    });

    // Preset color mappings
    const themeColors = {
        aurora: { primary: '#6366f1', primaryHover: '#4f46e5', accent: '#ec4899', accentHover: '#db2777', blob1: '#8b5cf6', blob2: '#3b82f6', blob3: '#ec4899' },
        forest: { primary: '#10b981', primaryHover: '#059669', accent: '#06b6d4', accentHover: '#0891b2', blob1: '#047857', blob2: '#06b6d4', blob3: '#10b981' },
        ember: { primary: '#f97316', primaryHover: '#ea580c', accent: '#ef4444', accentHover: '#dc2626', blob1: '#c2410c', blob2: '#ef4444', blob3: '#ea580c' },
        neon: { primary: '#00f2fe', primaryHover: '#00c6ff', accent: '#4facfe', accentHover: '#0072ff', blob1: '#0052d4', blob2: '#4364f7', blob3: '#6fb1fc' },
        lavender: { primary: '#8b5cf6', primaryHover: '#7c3aed', accent: '#f59e0b', accentHover: '#d97706', blob1: '#6d28d9', blob2: '#8b5cf6', blob3: '#f59e0b' },
        rose: { primary: '#f43f5e', primaryHover: '#e11d48', accent: '#fb923c', accentHover: '#f97316', blob1: '#be123c', blob2: '#f43f5e', blob3: '#fb923c' },
        ocean: { primary: '#0ea5e9', primaryHover: '#0284c7', accent: '#2dd4bf', accentHover: '#14b8a6', blob1: '#0369a1', blob2: '#0ea5e9', blob3: '#2dd4bf' },
        amethyst: { primary: '#a855f7', primaryHover: '#9333ea', accent: '#ec4899', accentHover: '#db2777', blob1: '#7e22ce', blob2: '#a855f7', blob3: '#ec4899' },
        cyberpunk: { primary: '#fde047', primaryHover: '#eab308', accent: '#db2777', accentHover: '#be185d', blob1: '#ca8a04', blob2: '#fde047', blob3: '#db2777' },
        monochrome: { primary: '#9ca3af', primaryHover: '#6b7280', accent: '#4b5563', accentHover: '#374151', blob1: '#4b5563', blob2: '#9ca3af', blob3: '#6b7280' }
    };

    function applyColors(primary, accent, theme = null) {
        document.documentElement.style.setProperty('--primary', primary);
        document.documentElement.style.setProperty('--primary-hover', primary + 'E6'); 
        document.documentElement.style.setProperty('--accent', accent);
        document.documentElement.style.setProperty('--accent-hover', accent + 'E6');

        if (theme && themeColors[theme]) {
            const colors = themeColors[theme];
            document.documentElement.style.setProperty('--primary-hover', colors.primaryHover);
            document.documentElement.style.setProperty('--accent-hover', colors.accentHover);
            document.documentElement.style.setProperty('--blob-1', colors.blob1);
            document.documentElement.style.setProperty('--blob-2', colors.blob2);
            document.documentElement.style.setProperty('--blob-3', colors.blob3);
        } else {
            document.documentElement.style.setProperty('--blob-1', primary);
            document.documentElement.style.setProperty('--blob-2', accent);
            document.documentElement.style.setProperty('--blob-3', primary);
        }

        localStorage.setItem('aurora-primary', primary);
        localStorage.setItem('aurora-accent', accent);
        if (theme) {
            localStorage.setItem('aurora-theme', theme);
        } else {
            localStorage.removeItem('aurora-theme');
        }
    }

    themePresets.forEach(preset => {
        preset.addEventListener('click', () => {
            themePresets.forEach(p => p.classList.remove('active'));
            preset.classList.add('active');
            
            const theme = preset.getAttribute('data-theme');
            const colors = themeColors[theme];
            
            primaryColorPicker.value = colors.primary;
            accentColorPicker.value = colors.accent;
            
            applyColors(colors.primary, colors.accent, theme);
        });
    });

    primaryColorPicker.addEventListener('input', () => {
        themePresets.forEach(p => p.classList.remove('active'));
        applyColors(primaryColorPicker.value, accentColorPicker.value);
    });

    accentColorPicker.addEventListener('input', () => {
        themePresets.forEach(p => p.classList.remove('active'));
        applyColors(primaryColorPicker.value, accentColorPicker.value);
    });

    const fontMapping = {
        'Inter': "'Inter', sans-serif",
        'Outfit': "'Outfit', sans-serif",
        'Poppins': "'Poppins', sans-serif",
        'Fira Code': "'Fira Code', monospace",
        'Playfair Display': "'Playfair Display', serif",
        'Montserrat': "'Montserrat', sans-serif",
        'Quicksand': "'Quicksand', sans-serif",
        'Space Grotesk': "'Space Grotesk', sans-serif",
        'Lora': "'Lora', serif"
    };

    function applyFont(fontName) {
        const family = fontMapping[fontName] || fontName;
        document.documentElement.style.setProperty('--font-family', family);
        localStorage.setItem('aurora-font', fontName);
        fontSelect.value = fontName;
    }

    fontSelect.addEventListener('change', () => {
        applyFont(fontSelect.value);
    });

    const savedPrimary = localStorage.getItem('aurora-primary');
    const savedAccent = localStorage.getItem('aurora-accent');
    const savedTheme = localStorage.getItem('aurora-theme');
    const savedFont = localStorage.getItem('aurora-font');

    if (savedPrimary && savedAccent) {
        primaryColorPicker.value = savedPrimary;
        accentColorPicker.value = savedAccent;
        
        if (savedTheme && themeColors[savedTheme]) {
            themePresets.forEach(p => {
                if (p.getAttribute('data-theme') === savedTheme) p.classList.add('active');
                else p.classList.remove('active');
            });
            applyColors(savedPrimary, savedAccent, savedTheme);
        } else {
            themePresets.forEach(p => p.classList.remove('active'));
            applyColors(savedPrimary, savedAccent);
        }
    }

    if (savedFont) {
        applyFont(savedFont);
    }
    
    // Bulk Panel Elements
    const coverUploadArea = document.getElementById('cover-upload-area');
    const coverInput = document.getElementById('cover-input');
    const coverPreview = document.getElementById('cover-preview');
    const bulkAlbum = document.getElementById('bulk-album');
    const bulkArtist = document.getElementById('bulk-artist');
    const bulkYear = document.getElementById('bulk-year');
    const targetFormat = document.getElementById('target-format');
    
    // Additional Bulk Elements
    const bulkGenre = document.getElementById('bulk-genre');
    const bulkComment = document.getElementById('bulk-comment');
    const bulkAlbumArtist = document.getElementById('bulk-album-artist');
    const bulkComposer = document.getElementById('bulk-composer');
    const bulkDiscnumber = document.getElementById('bulk-discnumber');
    const bulkDirectory = document.getElementById('bulk-directory');

    // State
    let selectedSongs = [];
    let uploadedCoverPath = null;
    const dropOverlay = document.getElementById('drop-overlay');
    const importBtnBatch = document.getElementById('import-btn-batch');
    const importBtnIndividual = document.getElementById('import-btn-individual');
    const batchEmptyState = document.getElementById('batch-empty-state');
    const individualEmptyState = document.getElementById('individual-empty-state');
    const batchWorkspaceContent = document.getElementById('batch-workspace-content');
    const individualWorkspaceContent = document.getElementById('individual-workspace-content');
    const clearBtnBatch = document.getElementById('clear-files-btn-batch');
    const clearBtnIndividual = document.getElementById('clear-files-btn-individual');
    const autoNumberBtn = document.getElementById('auto-number-btn');
    
    // Tab Elements
    const tabBtns = document.querySelectorAll('.tab-btn');
    const viewSections = document.querySelectorAll('.view-section');

    // Web Downloader Elements
    const urlInput = document.getElementById('url-input');
    const webTargetFormat = document.getElementById('web-target-format');
    const downloadUrlsBtn = document.getElementById('download-urls-btn');

    // --- Tab Switching ---
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            viewSections.forEach(v => v.classList.remove('active'));
            
            btn.classList.add('active');
            const targetId = btn.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // --- Web Downloader ---
    const webOutputName = document.getElementById('web-output-name');
    const webOutputMethod = document.getElementById('web-output-method');
    const webBitrate = document.getElementById('web-bitrate');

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
            downloadUrlsBtn.disabled = false;
            downloadUrlsBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-down"></i> Download & Convert';
        });
    }

    downloadUrlsBtn.addEventListener('click', async () => {
        const text = urlInput.value.trim();
        if (!text) {
            showToast('Please enter at least one URL', true);
            return;
        }

        const urls = text.split('\n').map(u => u.trim()).filter(u => u.length > 0);
        if (urls.length === 0) {
            showToast('No valid URLs found', true);
            return;
        }

        const taskId = 'web_dl_' + Date.now() + '_' + Math.floor(Math.random() * 1000);

        downloadUrlsBtn.disabled = true;
        downloadUrlsBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Downloading...';
        
        // Reset overlay UI to clean initial downloading state
        if (webDlHeaderIcon) webDlHeaderIcon.className = 'fa-solid fa-cloud-arrow-down fa-bounce text-accent';
        if (webDlHeaderTitle) webDlHeaderTitle.innerText = 'Downloading Web Media';
        if (webDlErrorBox) webDlErrorBox.classList.add('hidden');
        if (webDlErrorList) webDlErrorList.innerHTML = '';
        if (webDlFooter) webDlFooter.classList.add('hidden');

        webDlCounter.innerText = `File 1 of ${urls.length}`;
        webDlProgressFill.style.width = '0%';
        webDlPercentText.innerText = '0%';
        webDlStageText.innerText = 'Connecting to server...';
        webDlCurrentTitle.innerText = urls[0];
        webDlCurrentUrl.innerText = urls[0];

        // Render initial queue list
        webDlQueueList.innerHTML = urls.map((u, i) => `
            <div id="dl-item-${i}" class="web-dl-queue-item ${i === 0 ? 'active' : ''}">
                <span class="web-dl-item-title">${i + 1}. ${u}</span>
                <span class="web-dl-item-status">
                    ${i === 0 ? '<i class="fa-solid fa-spinner fa-spin text-accent"></i> Downloading...' : '<i class="fa-solid fa-clock text-muted"></i> Queued'}
                </span>
            </div>
        `).join('');

        webOverlay.classList.remove('hidden');

        let encounteredErrors = [];

        let pollInterval = setInterval(async () => {
            try {
                const res = await fetch(`/api/download-progress/${taskId}`);
                if (!res.ok) return;
                const data = await res.json();
                if (data.status === 'not_found') return;

                const curIdx = data.current_index || 1;
                const total = data.total || urls.length;
                
                webDlCounter.innerText = `Downloading ${curIdx} of ${total}`;
                
                const itemPct = data.percent || 0;
                const overallPct = Math.min(99, Math.round((((curIdx - 1) + (itemPct / 100)) / total) * 100));
                
                webDlProgressFill.style.width = `${overallPct}%`;
                webDlPercentText.innerText = `${overallPct}%`;
                
                let stageText = 'Processing file...';
                if (data.stage === 'downloading') stageText = `Downloading file ${curIdx} of ${total}...`;
                else if (data.stage === 'converting') stageText = `Converting audio format (${curIdx}/${total})...`;
                else if (data.stage === 'packaging') stageText = `Packaging files into ZIP download...`;
                else if (data.stage === 'completed') stageText = `Download completed!`;
                webDlStageText.innerText = stageText;

                if (data.current_title) {
                    webDlCurrentTitle.innerText = data.current_title;
                }
                if (data.current_url) {
                    webDlCurrentUrl.innerText = data.current_url;
                }

                // Update queue list items & track errors
                if (data.file_states && Array.isArray(data.file_states)) {
                    data.file_states.forEach((f, idx) => {
                        const el = document.getElementById(`dl-item-${idx}`);
                        if (!el) return;

                        const titleEl = el.querySelector('.web-dl-item-title');
                        const statusEl = el.querySelector('.web-dl-item-status');

                        if (f.title && titleEl) {
                            titleEl.innerText = `${idx + 1}. ${f.title}`;
                        }

                        if (f.status === 'failed' || f.error) {
                            el.className = 'web-dl-queue-item failed';
                            statusEl.innerHTML = `<i class="fa-solid fa-circle-xmark" style="color: #ef4444;"></i> Failed`;
                            
                            const errDesc = f.error || 'Failed to download or convert';
                            if (!encounteredErrors.some(e => e.idx === idx)) {
                                encounteredErrors.push({ idx, title: f.title || f.url, error: errDesc });
                            }
                        } else if (f.status === 'completed') {
                            el.className = 'web-dl-queue-item completed';
                            statusEl.innerHTML = '<i class="fa-solid fa-circle-check" style="color: #10b981;"></i> Done';
                        } else if (idx + 1 === curIdx) {
                            el.className = 'web-dl-queue-item active';
                            const actionLabel = data.stage === 'converting' ? 'Converting...' : 'Downloading...';
                            statusEl.innerHTML = `<i class="fa-solid fa-spinner fa-spin text-accent"></i> ${actionLabel}`;
                        } else if (idx + 1 < curIdx) {
                            el.className = 'web-dl-queue-item completed';
                            statusEl.innerHTML = '<i class="fa-solid fa-circle-check" style="color: #10b981;"></i> Done';
                        } else {
                            el.className = 'web-dl-queue-item';
                            statusEl.innerHTML = '<i class="fa-solid fa-clock text-muted"></i> Queued';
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

        let isZipResponse = false;
        let responseError = null;

        try {
            const webNoiseEq = document.getElementById('web-noise-equalizer');
            const payload = {
                urls: urls,
                target_format: webTargetFormat.value,
                output_name: webOutputName.value,
                output_method: webOutputMethod.value,
                bitrate: webBitrate.value,
                noise_equalizer: webNoiseEq ? webNoiseEq.checked : false,
                task_id: taskId
            };

            const response = await fetch('/api/download-urls', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const contentType = response.headers.get('content-type');
            
            if (contentType && contentType.includes('application/zip')) {
                isZipResponse = true;
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                
                let filename = payload.output_name ? `${payload.output_name}.zip` : "Aurora_Web_Downloads.zip";
                
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
            } else {
                const data = await response.json();
                if (data.status === 'error' || response.status >= 400) {
                    responseError = data.message || 'Error downloading files';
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
                // Keep loading screen open in Error state so user can review details
                if (webDlHeaderIcon) webDlHeaderIcon.className = 'fa-solid fa-triangle-exclamation text-danger';
                if (webDlHeaderTitle) webDlHeaderTitle.innerText = 'Completed with Errors';
                if (webDlCounter) webDlCounter.className = 'badge badge-danger';
                if (webDlStageText) webDlStageText.innerText = 'Some files failed to download or convert.';
                
                if (webDlErrorBox && webDlErrorList) {
                    webDlErrorBox.classList.remove('hidden');
                    webDlErrorList.innerHTML = encounteredErrors.map(e => `
                        <div class="web-dl-error-item">
                            <strong>${e.idx >= 0 ? (e.idx + 1) + '. ' : ''}${e.title}:</strong> ${e.error}
                        </div>
                    `).join('');
                }

                if (webDlFooter) webDlFooter.classList.remove('hidden');
                downloadUrlsBtn.disabled = false;
                downloadUrlsBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-down"></i> Download & Convert';
                showToast('Completed with errors. Check details on screen.', true);
            } else {
                // 100% Success
                webDlProgressFill.style.width = '100%';
                webDlPercentText.innerText = '100%';
                webDlStageText.innerText = 'Success! Your downloads are ready.';
                
                setTimeout(() => {
                    webOverlay.classList.add('hidden');
                    downloadUrlsBtn.disabled = false;
                    downloadUrlsBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-down"></i> Download & Convert';
                    showToast('Success! Your downloads are ready.');
                }, 600);
            }
        }
    });

    // --- Robust Drag and Drop Handling (Anti-Flicker dragCounter) ---
    let dragCounter = 0;

    window.addEventListener('dragenter', (e) => {
        e.preventDefault();
        // Check if dragging files
        if (e.dataTransfer && e.dataTransfer.types && (e.dataTransfer.types.includes('Files') || Array.from(e.dataTransfer.types).includes('Files'))) {
            dragCounter++;
            if (dragCounter === 1 && dropOverlay) {
                dropOverlay.classList.remove('hidden');
            }
        }
    });

    window.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) {
            e.dataTransfer.dropEffect = 'copy';
        }
    });

    window.addEventListener('dragleave', (e) => {
        e.preventDefault();
        // Only decrement if we were tracking files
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
        if (files && files.length > 0) {
            await handleFilesUpload(files);
        }
    });

    // Support empty states as simple click dropzones
    const setupEmptyStateDropzone = (el) => {
        if (!el) return;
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
            // Stop propagation to avoid double trigger from window listener
            e.stopPropagation();
            
            const files = e.dataTransfer.files;
            if (files && files.length > 0) {
                await handleFilesUpload(files);
            }
        });
    };
    setupEmptyStateDropzone(batchEmptyState);
    setupEmptyStateDropzone(individualEmptyState);

    // --- Direct Path Import & Select Files ---
    const globalAudioFileInput = document.getElementById('global-audio-file-input');

    function triggerFileSelection() {
        if (globalAudioFileInput) {
            globalAudioFileInput.click();
        }
    }

    if (globalAudioFileInput) {
        globalAudioFileInput.addEventListener('change', async (e) => {
            const files = e.target.files;
            if (files && files.length > 0) {
                await handleFilesUpload(files);
                globalAudioFileInput.value = ''; // Reset
            }
        });
    }

    // Direct path local picker with automatic fallback to standard upload
    async function handleDirectImport(e) {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        loader.classList.remove('hidden');
        try {
            const response = await fetch('/api/select-files');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            
            const data = await response.json();
            if (data.error) {
                console.warn('Backend select-files returned error, falling back to browser input:', data.error);
                triggerFileSelection();
                return;
            }
            
            if (data.songs && data.songs.length > 0) {
                data.songs.forEach(s => {
                    s.custom_filename = (s.title && s.title.trim()) ? s.title.trim() : s.filename.replace(/\.[^/.]+$/, "");
                    s.album = s.album || bulkAlbum.value || '';
                    s.artist = s.artist || bulkArtist.value || '';
                    s.year = s.year || bulkYear.value || '';
                    s.genre = s.genre || (bulkGenre ? bulkGenre.value : '') || '';
                    s.comment = s.comment || (bulkComment ? bulkComment.value : '') || '';
                    s.album_artist = s.album_artist || (bulkAlbumArtist ? bulkAlbumArtist.value : '') || '';
                    s.composer = s.composer || (bulkComposer ? bulkComposer.value : '') || '';
                    s.discnumber = s.discnumber || (bulkDiscnumber ? bulkDiscnumber.value : '') || '';
                });
                selectedSongs = [...selectedSongs, ...data.songs];
                
                // Automatically extract and set directory path in the bulk input
                if (data.songs[0].path && (data.songs[0].path.includes('/') || data.songs[0].path.includes('\\'))) {
                    const separator = data.songs[0].path.includes('\\') ? '\\' : '/';
                    const parts = data.songs[0].path.split(separator);
                    parts.pop();
                    const dirPath = parts.join(separator) + separator;
                    if (bulkDirectory) bulkDirectory.value = dirPath;
                }
                
                renderSongs();
                updateTrackCounts();
                autofillBulkData(selectedSongs);
                showToast(`Directly imported ${data.songs.length} audio tracks!`);
            }
        } catch (error) {
            console.warn('Native direct import failed, falling back to local file upload:', error);
            triggerFileSelection();
        } finally {
            loader.classList.add('hidden');
        }
    }

    if (batchEmptyState) batchEmptyState.addEventListener('click', triggerFileSelection);
    if (individualEmptyState) individualEmptyState.addEventListener('click', triggerFileSelection);
    if (importBtnBatch) importBtnBatch.addEventListener('click', triggerFileSelection);
    if (importBtnIndividual) importBtnIndividual.addEventListener('click', triggerFileSelection);

    const nativeImportBtnBatch = document.getElementById('native-import-btn-batch');
    const nativeImportBtnIndividual = document.getElementById('native-import-btn-individual');
    if (nativeImportBtnBatch) nativeImportBtnBatch.addEventListener('click', handleDirectImport);
    if (nativeImportBtnIndividual) nativeImportBtnIndividual.addEventListener('click', handleDirectImport);

    async function handleFilesUpload(files) {
        try {
            loader.classList.remove('hidden');
            const formData = new FormData();
            for (let i = 0; i < files.length; i++) {
                formData.append('files', files[i]);
            }

            const response = await fetch('/api/upload-files', {
                method: 'POST',
                body: formData
            });
            const data = await response.json();

            if (data.error) {
                showToast(`Error: ${data.error}`, true);
                return;
            }

            if (data.songs && data.songs.length > 0) {
                // Initialize custom fields
                data.songs.forEach(s => {
                    s.custom_filename = (s.title && s.title.trim()) ? s.title.trim() : s.filename.replace(/\.[^/.]+$/, "");
                    s.album = s.album || bulkAlbum.value || '';
                    s.artist = s.artist || bulkArtist.value || '';
                    s.year = s.year || bulkYear.value || '';
                    s.genre = s.genre || (bulkGenre ? bulkGenre.value : '') || '';
                    s.comment = s.comment || (bulkComment ? bulkComment.value : '') || '';
                    s.album_artist = s.album_artist || (bulkAlbumArtist ? bulkAlbumArtist.value : '') || '';
                    s.composer = s.composer || (bulkComposer ? bulkComposer.value : '') || '';
                    s.discnumber = s.discnumber || (bulkDiscnumber ? bulkDiscnumber.value : '') || '';
                });
                selectedSongs = [...selectedSongs, ...data.songs];
                
                // Automatically extract and set directory path in the bulk input
                if (data.songs[0].path && (data.songs[0].path.includes('/') || data.songs[0].path.includes('\\'))) {
                    const separator = data.songs[0].path.includes('\\') ? '\\' : '/';
                    const parts = data.songs[0].path.split(separator);
                    parts.pop();
                    const dirPath = parts.join(separator) + separator;
                    if (bulkDirectory) bulkDirectory.value = dirPath;
                }
                
                renderSongs();
                updateTrackCounts();
                autofillBulkData(selectedSongs);
                
                showToast(`Added ${data.songs.length} files via drag-and-drop!`);
            }
        } catch (error) {
            console.error(error);
            showToast(`Failed to upload: ${error.message || 'Unknown error'}`, true);
        } finally {
            loader.classList.add('hidden');
        }
    }

    // --- Clear Files ---
    let clearConfirmTimeout = null;
    function handleClearBtnClick(btn) {
        if (btn.innerHTML.includes('Are you sure?')) {
            selectedSongs = [];
            renderSongs();
            updateTrackCounts();
            btn.innerHTML = '<i class="fa-solid fa-trash-can"></i> Clear';
            clearTimeout(clearConfirmTimeout);
            showToast('Workspace cleared.');
        } else {
            btn.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Are you sure?';
            clearConfirmTimeout = setTimeout(() => {
                btn.innerHTML = '<i class="fa-solid fa-trash-can"></i> Clear';
            }, 3000);
        }
    }
    if (clearBtnBatch) clearBtnBatch.addEventListener('click', () => handleClearBtnClick(clearBtnBatch));
    if (clearBtnIndividual) clearBtnIndividual.addEventListener('click', () => handleClearBtnClick(clearBtnIndividual));

    // --- Cover Art Upload ---
    coverUploadArea.addEventListener('click', () => {
        coverInput.click();
    });

    coverUploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        coverUploadArea.style.borderColor = 'var(--primary)';
        coverUploadArea.style.background = 'rgba(99, 102, 241, 0.1)';
    });

    coverUploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        coverUploadArea.style.borderColor = 'var(--glass-border)';
        coverUploadArea.style.background = 'transparent';
    });

    coverUploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        coverUploadArea.style.borderColor = 'var(--glass-border)';
        coverUploadArea.style.background = 'transparent';
        
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleCoverUpload(e.dataTransfer.files[0]);
        }
    });

    coverInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            handleCoverUpload(e.target.files[0]);
        }
    });

    async function handleCoverUpload(file) {
        if (!file.type.startsWith('image/')) {
            showToast('Please select an image file', true);
            return;
        }

        // Preview locally
        const reader = new FileReader();
        reader.onload = (e) => {
            coverPreview.style.backgroundImage = `url(${e.target.result})`;
            coverPreview.classList.add('has-image');
        };
        reader.readAsDataURL(file);

        // Upload to server
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('/api/upload-cover', {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            
            if (data.error) {
                showToast('Failed to upload cover', true);
            } else {
                uploadedCoverPath = data.cover_path;
                showToast('Cover art ready');
            }
        } catch (error) {
            console.error(error);
            showToast('Error uploading cover', true);
        }
    }

    // --- Auto Output Name ---
    function updateOutputName() {
        const outInput = document.getElementById('output-name');
        if (!outInput.value || outInput.getAttribute('data-auto') === 'true') {
            const parts = [];
            if (bulkAlbum.value) parts.push(bulkAlbum.value);
            if (bulkArtist.value) parts.push(bulkArtist.value);
            if (parts.length > 0) {
                outInput.value = parts.join(' - ');
                outInput.setAttribute('data-auto', 'true');
            }
        }
    }
    
    bulkAlbum.addEventListener('input', () => {
        updateOutputName();
        selectedSongs.forEach(s => s.album = bulkAlbum.value);
    });
    bulkArtist.addEventListener('input', () => {
        updateOutputName();
        selectedSongs.forEach(s => s.artist = bulkArtist.value);
    });
    bulkYear.addEventListener('input', () => {
        selectedSongs.forEach(s => s.year = bulkYear.value);
    });
    if (bulkGenre) {
        bulkGenre.addEventListener('input', () => {
            selectedSongs.forEach(s => s.genre = bulkGenre.value);
        });
    }
    if (bulkComment) {
        bulkComment.addEventListener('input', () => {
            selectedSongs.forEach(s => s.comment = bulkComment.value);
        });
    }
    if (bulkAlbumArtist) {
        bulkAlbumArtist.addEventListener('input', () => {
            selectedSongs.forEach(s => s.album_artist = bulkAlbumArtist.value);
        });
    }
    if (bulkComposer) {
        bulkComposer.addEventListener('input', () => {
            selectedSongs.forEach(s => s.composer = bulkComposer.value);
        });
    }
    if (bulkDiscnumber) {
        bulkDiscnumber.addEventListener('input', () => {
            selectedSongs.forEach(s => s.discnumber = bulkDiscnumber.value);
        });
    }

    const outInput = document.getElementById('output-name');
    outInput.addEventListener('input', () => {
        outInput.setAttribute('data-auto', 'false'); // user manually typed
    });

    // --- Processing & UI ---

    // ---- Pointer-based Drag-to-Sort (no HTML5 drag API) ----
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

            // Create a floating ghost
            const ghost = item.cloneNode(true);
            ghost.style.cssText = `
                position: fixed;
                left: ${itemRect.left}px;
                top: ${itemRect.top}px;
                width: ${itemRect.width}px;
                opacity: 0.85;
                pointer-events: none;
                z-index: 99999;
                border: 2px solid var(--primary);
                background: rgba(99,102,241,0.18);
                border-radius: 12px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.4);
                transition: none;
            `;
            document.body.appendChild(ghost);

            // Create a placeholder
            const placeholder = document.createElement('div');
            placeholder.style.cssText = `
                height: ${itemRect.height}px;
                background: rgba(99,102,241,0.12);
                border: 2px dashed var(--primary);
                border-radius: 12px;
                margin-bottom: 4px;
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
                startY: e.clientY,
                offsetY: e.clientY - itemRect.top,
                item,
                listContainer,
                currentToIdx: fromIdx
            };
        });
    }

    function onPointerDragMove(e) {
        if (!pointerDragState) return;
        const { ghost, placeholder, offsetY, listContainer, fromIdx } = pointerDragState;

        // Move ghost
        ghost.style.top = `${e.clientY - offsetY}px`;

        // Find which item we're hovering over (exclude the item being dragged)
        const items = Array.from(listContainer.querySelectorAll('.song-item:not([data-dragging="true"])'));
        let toIdx = fromIdx;
        let insertBefore = null;

        for (let i = 0; i < items.length; i++) {
            const r = items[i].getBoundingClientRect();
            const midY = r.top + r.height / 2;
            if (e.clientY < midY) {
                insertBefore = items[i];
                toIdx = parseInt(items[i].getAttribute('data-index'));
                break;
            }
            toIdx = parseInt(items[i].getAttribute('data-index'));
        }

        // Move placeholder
        if (insertBefore) {
            listContainer.insertBefore(placeholder, insertBefore);
        } else {
            listContainer.appendChild(placeholder);
        }

        pointerDragState.currentToIdx = toIdx;
    }

    function onPointerDragEnd() {
        if (!pointerDragState) return;
        const { fromIdx, currentToIdx, ghost, item } = pointerDragState;

        ghost.remove();
        item.style.visibility = '';
        item.style.pointerEvents = '';
        item.removeAttribute('data-dragging');
        if (pointerDragState.placeholder.parentNode) {
            pointerDragState.placeholder.remove();
        }

        pointerDragState = null;

        if (fromIdx !== currentToIdx) {
            const moved = selectedSongs.splice(fromIdx, 1)[0];
            selectedSongs.splice(currentToIdx, 0, moved);
            // Re-sequence track numbers
            selectedSongs.forEach((song, idx) => {
                song.track = (idx + 1).toString();
            });
            renderSongs();
            updateTrackCounts();
        }
    }

    document.addEventListener('mousemove', onPointerDragMove);
    document.addEventListener('mouseup', onPointerDragEnd);

    function renderSongs() {
        if(songsListBatch) songsListBatch.innerHTML = '';
        if(songsListIndividual) songsListIndividual.innerHTML = '';
        
        selectedSongs.forEach((song, index) => {
            const truncated = song.filename.length > 28 ? song.filename.slice(0, 26) + '…' : song.filename;

            // --- Batch List Item ---
            const batchEl = document.createElement('div');
            batchEl.className = 'song-item';
            batchEl.setAttribute('data-index', index);
            batchEl.style.cssText = 'flex-direction: column; align-items: stretch;';
            batchEl.innerHTML = `
                <div style="display: flex; align-items: center; gap: 0.4rem; width: 100%;">
                    <div class="drag-handle" title="Drag to reorder" style="color: var(--text-muted); font-size: 1rem; flex-shrink: 0; padding: 0 0.2rem; cursor: grab;">
                        <i class="fa-solid fa-grip-vertical"></i>
                    </div>
                    <div class="reorder-btns" style="display: flex; flex-direction: column; gap: 1px; flex-shrink: 0;">
                        <button class="btn-reorder-up" data-index="${index}" title="Move Up" ${index === 0 ? 'disabled style="opacity:0.25; cursor:default; background:transparent; border:none; color:var(--text-muted); padding:0 2px; font-size:0.65rem;"' : 'style="background:transparent; border:none; color:var(--text-muted); padding:0 2px; font-size:0.65rem; cursor:pointer;"'}>
                            <i class="fa-solid fa-chevron-up"></i>
                        </button>
                        <button class="btn-reorder-down" data-index="${index}" title="Move Down" ${index === selectedSongs.length - 1 ? 'disabled style="opacity:0.25; cursor:default; background:transparent; border:none; color:var(--text-muted); padding:0 2px; font-size:0.65rem;"' : 'style="background:transparent; border:none; color:var(--text-muted); padding:0 2px; font-size:0.65rem; cursor:pointer;"'}>
                            <i class="fa-solid fa-chevron-down"></i>
                        </button>
                    </div>
                    <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: bold; width: 24px; text-align: center; flex-shrink: 0;" title="Track Index">${index + 1}</div>
                    <div class="song-icon" style="flex-shrink: 0; width: 28px; height: 28px; font-size: 0.8rem;"><i class="fa-solid fa-music"></i></div>
                    <div style="flex: 1; display: flex; align-items: center; gap: 0.5rem; min-width: 0;">
                        <input type="text" class="glass-input song-filename-input" data-index="${index}" value="${(song.custom_filename || '').replace(/"/g,'&quot;')}" placeholder="Rename File..." style="flex: 1; font-size: 0.85rem; padding: 0.35rem 0.6rem;">
                    </div>
                    <button class="btn-more-meta" data-index="${index}" title="More Metadata">
                        <i class="fa-solid fa-bars"></i>
                    </button>
                    <button class="btn btn-remove" data-index="${index}" style="background: transparent; color: #ef4444; padding: 0.4rem; border-radius: 50%; font-size: 1.1rem; flex-shrink: 0;">
                        <i class="fa-solid fa-circle-xmark"></i>
                    </button>
                </div>
                <div class="more-metadata-drawer" data-index="${index}">
                    <div style="display: grid; grid-template-columns: 1fr 80px; gap: 0.5rem;">
                        <div class="input-group" style="margin-bottom: 0;">
                            <label style="font-size: 0.75rem; margin-bottom: 0.2rem; display: block; color: var(--text-muted);">Track Title Tag</label>
                            <input type="text" class="glass-input song-title-input" data-index="${index}" value="${(song.title || '').replace(/"/g,'&quot;')}" placeholder="Title Tag" style="font-size: 0.8rem; padding: 0.3rem 0.55rem;">
                        </div>
                        <div class="input-group" style="margin-bottom: 0;">
                            <label style="font-size: 0.75rem; margin-bottom: 0.2rem; display: block; color: var(--text-muted);">Track #</label>
                            <input type="number" class="glass-input batch-track-input" data-index="${index}" value="${song.track || ''}" placeholder="#" min="1" style="font-size: 0.8rem; padding: 0.3rem 0.55rem; text-align: center;">
                        </div>
                    </div>
                    <div style="font-size: 0.72rem; color: var(--text-muted); word-break: break-all; margin-top: 0.25rem;">
                        Original File: <span style="font-family: monospace;">${song.filename}</span> (${song.format.toUpperCase()})
                    </div>
                </div>
            `;
            if(songsListBatch) songsListBatch.appendChild(batchEl);

            // --- Individual List Item ---
            const coverBg = song.cover_path ? `background-image:url('/api/cover/${encodeURIComponent(song.cover_path)}'); background-size:cover; background-position:center;` : '';
            const coverIcon = song.cover_path ? '' : '<i class="fa-solid fa-image" style="font-size:1.1rem; color:var(--text-muted);"></i>';
            const indEl = document.createElement('div');
            indEl.className = 'song-item';
            indEl.setAttribute('data-index', index);
            indEl.style.cssText = 'flex-direction: column; align-items: stretch; gap: 0.5rem;';
            indEl.innerHTML = `
                <!-- Header row -->
                <div style="display:flex; align-items:center; gap:0.6rem; margin-bottom:0.25rem;">
                    <div class="drag-handle" title="Drag to reorder" style="color: var(--text-muted); font-size: 1rem; flex-shrink: 0; padding: 0 0.25rem;">
                        <i class="fa-solid fa-grip-vertical"></i>
                    </div>
                    <div class="song-icon" style="flex-shrink:0; width:28px; height:28px; font-size:0.8rem;"><i class="fa-solid fa-music"></i></div>
                    <div style="flex:1; min-width:0;">
                        <div style="font-weight:600; font-size:0.85rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${song.filename}">${song.filename}</div>
                        <div style="font-size:0.7rem; color:var(--text-muted);">${song.format ? song.format.toUpperCase() : ''}</div>
                    </div>
                    <button class="btn-more-meta" data-index="${index}" title="More Metadata">
                        <i class="fa-solid fa-bars"></i>
                    </button>
                    <button class="btn btn-remove" data-index="${index}" style="background:transparent; color:#ef4444; padding:0.3rem; font-size:1.1rem; flex-shrink:0;">
                        <i class="fa-solid fa-circle-xmark"></i>
                    </button>
                </div>
                <!-- Main Renaming Row (Priority) -->
                <div style="display:flex; flex-direction:column; gap:0.25rem; margin-bottom:0.25rem;">
                    <input type="text" class="glass-input song-filename-input" data-index="${index}" value="${(song.custom_filename||'').replace(/"/g,'&quot;')}" placeholder="Rename File..." style="font-size:0.88rem; padding:0.4rem 0.7rem;">
                </div>
                <!-- Collapsible More Metadata Drawer -->
                <div class="more-metadata-drawer" data-index="${index}">
                    <div style="display: flex; gap: 0.6rem; align-items: flex-start;">
                        <!-- Per-track cover art -->
                        <div class="ind-cover-btn" data-index="${index}" title="Click to set cover art"
                            style="width:52px; height:52px; flex-shrink:0; border-radius:8px; border:1.5px dashed var(--glass-border); cursor:pointer; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,0.25); overflow:hidden; ${coverBg}">
                            ${coverIcon}
                        </div>
                        <input type="file" class="ind-cover-input hidden" data-index="${index}" accept="image/jpeg,image/png">
                        <div style="flex: 1; display: flex; flex-direction: column; gap: 0.45rem;">
                            <div style="display:grid; grid-template-columns:1fr 52px; gap:0.45rem;">
                                <input type="text" class="glass-input song-title-input" data-index="${index}" value="${(song.title || '').replace(/"/g,'&quot;')}" placeholder="Title Tag" style="font-size:0.82rem; padding:0.3rem 0.55rem;">
                                <input type="number" class="glass-input song-track-input" data-index="${index}" value="${song.track || ''}" placeholder="#" min="1" style="font-size:0.82rem; padding:0.3rem 0.55rem; text-align: center;">
                            </div>
                            <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.45rem;">
                                <input type="text" class="glass-input song-artist-input" data-index="${index}" value="${(song.artist||'').replace(/"/g,'&quot;')}" placeholder="Artist" style="font-size:0.82rem; padding:0.3rem 0.55rem;">
                                <input type="text" class="glass-input song-album-input" data-index="${index}" value="${(song.album||'').replace(/"/g,'&quot;')}" placeholder="Album" style="font-size:0.82rem; padding:0.3rem 0.55rem;">
                            </div>
                        </div>
                    </div>
                </div>
            `;
            if(songsListIndividual) songsListIndividual.appendChild(indEl);
        });

        // Ensure sortables are initialized (guard prevents double-registration)
        initSortable(songsListBatch);
        initSortable(songsListIndividual);

        // Event Listeners for Remove
        document.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.currentTarget.getAttribute('data-index'));
                selectedSongs.splice(idx, 1);
                renderSongs();
                updateTrackCounts();
            });
        });

        // Reorder Move Up & Move Down Event Listeners
        document.querySelectorAll('.btn-reorder-up').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(e.currentTarget.getAttribute('data-index'));
                if (!isNaN(idx) && idx > 0) {
                    const moved = selectedSongs.splice(idx, 1)[0];
                    selectedSongs.splice(idx - 1, 0, moved);
                    selectedSongs.forEach((song, sIdx) => {
                        song.track = (sIdx + 1).toString();
                    });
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
                    selectedSongs.forEach((song, sIdx) => {
                        song.track = (sIdx + 1).toString();
                    });
                    renderSongs();
                    updateTrackCounts();
                }
            });
        });

        // Hamburger Menu Toggle Logic
        document.querySelectorAll('.btn-more-meta').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = btn.getAttribute('data-index');
                btn.classList.toggle('active');
                const card = btn.closest('.song-item');
                const drawer = card.querySelector('.more-metadata-drawer');
                if (drawer) {
                    drawer.classList.toggle('expanded');
                }
            });
        });

        // Per-track cover art click + upload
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
                // Local preview on the thumbnail
                const btn = document.querySelector(`.ind-cover-btn[data-index="${idx}"]`);
                const reader = new FileReader();
                reader.onload = ev => {
                    btn.style.backgroundImage = `url(${ev.target.result})`;
                    btn.style.backgroundSize = 'cover';
                    btn.style.backgroundPosition = 'center';
                    btn.innerHTML = '';
                };
                reader.readAsDataURL(file);
                // Upload to server
                const formData = new FormData();
                formData.append('file', file);
                try {
                    const res = await fetch('/api/upload-cover', { method: 'POST', body: formData });
                    const data = await res.json();
                    if (data.cover_path) {
                        selectedSongs[idx].cover_path = data.cover_path;
                        showToast(`Cover set for track ${idx + 1}`);
                    }
                } catch(err) {
                    showToast('Cover upload failed', true);
                }
            });
        });

        // Event Listeners for Inputs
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
                    let targetIdx = newTrackNum - 1;
                    if (targetIdx >= selectedSongs.length) {
                        targetIdx = selectedSongs.length - 1;
                    }
                    
                    if (idx !== targetIdx) {
                        const moved = selectedSongs.splice(idx, 1)[0];
                        selectedSongs.splice(targetIdx, 0, moved);
                    }
                }
                
                // Re-sequence track numbers to match the new order
                selectedSongs.forEach((song, sIdx) => {
                    song.track = (sIdx + 1).toString();
                });
                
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
        document.querySelectorAll('.song-filename-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const idx = parseInt(e.target.getAttribute('data-index'));
                const val = e.target.value.trim();
                selectedSongs[idx].custom_filename = val;
                // Sync the title — only strip known audio extensions, preserve other periods/special chars
                if (val) {
                    selectedSongs[idx].title = val.replace(/\.(mp3|flac|wav|m4a|ogg|aac|wma)$/i, '');
                }
            });
        });
    }

    function updateTrackCounts() {
        if(trackCountBatch) trackCountBatch.textContent = selectedSongs.length;
        if(trackCountIndividual) trackCountIndividual.textContent = selectedSongs.length;
        
        const autoBtnBatch = document.getElementById('auto-number-btn-batch');
        const clearBtnB = document.getElementById('clear-files-btn-batch');
        const sortSelectB = document.getElementById('sort-select-batch');
        const autoBtnInd = document.getElementById('auto-number-btn');
        const clearBtnI = document.getElementById('clear-files-btn-individual');
        const processBtnI = document.getElementById('process-btn-individual');
        
        if (selectedSongs.length === 0) {
            if (batchEmptyState) batchEmptyState.classList.remove('hidden');
            if (batchWorkspaceContent) batchWorkspaceContent.classList.add('hidden');
            if (individualEmptyState) individualEmptyState.classList.remove('hidden');
            if (individualWorkspaceContent) individualWorkspaceContent.classList.add('hidden');
            
            // Hide action buttons in headers when empty
            if (autoBtnBatch) autoBtnBatch.classList.add('hidden');
            if (clearBtnB) clearBtnB.classList.add('hidden');
            if (sortSelectB) sortSelectB.classList.add('hidden');
            if (autoBtnInd) autoBtnInd.classList.add('hidden');
            if (clearBtnI) clearBtnI.classList.add('hidden');
            if (processBtnI) processBtnI.classList.add('hidden');
        } else {
            if (batchEmptyState) batchEmptyState.classList.add('hidden');
            if (batchWorkspaceContent) batchWorkspaceContent.classList.remove('hidden');
            if (individualEmptyState) individualEmptyState.classList.add('hidden');
            if (individualWorkspaceContent) individualWorkspaceContent.classList.remove('hidden');
            
            // Show action buttons in headers when populated
            if (autoBtnBatch) autoBtnBatch.classList.remove('hidden');
            if (clearBtnB) clearBtnB.classList.remove('hidden');
            if (sortSelectB) sortSelectB.classList.remove('hidden');
            if (autoBtnInd) autoBtnInd.classList.remove('hidden');
            if (clearBtnI) clearBtnI.classList.remove('hidden');
            if (processBtnI) processBtnI.classList.remove('hidden');
        }
    }

    // Quick Sort dropdown handler for batch view
    const sortSelectBatch = document.getElementById('sort-select-batch');
    if (sortSelectBatch) {
        sortSelectBatch.addEventListener('change', (e) => {
            const val = e.target.value;
            if (!val || selectedSongs.length < 2) return;
            
            if (val === 'name-asc') {
                selectedSongs.sort((a, b) => {
                    const nameA = (a.custom_filename || a.title || a.filename).toLowerCase();
                    const nameB = (b.custom_filename || b.title || b.filename).toLowerCase();
                    return nameA.localeCompare(nameB);
                });
            } else if (val === 'name-desc') {
                selectedSongs.sort((a, b) => {
                    const nameA = (a.custom_filename || a.title || a.filename).toLowerCase();
                    const nameB = (b.custom_filename || b.title || b.filename).toLowerCase();
                    return nameB.localeCompare(nameA);
                });
            } else if (val === 'track-asc') {
                selectedSongs.sort((a, b) => {
                    const trA = parseInt(a.track) || 999999;
                    const trB = parseInt(b.track) || 999999;
                    return trA - trB;
                });
            } else if (val === 'reverse') {
                selectedSongs.reverse();
            }
            
            // Re-sequence track numbers
            selectedSongs.forEach((song, sIdx) => {
                song.track = (sIdx + 1).toString();
            });
            
            renderSongs();
            updateTrackCounts();
            showToast('Batch track order updated!');
            e.target.value = ''; // Reset select placeholder
        });
    }

    // Auto-number: wire to both Individual tagger button and Batch tagger button
    function doAutoNumber() {
        if (selectedSongs.length === 0) return;
        selectedSongs.forEach((song, idx) => {
            song.track = (idx + 1).toString();
        });
        renderSongs();
        showToast('Auto-numbered tracks!');
    }
    if (autoNumberBtn) autoNumberBtn.addEventListener('click', doAutoNumber);
    const autoNumberBtnBatch = document.getElementById('auto-number-btn-batch');
    if (autoNumberBtnBatch) autoNumberBtnBatch.addEventListener('click', doAutoNumber);

    function autofillBulkData(songs) {
        if (songs.length === 0) return;
        
        // Find most common values
        const getMostCommon = (key) => {
            const counts = {};
            songs.forEach(s => {
                if (s[key]) {
                    counts[s[key]] = (counts[s[key]] || 0) + 1;
                }
            });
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
            showToast('No files to process', true);
            return;
        }

        if(processBtnBatch) {
            processBtnBatch.disabled = true;
            processBtnBatch.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
        }
        if(processBtnIndividual) {
            processBtnIndividual.disabled = true;
            processBtnIndividual.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
        }
        
        loader.classList.remove('hidden');
        document.querySelectorAll('.songs-panel, .bulk-panel').forEach(ws => ws.style.opacity = '0.5');

        // Check which tab/view is active
        const isBatchActive = document.getElementById('view-batch').classList.contains('active');
        
        let outName, outMethod, targetFormatVal, bitrateVal, noiseEqualizerVal;
        
        if (isBatchActive) {
            outName = document.getElementById('output-name').value;
            outMethod = document.getElementById('output-method').value;
            targetFormatVal = targetFormat.value;
            bitrateVal = document.getElementById('target-bitrate').value;
            const bEq = document.getElementById('noise-equalizer-batch');
            noiseEqualizerVal = bEq ? bEq.checked : false;
        } else {
            outName = document.getElementById('ind-output-name').value;
            outMethod = document.getElementById('ind-output-method').value;
            targetFormatVal = document.getElementById('ind-target-format').value;
            bitrateVal = document.getElementById('ind-target-bitrate').value;
            const iEq = document.getElementById('ind-noise-equalizer');
            noiseEqualizerVal = iEq ? iEq.checked : false;
        }

        const payload = {
            songs: selectedSongs.map(s => ({
                path: s.path,
                title: s.title || s.filename.replace(/\.[^/.]+$/, ""),
                track: s.track || "",
                custom_filename: s.custom_filename || "",
                album: s.album || "",
                artist: s.artist || "",
                year: s.year || "",
                cover_path: s.cover_path || "",
                genre: s.genre || "",
                comment: s.comment || "",
                album_artist: s.album_artist || "",
                composer: s.composer || "",
                discnumber: s.discnumber || ""
            })),
            bulk_album: isBatchActive ? bulkAlbum.value : "",
            bulk_artist: isBatchActive ? bulkArtist.value : "",
            bulk_year: isBatchActive ? bulkYear.value : "",
            target_format: targetFormatVal,
            cover_path: isBatchActive ? uploadedCoverPath : null,
            output_name: outName,
            output_method: outMethod,
            bitrate: bitrateVal,
            noise_equalizer: noiseEqualizerVal,
            bulk_genre: isBatchActive && bulkGenre ? bulkGenre.value : "",
            bulk_comment: isBatchActive && bulkComment ? bulkComment.value : "",
            bulk_album_artist: isBatchActive && bulkAlbumArtist ? bulkAlbumArtist.value : "",
            bulk_composer: isBatchActive && bulkComposer ? bulkComposer.value : "",
            bulk_discnumber: isBatchActive && bulkDiscnumber ? bulkDiscnumber.value : ""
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
                let filename = outName ? `${outName}.zip` : "Aurora_Studio_Processed.zip";
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
                showToast('Success! Files downloaded.');
            } else {
                const data = await response.json();
                showToast(data.message || 'Process completed!', data.status === 'error');
            }

        } catch (error) {
            console.error(error);
            showToast('Failed to process files', true);
        } finally {
            if(processBtnBatch) {
                processBtnBatch.disabled = false;
                processBtnBatch.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Process & Convert';
            }
            if(processBtnIndividual) {
                processBtnIndividual.disabled = false;
                processBtnIndividual.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Process & Convert';
            }
            loader.classList.add('hidden');
            document.querySelectorAll('.songs-panel, .bulk-panel').forEach(ws => ws.style.opacity = '1');
        }
    }

    if(processBtnBatch) processBtnBatch.addEventListener('click', executeProcess);
    if(processBtnIndividual) processBtnIndividual.addEventListener('click', executeProcess);


    // --- Resizer Handle Dragging Logic ---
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
            document.body.style.userSelect = 'none'; // Prevent text selection during drag
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;

            const gridRect = workspaceGrid.getBoundingClientRect();
            // Calculate new width of left panel based on mouse X coordinate relative to grid start
            let newWidth = e.clientX - gridRect.left;

            // Enforce constraints (minimum panel widths of 300px)
            const minLeft = 300;
            const maxLeft = gridRect.width - 300; 

            if (newWidth < minLeft) newWidth = minLeft;
            if (newWidth > maxLeft) newWidth = maxLeft;

            // Apply size changes
            songsPanel.style.width = `${newWidth}px`;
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
            
            if (environment === 'web') {
                // Web mode: Hide local folder save options & native import buttons
                document.querySelectorAll('#output-method option[value="folder"], #ind-output-method option[value="folder"]').forEach(opt => {
                    opt.disabled = true;
                    opt.style.display = 'none';
                });
                // Ensure ZIP is selected
                const outM = document.getElementById('output-method');
                if (outM) outM.value = 'zip';
                const indOutM = document.getElementById('ind-output-method');
                if (indOutM) indOutM.value = 'zip';
                
                // Hide Native Import buttons
                if (nativeImportBtnBatch) nativeImportBtnBatch.classList.add('hidden');
                if (nativeImportBtnIndividual) nativeImportBtnIndividual.classList.add('hidden');
                
                console.log("Aurora Audio Studio running in Web Mode.");
            } else {
                // Desktop mode: Show Native Import buttons when workspace is populated
                // Note: they will be shown/hidden appropriately by updateTrackCounts()
                console.log("Aurora Audio Studio running in Desktop Mode.");
            }
        } catch (e) {
            console.error('Failed to check environment:', e);
        }
    }
    checkEnvironment();

    // --- Toast Notifications ---
    let toastTimeout;
    function showToast(message, isError = false) {
        toastMsg.textContent = message;
        toast.className = 'toast show';
        
        const icon = toast.querySelector('i');
        if (isError) {
            toast.classList.add('error');
            icon.className = 'fa-solid fa-circle-exclamation';
        } else {
            toast.classList.remove('error');
            icon.className = 'fa-solid fa-circle-check';
        }

        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

});
