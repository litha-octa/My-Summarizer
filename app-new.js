// PDF.js configuration
pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

// API Configuration
const API_BASE_URL = window.location.hostname === "localhost"
  ? "http://localhost:3000"
  : window.location.origin;

// Global variables
let uploadedFiles = [];
let extractedText = "";
let currentMatkul = "";
let currentSesi = "";
let catalog = { ebooks: [] };

// DOM Elements
const uploadArea = document.getElementById("upload-area");
const fileInput = document.getElementById("file-input");
const fileList = document.getElementById("file-list");
const matkulInput = document.getElementById("matkul-name");
const sesiInput = document.getElementById("sesi-number");
const extractBtn = document.getElementById("extract-btn");
const copyBtn = document.getElementById("copy-btn");
const extractedTextDiv = document.getElementById("extracted-text");
const summaryInput = document.getElementById("summary-input");
const generateEbookBtn = document.getElementById("generate-ebook-btn");
const ebookStatus = document.getElementById("ebook-status");

// Tab Management
document.querySelectorAll(".tab-button").forEach((button) => {
  button.addEventListener("click", () => {
    const tabName = button.dataset.tab;
    switchTab(tabName);
  });
});

function switchTab(tabName) {
  // Update buttons
  document.querySelectorAll(".tab-button").forEach((btn) => {
    btn.classList.remove("active");
  });
  document.querySelector(`[data-tab="${tabName}"]`).classList.add("active");

  // Update content
  document.querySelectorAll(".tab-content").forEach((content) => {
    content.classList.remove("active");
  });
  document.getElementById(`${tabName}-tab`).classList.add("active");

  // Load library if switching to library tab
  if (tabName === "library") {
    loadLibrary();
  }
}

// Make switchTab global
window.switchTab = switchTab;

// File Upload Handlers (same as before)
uploadArea.addEventListener("click", () => fileInput.click());

uploadArea.addEventListener("dragover", (e) => {
  e.preventDefault();
  uploadArea.classList.add("dragover");
});

uploadArea.addEventListener("dragleave", () => {
  uploadArea.classList.remove("dragover");
});

uploadArea.addEventListener("drop", (e) => {
  e.preventDefault();
  uploadArea.classList.remove("dragover");
  handleFiles(e.dataTransfer.files);
});

fileInput.addEventListener("change", (e) => {
  handleFiles(e.target.files);
});

function handleFiles(files) {
  const maxSize = 10 * 1024 * 1024;

  Array.from(files).forEach((file) => {
    if (file.size > maxSize) {
      alert(`File ${file.name} terlalu besar (max 10MB)`);
      return;
    }

    if (!uploadedFiles.find((f) => f.name === file.name)) {
      uploadedFiles.push(file);
    }
  });

  updateFileList();
  updateExtractButton();
}

function updateFileList() {
  fileList.innerHTML = "";

  uploadedFiles.forEach((file, index) => {
    const fileItem = document.createElement("div");
    fileItem.className =
      "flex items-center justify-between bg-gray-50 p-3 rounded-lg";
    fileItem.innerHTML = `
            <div class="flex items-center space-x-3">
                <span class="text-2xl">${getFileIcon(file.name)}</span>
                <div>
                    <p class="text-sm font-medium text-gray-800">${
                      file.name
                    }</p>
                    <p class="text-xs text-gray-500">${formatFileSize(
                      file.size
                    )}</p>
                </div>
            </div>
            <button onclick="removeFile(${index})" class="text-red-500 hover:text-red-700">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        `;
    fileList.appendChild(fileItem);
  });
}

function removeFile(index) {
  uploadedFiles.splice(index, 1);
  updateFileList();
  updateExtractButton();
}

window.removeFile = removeFile;

function getFileIcon(filename) {
  const ext = filename.split(".").pop().toLowerCase();
  const icons = { pdf: "📄", doc: "📘", docx: "📘", ppt: "📊", pptx: "📊" };
  return icons[ext] || "📎";
}

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function updateExtractButton() {
  extractBtn.disabled = uploadedFiles.length === 0;
}

