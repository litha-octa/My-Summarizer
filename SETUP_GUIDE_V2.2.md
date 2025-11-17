# 🚀 SETUP GUIDE - Server-Based Auto-Save (v2.2)

## 🎉 What's New

**NO MORE MANUAL DOWNLOADS!**

- ✅ E-books auto-saved to correct folder
- ✅ catalog.json auto-updated
- ✅ Library shows e-books instantly
- ✅ Zero manual file management
- ✅ Professional workflow

---

## 📋 Prerequisites

### Required:
- **Node.js** (v14 or higher)
- **npm** (comes with Node.js)

### Check if installed:
```bash
node --version
npm --version
```

### Don't have Node.js?

**Windows:**
1. Download: https://nodejs.org/
2. Install LTS version
3. Restart terminal

**Mac:**
```bash
brew install node
```

**Linux:**
```bash
sudo apt install nodejs npm
```

---

## ⚡ Quick Start (5 Minutes)

### 1. Extract Files

```
study-materials/
├── server.js           ← Node.js server
├── package.json        ← Dependencies
├── index-new.html      ← Main app
├── app-new.js          ← Updated with API calls
├── ebooks/             ← E-books folder (auto-created)
│   └── catalog.json
└── ...
```

### 2. Install Dependencies

```bash
cd study-materials
npm install
```

This will install:
- express (web server)
- cors (API access)
- body-parser (handle requests)

### 3. Start Server

```bash
npm start
```

You'll see:
```
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   📚  Study Material Manager Server                       ║
║                                                           ║
║   ✓ Server running on http://localhost:3000              ║
║   ✓ Open http://localhost:3000/index-new.html            ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
```

### 4. Open in Browser

```
http://localhost:3000/index-new.html
```

**DONE! You're ready to create e-books!** 🎉

---

## 📖 How to Use

### Creating E-book (Now Even Easier!):

**Tab: Create New**

1. **Upload PDF**
   - Fill mata kuliah & sesi
   - Upload file
   - Click "Extract Text"

2. **Get Summary**
   - Copy extracted text
   - Paste to Claude
   - Get summary

3. **Generate E-book**
   - Paste summary
   - ☑️ Check "Simpan ke Library"
   - Click "Generate E-book"
   
4. **✨ MAGIC HAPPENS:**
   ```
   ✓ E-book created
   ✓ Saved to: ebooks/algoritma_pemrograman/Sesi_05.html
   ✓ Catalog updated automatically
   ✓ Library tab shows it immediately
   ```

5. **View in Library**
   - Auto-switches to Library tab
   - E-book already there!
   - Click to open & read

**Total time: 5 minutes**  
**Manual steps: ZERO!** 🚀

---

## 🔄 Workflow Comparison

### OLD (v2.1 - Manual):

```
Generate → Download → Create folder → Move file → 
Replace catalog → Commit → Refresh → See in library

Steps: 7
Time: 10 minutes
Manual: 100%
```

### NEW (v2.2 - Auto):

```
Generate → ✓ Done!

Steps: 1
Time: 30 seconds
Manual: 0%
Automation: 100%! 🎉
```

---

## 🗂️ File Structure

### After Creating E-books:

```
study-materials/
├── server.js
├── package.json
├── index-new.html
├── app-new.js
├── node_modules/         ← npm packages (auto-created)
├── ebooks/
│   ├── catalog.json      ← Auto-updated!
│   ├── algoritma_pemrograman/
│   │   ├── Sesi_01.html  ← Auto-saved!
│   │   ├── Sesi_02.html
│   │   └── Sesi_05.html
│   ├── basis_data/
│   │   └── Sesi_01.html
│   └── matematika_diskrit/
│       └── Sesi_03.html
└── ...
```

**Everything automatic!** No manual file management needed!

---

## 🛠️ Server API Endpoints

### POST /api/save-ebook
Save e-book to server

**Request:**
```json
{
  "content": "<html>...</html>",
  "matkul": "Algoritma Pemrograman",
  "sesi": 5,
  "format": "html",
  "includeInCatalog": true
}
```

**Response:**
```json
{
  "success": true,
  "path": "ebooks/algoritma_pemrograman/Sesi_05.html",
  "message": "E-book saved successfully!"
}
```

### GET /api/catalog
Get catalog.json

**Response:**
```json
{
  "ebooks": [...],
  "version": "2.2",
  "lastUpdated": "2024-11-16T..."
}
```

### GET /api/ebooks
List all e-books

**Response:**
```json
{
  "success": true,
  "ebooks": [
    {
      "folder": "algoritma_pemrograman",
      "filename": "Sesi_05.html",
      "path": "ebooks/algoritma_pemrograman/Sesi_05.html"
    }
  ]
}
```

