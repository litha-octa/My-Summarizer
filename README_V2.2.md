# 📚 Study Material Manager v2.2

> **NEW:** Auto-save e-books! No more manual downloads! 🎉

## ⚡ Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Server

**Windows:**
```bash
START.bat
```

**Mac/Linux:**
```bash
chmod +x START.sh
./START.sh
```

**Or manually:**
```bash
npm start
```

### 3. Open Browser

```
http://localhost:3000/index-new.html
```

**DONE!** 🚀

---

## 🎯 How It Works

### Create E-book:

1. Upload PDF
2. Extract text
3. Get Claude summary
4. Generate e-book
5. **✨ Automatically saved to `ebooks/[matkul]/`**
6. **✨ Appears in Library instantly!**

### No More:
- ❌ Manual downloads
- ❌ File organization
- ❌ Catalog editing

### Just:
- ✅ Create & read!

---

## 📁 File Structure

```
project/
├── server.js           ← Node.js server
├── package.json        ← Dependencies
├── index-new.html      ← Main app
├── app-new.js          ← Logic
├── START.bat/sh        ← Easy launcher
├── ebooks/             ← Auto-saved e-books
│   ├── catalog.json    ← Auto-updated
│   └── [matkul]/
│       └── Sesi_XX.html
└── node_modules/       ← npm packages
```

---

## 🐛 Troubleshooting

### Server won't start?

```bash
# Install dependencies
npm install

# Try again
npm start
```

### "Failed to fetch" error?

**Make sure server is running!**

```bash
npm start
```

### Port 3000 already in use?

Change port in `server.js`:
```javascript
const PORT = 8080; // Or any free port
```

---

## 📖 Documentation

- **[SETUP_GUIDE_V2.2.md](SETUP_GUIDE_V2.2.md)** - Complete setup guide
- **[README_V2.md](README_V2.md)** - Full documentation
- **[QUICK_START_V2.md](QUICK_START_V2.md)** - Quick start guide

---

## 🆚 Comparison

| Feature | v2.1 (Manual) | v2.2 (Auto) |
|---------|---------------|-------------|
| E-book Generation | ✅ | ✅ |
| Auto-save | ❌ | ✅ |
| Manual download | ✅ | ❌ |
| Manual file move | ✅ | ❌ |
| Auto catalog update | ❌ | ✅ |
| Library auto-refresh | ❌ | ✅ |
| Time per e-book | 10 min | 30 sec |

---

## ✅ Requirements

- Node.js v14+
- npm
- Modern browser

---

## 🚀 Features

- ✅ PDF text extraction
- ✅ AI summary integration
- ✅ Auto-save e-books
- ✅ Auto-update catalog
- ✅ Library management
- ✅ Search & filter
- ✅ Dark mode
- ✅ Mobile responsive
- ✅ GitHub ready

---

## 📝 License

MIT

---

**Made with ❤️ for efficient studying**

Version 2.2 - Server-Based Auto-Save  
November 2024