// Text Extraction
extractBtn.addEventListener("click", async () => {
  currentMatkul = matkulInput.value.trim() || "Mata Kuliah";
  currentSesi = sesiInput.value.trim() || "1";

  extractBtn.disabled = true;
  extractBtn.innerHTML = "⏳ Extracting...";
  extractedTextDiv.innerHTML =
    '<p class="text-gray-400 italic">Sedang mengekstrak text...</p>';

  let allText = "";

  try {
    for (const file of uploadedFiles) {
      const ext = file.name.split(".").pop().toLowerCase();

      if (ext === "pdf") {
        const text = await extractTextFromPDF(file);
        allText += `\n\n=== ${file.name} ===\n\n${text}`;
      } else if (ext === "docx") {
        const text = await extractTextFromDOCX(file);
        allText += `\n\n=== ${file.name} ===\n\n${text}`;
      } else if (ext === "pptx" || ext === "ppt") {
        const text = await extractTextFromPPTX(file);
        allText += `\n\n=== ${file.name} ===\n\n${text}`;
      } else {
        allText += `\n\n=== ${
          file.name
        } ===\n\n[Ekstraksi untuk format ${ext.toUpperCase()} belum didukung]\n`;
      }
    }

    extractedText = `MATERI KULIAH\nMata Kuliah: ${currentMatkul}\nSesi: ${currentSesi}\n\n${"=".repeat(
      50
    )}${allText}`;

    extractedTextDiv.innerHTML = `<pre class="whitespace-pre-wrap text-gray-800">${escapeHtml(
      extractedText
    )}</pre>`;
    copyBtn.disabled = false;

    extractBtn.innerHTML = "✓ Berhasil Diekstrak";
    extractBtn.classList.add("bg-green-500", "hover:bg-green-600");
  } catch (error) {
    console.error("Error extracting text:", error);
    extractedTextDiv.innerHTML =
      '<p class="text-red-500">Error saat ekstraksi. Silakan coba lagi.</p>';
    extractBtn.innerHTML = "❌ Error - Coba Lagi";
    extractBtn.disabled = false;
  }
});

async function extractTextFromPDF(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = "";

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item) => item.str).join(" ");
    fullText += `\n--- Halaman ${i} ---\n${pageText}\n`;
  }

  return fullText;
}

async function extractTextFromDOCX(file) {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
  return result.value || "[Tidak ada text yang dapat diekstrak dari file DOCX ini]";
}

async function extractTextFromPPTX(file) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(arrayBuffer);
    let fullText = "";
    let slideNumber = 0;

    // PPTX files contain slides in ppt/slides/ directory
    const slideFiles = Object.keys(zip.files)
      .filter((name) => name.match(/ppt\/slides\/slide\d+\.xml/))
      .sort();

    for (const slidePath of slideFiles) {
      slideNumber++;
      const slideXml = await zip.files[slidePath].async("text");

      // Extract text from XML by removing tags
      // This is a simple approach - PPTX XML structure contains text in <a:t> tags
      const textMatches = slideXml.match(/<a:t>([^<]+)<\/a:t>/g);

      if (textMatches) {
        const slideText = textMatches
          .map((match) => match.replace(/<\/?a:t>/g, ""))
          .join(" ");
        fullText += `\n--- Slide ${slideNumber} ---\n${slideText}\n`;
      } else {
        fullText += `\n--- Slide ${slideNumber} ---\n[Tidak ada text]\n`;
      }
    }

    return fullText || "[Tidak ada text yang dapat diekstrak dari file PPTX ini]";
  } catch (error) {
    console.error("Error extracting PPTX:", error);
    return `[Error saat ekstraksi PPTX: ${error.message}]`;
  }
}

// Copy to Clipboard
copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(extractedText);

    const originalText = copyBtn.innerHTML;
    copyBtn.innerHTML = "✓ Tersalin!";
    copyBtn.classList.add("bg-green-600");

    setTimeout(() => {
      copyBtn.innerHTML = originalText;
      copyBtn.classList.remove("bg-green-600");
    }, 2000);
  } catch (error) {
    alert("Gagal menyalin. Silakan copy manual.");
  }
});

// Enable e-book generation when summary is entered
summaryInput.addEventListener("input", () => {
  generateEbookBtn.disabled = summaryInput.value.trim().length === 0;
});