---

## 💡 Advanced Usage

### Development Mode (Auto-restart on changes):

```bash
npm install -g nodemon
npm run dev
```

Server will auto-restart when you edit server.js!

### Custom Port:

Edit `server.js`:
```javascript
const PORT = 8080; // Change from 3000
```

### CORS Configuration:

Server allows all origins by default. To restrict:

Edit `server.js`:
```javascript
app.use(cors({
  origin: 'http://localhost:3000'
}));
```

---

## 🐛 Troubleshooting

### Server won't start?

**Check:**
1. Node.js installed? `node --version`
2. Dependencies installed? `npm install`
3. Port 3000 free? `lsof -i :3000` (Mac/Linux)

**Solution:**
```bash
# Kill process on port 3000
# Mac/Linux:
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Windows:
netstat -ano | findstr :3000
taskkill /PID [PID_NUMBER] /F
```

### "Failed to fetch" error?

**Problem:** Server not running

**Solution:**
```bash
# Make sure server is running
npm start

# Check in another terminal
curl http://localhost:3000/api/catalog
```

### E-book not saving?

**Check:**
1. Server running? Check terminal
2. Console errors? Press F12
3. Permissions? Check folder write access

**Solution:**
```bash
# Check server logs
# Should see: "✓ Catalog updated: ..."
```

### Library not showing e-books?

**Check:**
1. Server running? 
2. catalog.json exists in ebooks/?
3. Browser console for errors (F12)

**Solution:**
```bash
# Refresh browser
Ctrl + F5

# Check catalog
cat ebooks/catalog.json
```

---

## 🔒 Security Notes

### Local Development:

- Server runs on localhost only
- Not accessible from internet
- Safe for personal use

### Production Deployment:

If you want to deploy:
- Add authentication
- Use environment variables
- Enable HTTPS
- Restrict CORS
- Add rate limiting

---

## 📊 Benefits

### Time Savings:

**Per E-book:**
- OLD: 10 minutes (manual steps)
- NEW: 30 seconds (automatic)
- SAVED: 9.5 minutes! ⚡

**Per Semester (40 e-books):**
- SAVED: 6+ hours!
- That's almost a full day! 🎉

### Quality of Life:

- ✅ No more downloads folder clutter
- ✅ No manual file organization
- ✅ No catalog.json editing
- ✅ No git commit confusion
- ✅ Just create & read!

---

## 🎓 Best Practices

### 1. Keep Server Running

Start server once at beginning of day:
```bash
npm start
# Leave terminal open
```

### 2. Regular Backups

E-books are in `ebooks/` folder. Backup via:
- Git commits
- Cloud storage
- External drive

### 3. Git Integration

```bash
# After creating e-books
git add ebooks/
git commit -m "Add: New e-books from today"
git push
```

### 4. Organization

Use consistent naming:
- "Algoritma Pemrograman" (not "Algo Prog")
- Same name for all sesi
- Auto-grouped in library!

---

## 🚀 Next Steps

### After Setup:

1. ✅ Create first e-book
2. ✅ Check it appears in library
3. ✅ Commit to git
4. ✅ Enjoy automated workflow!

### Optional Enhancements:

- [ ] Deploy to cloud server
- [ ] Add user authentication
- [ ] Implement e-book versioning
- [ ] Add collaborative features
- [ ] Export/import functionality

---

## 📝 Scripts Reference

### package.json scripts:

```json
{
  "scripts": {
    "start": "node server.js",        // Start server
    "dev": "nodemon server.js"        // Auto-restart on changes
  }
}
```

### Usage:

```bash
npm start    # Production
npm run dev  # Development
```

---

## ✅ Checklist

### Initial Setup:
- [ ] Node.js installed
- [ ] Files extracted
- [ ] `npm install` completed
- [ ] Server starts successfully
- [ ] Browser opens app

### First E-book:
- [ ] PDF uploaded
- [ ] Text extracted
- [ ] Summary from Claude
- [ ] E-book generated
- [ ] Appears in library automatically
- [ ] No manual file movement needed!

### Verification:
- [ ] E-book file in `ebooks/[matkul]/`
- [ ] catalog.json updated
- [ ] Library tab shows e-book
- [ ] Can open & read e-book
- [ ] Server logs show success

---

## 🎉 Success!

You now have a **professional, automated e-book management system**!

**No more:**
- ❌ Manual downloads
- ❌ File organization
- ❌ Catalog editing
- ❌ Complex workflows

**Just:**
- ✅ Create
- ✅ Read
- ✅ Study!

---

**Version:** 2.2 - Server-Based Auto-Save  
**Last Updated:** November 2024

Happy studying with zero friction! 📚✨
