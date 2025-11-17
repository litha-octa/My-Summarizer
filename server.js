const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Serve static files
app.use(express.static(__dirname));

// Ensure ebooks directory exists
const ebooksDir = path.join(__dirname, 'ebooks');
if (!fs.existsSync(ebooksDir)) {
    fs.mkdirSync(ebooksDir, { recursive: true });
}

// Ensure catalog.json exists
const catalogPath = path.join(ebooksDir, 'catalog.json');
if (!fs.existsSync(catalogPath)) {
    const initialCatalog = {
        ebooks: [],
        version: "2.2",
        lastUpdated: new Date().toISOString()
    };
    fs.writeFileSync(catalogPath, JSON.stringify(initialCatalog, null, 2));
}

// API Routes

/**
 * POST /api/save-ebook
 * Save e-book HTML to appropriate folder
 */
app.post('/api/save-ebook', (req, res) => {
    try {
        const { content, matkul, sesi, format, includeInCatalog } = req.body;

        if (!content || !matkul || !sesi) {
            return res.status(400).json({ 
                success: false, 
                error: 'Missing required fields: content, matkul, sesi' 
            });
        }

        // Sanitize matkul name for folder
        const matkulFolder = matkul.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const sesiPadded = String(sesi).padStart(2, '0');
        const filename = `Sesi_${sesiPadded}.${format || 'html'}`;

        // Create mata kuliah folder if not exists
        const matkulPath = path.join(ebooksDir, matkulFolder);
        if (!fs.existsSync(matkulPath)) {
            fs.mkdirSync(matkulPath, { recursive: true });
        }

        // Save e-book file
        const filePath = path.join(matkulPath, filename);
        fs.writeFileSync(filePath, content, 'utf8');

        // Relative path for catalog
        const relativePath = `ebooks/${matkulFolder}/${filename}`;

        // Update catalog if requested
        if (includeInCatalog) {
            updateCatalog({
                id: `${matkulFolder}-sesi${sesi}`,
                matkul: matkul,
                sesi: parseInt(sesi),
                title: `Sesi ${sesi}`,
                format: format || 'html',
                path: relativePath,
                created: new Date().toISOString()
            });
        }

        res.json({
            success: true,
            path: relativePath,
            message: 'E-book saved successfully!'
        });

    } catch (error) {
        console.error('Error saving e-book:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/catalog
 * Get catalog.json
 */
app.get('/api/catalog', (req, res) => {
    try {
        const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
        res.json(catalog);
    } catch (error) {
        console.error('Error reading catalog:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/ebooks
 * List all e-books
 */
app.get('/api/ebooks', (req, res) => {
    try {
        const ebooks = [];
        
        // Read all folders in ebooks directory
        const folders = fs.readdirSync(ebooksDir).filter(file => {
            const filePath = path.join(ebooksDir, file);
            return fs.statSync(filePath).isDirectory();
        });

        // Read files in each folder
        folders.forEach(folder => {
            const folderPath = path.join(ebooksDir, folder);
            const files = fs.readdirSync(folderPath).filter(file => 
                file.endsWith('.html') || file.endsWith('.epub')
            );

            files.forEach(file => {
                ebooks.push({
                    folder: folder,
                    filename: file,
                    path: `ebooks/${folder}/${file}`
                });
            });
        });

        res.json({
            success: true,
            ebooks: ebooks
        });

    } catch (error) {
        console.error('Error listing e-books:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * DELETE /api/ebook
 * Delete an e-book
 */
app.delete('/api/ebook', (req, res) => {
    try {
        const { path: ebookPath } = req.body;

        if (!ebookPath) {
            return res.status(400).json({
                success: false,
                error: 'Missing ebook path'
            });
        }

        const fullPath = path.join(__dirname, ebookPath);
        
        if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
            
            // Remove from catalog
            removeFromCatalog(ebookPath);
            
            res.json({
                success: true,
                message: 'E-book deleted successfully'
            });
        } else {
            res.status(404).json({
                success: false,
                error: 'E-book not found'
            });
        }

    } catch (error) {
        console.error('Error deleting e-book:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Helper Functions

function updateCatalog(newEntry) {
    try {
        const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
        
        // Check if entry already exists
        const existingIndex = catalog.ebooks.findIndex(e => e.id === newEntry.id);
        
        if (existingIndex >= 0) {
            // Update existing
            catalog.ebooks[existingIndex] = newEntry;
        } else {
            // Add new
            catalog.ebooks.push(newEntry);
        }
        
        // Update timestamp
        catalog.lastUpdated = new Date().toISOString();
        
        // Save catalog
        fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2));
        
        console.log(`✓ Catalog updated: ${newEntry.matkul} - Sesi ${newEntry.sesi}`);
        
    } catch (error) {
        console.error('Error updating catalog:', error);
    }
}

function removeFromCatalog(ebookPath) {
    try {
        const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
        
        catalog.ebooks = catalog.ebooks.filter(e => e.path !== ebookPath);
        catalog.lastUpdated = new Date().toISOString();
        
        fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2));
        
        console.log(`✓ Removed from catalog: ${ebookPath}`);
        
    } catch (error) {
        console.error('Error removing from catalog:', error);
    }
}

// Start server
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   📚  Study Material Manager Server                       ║
║                                                           ║
║   ✓ Server running on http://localhost:${PORT}             ║
║   ✓ Open http://localhost:${PORT}/index-new.html           ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
    `);
});

// Handle shutdown gracefully
process.on('SIGINT', () => {
    console.log('\n\n✓ Server shutting down gracefully...');
    process.exit(0);
});