// Generate E-book
generateEbookBtn.addEventListener("click", async () => {
  const summary = summaryInput.value.trim();
  if (!summary) {
    alert("Silakan masukkan ringkasan terlebih dahulu!");
    return;
  }

  if (!currentMatkul || !currentSesi) {
    alert("Pastikan Anda sudah mengisi Nama Mata Kuliah dan Sesi!");
    return;
  }

  const format = document.querySelector(
    'input[name="output-format"]:checked'
  ).value;
  const includeOriginal = document.getElementById("include-original").checked;
  const saveToLibrary = document.getElementById("save-to-library").checked;

  generateEbookBtn.disabled = true;
  generateEbookBtn.innerHTML = "⏳ Generating...";
  ebookStatus.classList.remove("hidden");
  ebookStatus.innerHTML = "Membuat e-book...";

  try {
    let ebookPath = "";

    if (format === "html" || format === "both") {
      ebookStatus.innerHTML = "💾 Saving HTML e-book...";
      const htmlContent = generateHTMLEbook(summary, includeOriginal);

      // Save to server via API
      const response = await fetch(`${API_BASE_URL}/api/save-ebook`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: htmlContent,
          matkul: currentMatkul,
          sesi: currentSesi,
          format: "html",
          includeInCatalog: saveToLibrary,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || "Failed to save e-book");
      }

      ebookPath = result.path;
    }

    if (format === "epub" || format === "both") {
      ebookStatus.innerHTML = "Generating EPUB...";
      alert(
        "EPUB format will be added in next update. For now, use HTML format."
      );
    }

    generateEbookBtn.innerHTML = "✓ E-book Created!";
    ebookStatus.innerHTML = `
            <div class="text-green-600 font-semibold">✓ E-book berhasil disimpan!</div>
            <div class="mt-2">
                <a href="${ebookPath}" target="_blank" class="text-blue-600 hover:text-blue-800 underline font-semibold">
                    📖 Buka E-book
                </a>
            </div>
            <div class="text-sm text-gray-600 mt-2">
                📁 Lokasi: ${ebookPath}
            </div>
            ${
              saveToLibrary
                ? '<div class="text-sm text-green-600 mt-1">✓ Tersimpan di Library</div>'
                : ""
            }
        `;

    // Auto switch to library tab to show the new e-book
    if (saveToLibrary) {
      setTimeout(() => {
        switchTab("library");
      }, 2000);
    }

    // Keep success message visible longer
    setTimeout(() => {
      generateEbookBtn.disabled = false;
      generateEbookBtn.innerHTML = "📚 Generate E-book";
    }, 5000);
  } catch (error) {
    console.error("Error generating e-book:", error);

    let errorMessage = "Gagal membuat e-book. ";
    if (
      error.message.includes("Failed to fetch") ||
      error.message.includes("fetch")
    ) {
      errorMessage += "Pastikan server sudah running (npm start).";
    } else {
      errorMessage += error.message;
    }

    ebookStatus.innerHTML = `<div class="text-red-600">${errorMessage}</div>`;

    generateEbookBtn.disabled = false;
    generateEbookBtn.innerHTML = "📚 Generate E-book";

    setTimeout(() => {
      ebookStatus.classList.add("hidden");
    }, 5000);
  }
});

function generateHTMLEbook(summary, includeOriginal) {
  const title = `${currentMatkul} - Sesi ${currentSesi}`;
  const date = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <style>
        :root {
            --bg-color: #ffffff;
            --text-color: #1a202c;
            --secondary-color: #4a5568;
            --accent-color: #3182ce;
            --border-color: #e2e8f0;
            --search-highlight: #fef3c7;
        }
        
        [data-theme="dark"] {
            --bg-color: #1a202c;
            --text-color: #e2e8f0;
            --secondary-color: #cbd5e0;
            --accent-color: #63b3ed;
            --border-color: #2d3748;
            --search-highlight: #92400e;
        }
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.8;
            color: var(--text-color);
            background: var(--bg-color);
            padding: 20px;
            max-width: 800px;
            margin: 0 auto;
            transition: all 0.3s ease;
        }
        
        .header {
            text-align: center;
            padding: 40px 20px;
            border-bottom: 2px solid var(--border-color);
            margin-bottom: 30px;
        }
        
        .header h1 {
            font-size: 2em;
            margin-bottom: 10px;
            color: var(--accent-color);
        }
        
        .header .meta {
            color: var(--secondary-color);
            font-size: 0.9em;
        }
        
        .controls {
            position: fixed;
            top: 20px;
            right: 20px;
            display: flex;
            gap: 10px;
            z-index: 1000;
        }
        
        .btn {
            padding: 8px 16px;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
            background: var(--accent-color);
            color: white;
            transition: all 0.3s;
        }
        
        .btn:hover {
            opacity: 0.8;
        }
        
        .search-container {
            position: sticky;
            top: 0;
            background: var(--bg-color);
            padding: 15px 0;
            margin-bottom: 20px;
            border-bottom: 2px solid var(--border-color);
            z-index: 100;
        }
        
        .search-box {
            display: flex;
            gap: 10px;
            align-items: center;
        }
        
        .search-input {
            flex: 1;
            padding: 10px 15px;
            border: 2px solid var(--border-color);
            border-radius: 6px;
            font-size: 14px;
            background: var(--bg-color);
            color: var(--text-color);
        }
        
        .search-input:focus {
            outline: none;
            border-color: var(--accent-color);
        }
        
        .search-stats {
            font-size: 12px;
            color: var(--secondary-color);
            margin-top: 5px;
        }
        
        .toc {
            background: var(--border-color);
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
        }
        
        .toc h2 {
            margin-bottom: 15px;
            color: var(--accent-color);
        }
        
        .toc ul {
            list-style: none;
        }
        
        .toc li {
            margin-bottom: 8px;
        }
        
        .toc a {
            color: var(--text-color);
            text-decoration: none;
            transition: color 0.3s;
        }
        
        .toc a:hover {
            color: var(--accent-color);
        }
        
        .content {
            padding: 20px 0;
        }
        
        .content h2, .content h3 {
            margin-top: 30px;
            margin-bottom: 15px;
            color: var(--accent-color);
            scroll-margin-top: 100px;
        }
        
        .content p {
            margin-bottom: 15px;
        }
        
        .content ul, .content ol {
            margin-left: 20px;
            margin-bottom: 15px;
        }
        
        .content li {
            margin-bottom: 8px;
        }
        
        .content pre {
            background: var(--border-color);
            padding: 15px;
            border-radius: 6px;
            overflow-x: auto;
            margin-bottom: 15px;
            font-size: 0.9em;
        }
        
        .content code {
            background: var(--border-color);
            padding: 2px 6px;
            border-radius: 3px;
            font-size: 0.9em;
        }
        
        .section {
            margin-bottom: 40px;
            padding-bottom: 20px;
            border-bottom: 1px solid var(--border-color);
        }
        
        .original-material {
            background: var(--border-color);
            padding: 20px;
            border-radius: 8px;
            margin-top: 30px;
        }
        
        .highlight {
            background-color: var(--search-highlight);
            padding: 2px 4px;
            border-radius: 2px;
        }
        
        .nav-buttons {
            position: fixed;
            bottom: 20px;
            right: 20px;
            display: flex;
            gap: 10px;
        }
        
        .nav-btn {
            padding: 10px 15px;
            background: var(--accent-color);
            color: white;
            border: none;
            border-radius: 50%;
            cursor: pointer;
            font-size: 18px;
            transition: all 0.3s;
        }
        
        .nav-btn:hover {
            transform: scale(1.1);
        }
        
        @media print {
            .controls, .search-container, .nav-buttons { display: none; }
            body { max-width: 100%; }
        }
        
        @media (max-width: 600px) {
            body { padding: 10px; }
            .header { padding: 20px 10px; }
            .controls { 
                position: static; 
                margin-bottom: 20px;
                flex-wrap: wrap;
            }
        }
    </style>
</head>
<body>
    <div class="controls">
        <button class="btn" onclick="toggleTheme()">🌓 Theme</button>
        <button class="btn" onclick="toggleSearch()">🔍 Search</button>
        <button class="btn" onclick="window.print()">🖨️ Print</button>
        <button class="btn" onclick="goToLibrary()">📚 Library</button>
    </div>
    
    <div class="header">
        <h1>${escapeHtml(currentMatkul)}</h1>
        <div class="meta">Sesi ${currentSesi} • ${date}</div>
    </div>
    
    <div class="search-container" id="searchContainer" style="display: none;">
        <div class="search-box">
            <input type="text" class="search-input" id="searchInput" placeholder="Cari dalam e-book...">
            <button class="btn" onclick="clearSearch()">✕ Clear</button>
        </div>
        <div class="search-stats" id="searchStats"></div>
    </div>
    
    <div class="toc">
        <h2>📑 Daftar Isi</h2>
        <ul id="tocList"></ul>
    </div>
    
    <div class="content" id="mainContent">
        <div class="section">
            ${formatContent(summary)}
        </div>
        
        ${
          includeOriginal && extractedText
            ? `
        <div class="original-material" id="original-material">
            <h2>📄 Materi Asli</h2>
            <pre>${escapeHtml(extractedText)}</pre>
        </div>
        `
            : ""
        }
    </div>
    
    <div class="nav-buttons">
        <button class="nav-btn" onclick="scrollToTop()" title="Ke atas">↑</button>
        <button class="nav-btn" onclick="scrollToBottom()" title="Ke bawah">↓</button>
    </div>
    
    <script>
        // Theme Management
        function toggleTheme() {
            const html = document.documentElement;
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        }
        
        // Load saved theme
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        // Search Functionality
        let searchResults = [];
        let currentSearchIndex = 0;
        
        function toggleSearch() {
            const container = document.getElementById('searchContainer');
            const input = document.getElementById('searchInput');
            
            if (container.style.display === 'none') {
                container.style.display = 'block';
                input.focus();
            } else {
                container.style.display = 'none';
                clearSearch();
            }
        }
        
        document.getElementById('searchInput')?.addEventListener('input', function(e) {
            const query = e.target.value.trim();
            if (query.length > 0) {
                performSearch(query);
            } else {
                clearSearch();
            }
        });
        
        function performSearch(query) {
            clearHighlights();
            searchResults = [];
            
            const content = document.getElementById('mainContent');
            const text = content.innerText;
            const regex = new RegExp(query, 'gi');
            const matches = text.match(regex);
            
            if (matches) {
                highlightText(content, query);
                document.getElementById('searchStats').textContent =
                    'Ditemukan ' + matches.length + ' hasil untuk "' + query + '"';

                // Scroll to first result
                const firstHighlight = document.querySelector('.highlight');
                if (firstHighlight) {
                    firstHighlight.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            } else {
                document.getElementById('searchStats').textContent =
                    'Tidak ada hasil untuk "' + query + '"';
            }
        }
        
        function highlightText(element, query) {
            const regex = new RegExp('(' + escapeRegex(query) + ')', 'gi');
            
            function highlightNode(node) {
                if (node.nodeType === 3) { // Text node
                    const text = node.textContent;
                    if (regex.test(text)) {
                        const span = document.createElement('span');
                        span.innerHTML = text.replace(regex, '<mark class="highlight">$1</mark>');
                        node.parentNode.replaceChild(span, node);
                    }
                } else if (node.nodeType === 1 && node.childNodes && 
                          !['SCRIPT', 'STYLE', 'MARK'].includes(node.tagName)) {
                    Array.from(node.childNodes).forEach(highlightNode);
                }
            }
            
            highlightNode(element);
        }
        
        function escapeRegex(str) {
            return str.replace(/[].*+?^{$}()|\\[\\\\]/g, '\\\\$&');
        }
        
        function clearSearch() {
            clearHighlights();
            document.getElementById('searchInput').value = '';
            document.getElementById('searchStats').textContent = '';
        }
        
        function clearHighlights() {
            document.querySelectorAll('.highlight').forEach(mark => {
                const parent = mark.parentNode;
                parent.replaceChild(document.createTextNode(mark.textContent), mark);
                parent.normalize();
            });
        }
        
        // Table of Contents Generation
        function generateTOC() {
            const content = document.getElementById('mainContent');
            const headings = content.querySelectorAll('h2, h3');
            const tocList = document.getElementById('tocList');
            
            headings.forEach((heading, index) => {
                // Add ID to heading for anchor
                const id = 'section-' + index;
                heading.id = id;

                // Create TOC item
                const li = document.createElement('li');
                const a = document.createElement('a');
                a.href = '#' + id;
                a.textContent = heading.textContent;
                a.style.paddingLeft = heading.tagName === 'H3' ? '20px' : '0';

                a.addEventListener('click', (e) => {
                    e.preventDefault();
                    heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    history.pushState(null, '', '#' + id);
                });
                
                li.appendChild(a);
                tocList.appendChild(li);
            });
        }
        
        // Navigation
        function scrollToTop() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        
        function scrollToBottom() {
            window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        }
        
        function goToLibrary() {
            // Go back to main app library tab
            if (window.opener && !window.opener.closed) {
                window.opener.switchTab('library');
                window.close();
            } else {
                window.location.href = '../index-new.html#library';
            }
        }
        
        // Handle URL hash on load
        window.addEventListener('load', () => {
            generateTOC();
            
            if (window.location.hash) {
                const target = document.querySelector(window.location.hash);
                if (target) {
                    setTimeout(() => {
                        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 100);
                }
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + F for search
            if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
                e.preventDefault();
                toggleSearch();
            }
            
            // Escape to close search
            if (e.key === 'Escape') {
                document.getElementById('searchContainer').style.display = 'none';
                clearSearch();
            }
            
            // Ctrl/Cmd + K for dark mode
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                toggleTheme();
            }
        });
    </script>
</body>
</html>`;
}

async function saveEbookToProject(content, format) {
  const matkulFolder = sanitizeFilename(currentMatkul);
  const sesiPadded = String(currentSesi).padStart(2, "0");
  const filename = `Sesi_${sesiPadded}.${format}`;
  const relativePath = `ebooks/${matkulFolder}/${filename}`;

  // Note: Browser cannot directly write files to disk for security reasons
  // This function simulates the save by creating a download
  // In a real server environment, this would make an API call to save the file

  // For now, we'll use a workaround with localStorage and provide instructions
  const blob =
    content instanceof Blob
      ? content
      : new Blob([content], {
          type: format === "html" ? "text/html" : "application/epub+zip",
        });

  // Create download link
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;

  // Show notification with instructions
  showSaveNotification(matkulFolder, filename, relativePath);

  // Trigger download
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  // Clean up
  setTimeout(() => URL.revokeObjectURL(url), 100);

  return relativePath;
}

function showSaveNotification(matkulFolder, filename, relativePath) {
  const notification = document.createElement("div");
  notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: #3182ce;
        color: white;
        padding: 20px;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 10000;
        max-width: 400px;
    `;

  notification.innerHTML = `
        <div style="font-weight: bold; margin-bottom: 10px;">📥 E-book Downloaded</div>
        <div style="font-size: 14px; margin-bottom: 10px;">
            Save ke: <code style="background: rgba(255,255,255,0.2); padding: 2px 6px; border-radius: 3px;">ebooks/${matkulFolder}/${filename}</code>
        </div>
        <div style="font-size: 12px; opacity: 0.9;">
            Kemudian commit ke GitHub untuk muncul di Library
        </div>
        <button onclick="this.parentElement.remove()" style="
            margin-top: 10px;
            background: white;
            color: #3182ce;
            border: none;
            padding: 6px 12px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 12px;
        ">OK</button>
    `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 10000);
}

function formatContent(text) {
  // Convert markdown-like formatting to HTML
  let html = text
    .split("\n")
    .map((line) => {
      line = line.trim();
      if (!line) return "<br>";

      // Headers
      if (line.startsWith("###")) {
        return `<h3>${escapeHtml(line.replace(/^###\s*/, ""))}</h3>`;
      }
      if (line.startsWith("##")) {
        return `<h2>${escapeHtml(line.replace(/^##\s*/, ""))}</h2>`;
      }
      if (line.startsWith("#")) {
        return `<h1>${escapeHtml(line.replace(/^#\s*/, ""))}</h1>`;
      }

      // Lists
      if (line.startsWith("• ") || line.startsWith("- ")) {
        return `<li>${escapeHtml(line.substring(2))}</li>`;
      }

      // Code blocks
      if (line.startsWith("```")) {
        return line.includes("```") ? "<pre><code>" : "</code></pre>";
      }

      // Regular paragraphs
      return `<p>${escapeHtml(line)}</p>`;
    })
    .join("\n");

  // Wrap consecutive <li> in <ul>
  html = html.replace(/(<li>.*<\/li>\n?)+/g, (match) => `<ul>${match}</ul>`);

  return html;
}

async function generateEPUB(summary, includeOriginal) {
  const zip = new JSZip();

  // Add mimetype
  zip.file("mimetype", "application/epub+zip", { compression: "STORE" });

  // Add META-INF
  zip.folder("META-INF").file(
    "container.xml",
    `<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
    <rootfiles>
        <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
    </rootfiles>
</container>`
  );

  // Add OEBPS folder
  const oebps = zip.folder("OEBPS");

  // Add content.opf
  const bookId = `urn:uuid:${generateUUID()}`;
  oebps.file(
    "content.opf",
    `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="BookId">
    <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
        <dc:title>${escapeHtml(currentMatkul)} - Sesi ${currentSesi}</dc:title>
        <dc:language>id</dc:language>
        <dc:identifier id="BookId">${bookId}</dc:identifier>
        <meta property="dcterms:modified">${
          new Date().toISOString().split(".")[0]
        }Z</meta>
    </metadata>
    <manifest>
        <item id="toc" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
        <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
        <item id="chapter1" href="chapter1.xhtml" media-type="application/xhtml+xml"/>
    </manifest>
    <spine toc="toc">
        <itemref idref="chapter1"/>
    </spine>
</package>`
  );

  // Add toc.ncx
  oebps.file(
    "toc.ncx",
    `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
    <head>
        <meta name="dtb:uid" content="${bookId}"/>
    </head>
    <docTitle>
        <text>${escapeHtml(currentMatkul)} - Sesi ${currentSesi}</text>
    </docTitle>
    <navMap>
        <navPoint id="chapter1">
            <navLabel><text>Ringkasan</text></navLabel>
            <content src="chapter1.xhtml"/>
        </navPoint>
    </navMap>
</ncx>`
  );

  // Add nav.xhtml
  oebps.file(
    "nav.xhtml",
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
<head>
    <title>Navigation</title>
</head>
<body>
    <nav epub:type="toc">
        <ol>
            <li><a href="chapter1.xhtml">Ringkasan</a></li>
        </ol>
    </nav>
</body>
</html>`
  );

  // Add chapter1.xhtml
  const chapterContent = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
    <title>${escapeHtml(currentMatkul)} - Sesi ${currentSesi}</title>
    <style>
        body { font-family: sans-serif; line-height: 1.6; padding: 20px; }
        h1, h2, h3 { color: #2c5aa0; margin-top: 1.5em; }
        pre { background: #f5f5f5; padding: 10px; border-radius: 4px; overflow-x: auto; }
        code { background: #f5f5f5; padding: 2px 4px; border-radius: 2px; }
    </style>
</head>
<body>
    <h1>${escapeHtml(currentMatkul)}</h1>
    <p><em>Sesi ${currentSesi}</em></p>
    ${formatContent(summary)}
    ${
      includeOriginal && extractedText
        ? `
    <hr/>
    <h2>Materi Asli</h2>
    <pre>${escapeHtml(extractedText)}</pre>
    `
        : ""
    }
</body>
</html>`;

  oebps.file("chapter1.xhtml", chapterContent);

  // Generate EPUB
  const blob = await zip.generateAsync({
    type: "blob",
    mimeType: "application/epub+zip",
  });
  return blob;
}

function generateUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

async function saveToLibrary_func(ebookPath, format) {
  // Load existing catalog
  try {
    const response = await fetch("ebooks/catalog.json");
    if (response.ok) {
      catalog = await response.json();
    }
  } catch (e) {
    // Catalog doesn't exist yet, use empty one
    catalog = {
      ebooks: [],
      version: "2.0",
      lastUpdated: new Date().toISOString(),
    };
  }

  // Create new entry
  const entry = {
    id: `${sanitizeFilename(currentMatkul)}-sesi${currentSesi}`,
    matkul: currentMatkul,
    sesi: parseInt(currentSesi),
    title: `Sesi ${currentSesi}`,
    format: format,
    path: ebookPath,
    created: new Date().toISOString(),
  };

  // Update catalog
  const existingIndex = catalog.ebooks.findIndex((e) => e.id === entry.id);
  if (existingIndex >= 0) {
    catalog.ebooks[existingIndex] = entry;
  } else {
    catalog.ebooks.push(entry);
  }

  // Update lastUpdated
  catalog.lastUpdated = new Date().toISOString();

  // Save catalog - download for user to place in ebooks folder
  const catalogJson = JSON.stringify(catalog, null, 2);
  const blob = new Blob([catalogJson], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "catalog.json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  console.log(
    "Catalog updated. Remember to place catalog.json in ebooks/ folder!"
  );

  // Show instructions
  showCatalogNotification();
}

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  downloadBlob(blob, filename);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function sanitizeFilename(name) {
  return name.replace(/[^a-z0-9]/gi, "_").toLowerCase();
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Library Management
async function loadLibrary() {
  const libraryContent = document.getElementById("library-content");
  const emptyLibrary = document.getElementById("empty-library");
  const libraryStats = document.getElementById("library-stats");

  try {
    // Fetch catalog from API
    const response = await fetch(`${API_BASE_URL}/api/catalog`);

    if (!response.ok) {
      throw new Error("Failed to fetch catalog");
    }

    catalog = await response.json();

    if (catalog.ebooks.length === 0) {
      libraryContent.innerHTML = "";
      emptyLibrary.classList.remove("hidden");
      libraryStats.innerHTML = "No e-books yet. Create your first one!";
      return;
    }

    emptyLibrary.classList.add("hidden");
    displayLibrary(catalog.ebooks);
    updateLibraryStats();
  } catch (e) {
    console.error("Error loading library:", e);
    emptyLibrary.classList.remove("hidden");
    libraryContent.innerHTML = "";
    libraryStats.innerHTML = `
            <span class="text-red-600">
                Failed to load library. Make sure server is running (npm start).
            </span>
        `;
  }
}

function displayLibrary(ebooks) {
  const libraryContent = document.getElementById("library-content");
  const searchTerm =
    document.getElementById("search-input")?.value.toLowerCase().trim() || "";

  // Group by matkul
  const grouped = {};
  ebooks.forEach((ebook) => {
    if (!grouped[ebook.matkul]) {
      grouped[ebook.matkul] = [];
    }
    grouped[ebook.matkul].push(ebook);
  });

  // Sort sesi within each matkul
  Object.keys(grouped).forEach((matkul) => {
    grouped[matkul].sort((a, b) => a.sesi - b.sesi);
  });

  // Build HTML
  let html = "";
  Object.keys(grouped)
    .sort()
    .forEach((matkul) => {
      // Highlight matkul name if it matches search
      let matkulDisplay = escapeHtml(matkul);
      if (searchTerm && matkul.toLowerCase().includes(searchTerm)) {
        const regex = new RegExp(`(${escapeRegex(searchTerm)})`, "gi");
        matkulDisplay = matkulDisplay.replace(
          regex,
          '<mark class="bg-yellow-200">$1</mark>'
        );
      }

      html += `
        <div class="bg-white rounded-lg shadow-md p-6">
            <h3 class="text-xl font-bold text-gray-800 mb-4">📚 ${matkulDisplay} <span class="text-sm font-normal text-gray-500">(${grouped[matkul].length} sesi)</span></h3>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        `;

      grouped[matkul].forEach((ebook) => {
        const date = new Date(ebook.created).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });

        // Highlight if sesi matches search
        let sesiDisplay = `Sesi ${ebook.sesi}`;
        if (searchTerm && ebook.sesi.toString().includes(searchTerm)) {
          sesiDisplay = `<mark class="bg-yellow-200">Sesi ${ebook.sesi}</mark>`;
        }

        html += `
            <div class="ebook-card border border-gray-200 rounded-lg p-4 hover:shadow-lg cursor-pointer transition-all"
                 onclick="openEbook('${ebook.path}')">
                <div class="text-3xl mb-2">📖</div>
                <div class="font-semibold text-gray-800">${sesiDisplay}</div>
                <div class="text-sm text-gray-600">${
                  ebook.title || "Ringkasan"
                }</div>
                <div class="text-xs text-gray-500 mt-2">${date}</div>
                <div class="mt-2 flex gap-1">
                    <span class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">${ebook.format.toUpperCase()}</span>
                    ${
                      searchTerm
                        ? '<span class="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Match</span>'
                        : ""
                    }
                </div>
            </div>
            `;
      });

      html += `
            </div>
        </div>
        `;
    });

  libraryContent.innerHTML = html;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function updateLibraryStats() {
  const libraryStats = document.getElementById("library-stats");
  const filterMatkul = document.getElementById("filter-matkul");

  // Update stats
  const totalBooks = catalog.ebooks.length;
  const matkuls = [...new Set(catalog.ebooks.map((e) => e.matkul))];
  libraryStats.innerHTML = `📚 ${totalBooks} e-books | ${matkuls.length} mata kuliah`;

  // Update filter dropdown
  filterMatkul.innerHTML = '<option value="">All Mata Kuliah</option>';
  matkuls.forEach((matkul) => {
    filterMatkul.innerHTML += `<option value="${escapeHtml(
      matkul
    )}">${escapeHtml(matkul)}</option>`;
  });
}

function openEbook(path) {
  window.open(path, "_blank");
}

window.openEbook = openEbook;

// Search and Filter
document
  .getElementById("search-input")
  ?.addEventListener("input", debounce(filterLibrary, 300));
document
  .getElementById("filter-matkul")
  ?.addEventListener("change", filterLibrary);
document.getElementById("sort-by")?.addEventListener("change", filterLibrary);
document
  .getElementById("clear-search-btn")
  ?.addEventListener("click", clearLibrarySearch);

// Debounce function for search input
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function clearLibrarySearch() {
  document.getElementById("search-input").value = "";
  document.getElementById("filter-matkul").value = "";
  document.getElementById("sort-by").value = "date-desc";
  document.getElementById("clear-search-btn").classList.add("hidden");
  document.getElementById("search-results-count").classList.add("hidden");
  filterLibrary();
}

window.clearLibrarySearch = clearLibrarySearch;

function filterLibrary() {
  const searchTerm = document
    .getElementById("search-input")
    .value.toLowerCase()
    .trim();
  const filterMatkul = document.getElementById("filter-matkul").value;
  const sortBy = document.getElementById("sort-by").value;
  const clearBtn = document.getElementById("clear-search-btn");
  const resultsCount = document.getElementById("search-results-count");
  const noResults = document.getElementById("no-search-results");
  const libraryContent = document.getElementById("library-content");

  // Show/hide clear button
  if (searchTerm || filterMatkul) {
    clearBtn.classList.remove("hidden");
  } else {
    clearBtn.classList.add("hidden");
  }

  let filtered = catalog.ebooks.filter((ebook) => {
    const matchesSearch =
      !searchTerm ||
      ebook.matkul.toLowerCase().includes(searchTerm) ||
      (ebook.title && ebook.title.toLowerCase().includes(searchTerm)) ||
      ebook.sesi.toString().includes(searchTerm) ||
      `sesi ${ebook.sesi}`.includes(searchTerm);

    const matchesMatkul = !filterMatkul || ebook.matkul === filterMatkul;

    return matchesSearch && matchesMatkul;
  });

  // Sort
  filtered.sort((a, b) => {
    switch (sortBy) {
      case "date-desc":
        return new Date(b.created) - new Date(a.created);
      case "date-asc":
        return new Date(a.created) - new Date(b.created);
      case "name-asc":
        return a.matkul.localeCompare(b.matkul) || a.sesi - b.sesi;
      case "sesi-asc":
        return a.matkul.localeCompare(b.matkul) || a.sesi - b.sesi;
      default:
        return 0;
    }
  });

  // Show results count
  if (searchTerm || filterMatkul) {
    resultsCount.classList.remove("hidden");
    resultsCount.innerHTML = `
            <span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                ${filtered.length} result${
      filtered.length !== 1 ? "s" : ""
    } found
            </span>
        `;
  } else {
    resultsCount.classList.add("hidden");
  }

  // Display results or no results message
  if (filtered.length === 0) {
    libraryContent.classList.add("hidden");
    noResults.classList.remove("hidden");
  } else {
    libraryContent.classList.remove("hidden");
    noResults.classList.add("hidden");
    displayLibrary(filtered);
  }
}

function showCatalogNotification() {
  const notification = document.createElement("div");
  notification.style.cssText = `
        position: fixed;
        top: 140px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 20px;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 10000;
        max-width: 400px;
    `;

  notification.innerHTML = `
        <div style="font-weight: bold; margin-bottom: 10px;">📥 catalog.json Downloaded</div>
        <div style="font-size: 14px; margin-bottom: 10px;">
            Replace file <code style="background: rgba(255,255,255,0.2); padding: 2px 6px; border-radius: 3px;">ebooks/catalog.json</code>
        </div>
        <div style="font-size: 12px; opacity: 0.9;">
            Kemudian commit ke GitHub
        </div>
        <button onclick="this.parentElement.remove()" style="
            margin-top: 10px;
            background: white;
            color: #10b981;
            border: none;
            padding: 6px 12px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 12px;
        ">OK</button>
    `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 10000);
}

// Initialize
updateExtractButton();
