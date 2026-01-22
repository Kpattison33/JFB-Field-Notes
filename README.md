# JFB Field Notes - Progressive Web App

A mobile-friendly Progressive Web App (PWA) for recording hydrographic survey field data. Supports both MBES (Multibeam Echo Sounder) and SBES (Single Beam Echo Sounder) survey types.

## Features

### 📱 Mobile-First Design
- Responsive layout optimized for phones and tablets
- Touch-friendly interface with large tap targets
- Works in both portrait and landscape orientations

### 📴 Offline Capability
- Works completely offline after first load
- All data stored locally on your device
- Auto-saves your work as you type

### 💾 Data Management
- Save forms with custom names ("Save As..." feature)
- Load and manage multiple saved field logs
- Export to PDF with Brennan logo for professional reports
- Template system for common configurations

### 📍 Control Points
- Manage reusable control points
- Auto-calculate H and V differences
- Persistent storage between sessions

### 🧮 Auto-Calculations
- Final Elevation Calculator
- Position check difference calculations
- Real-time updates as you type

### 📋 Customizable Dropdowns
- Manage datum, geoid, and unit options
- Add custom values as needed
- Settings persist between sessions

## Installation

### Install on Phone/Tablet

#### iOS (iPhone/iPad)
1. Open Safari and navigate to the app URL
2. Tap the **Share** button (box with arrow)
3. Scroll down and tap **"Add to Home Screen"**
4. Name it "JFB Field Notes" and tap **Add**
5. Open from your home screen - it works like a native app!

#### Android
1. Open Chrome and navigate to the app URL
2. Tap the **menu** (three dots) in the top right
3. Tap **"Add to Home screen"** or **"Install app"**
4. Confirm the installation
5. Open from your home screen

### Deploy to GitHub Pages

1. **Create a GitHub repository**
   ```bash
   # Create new repo on GitHub, then:
   git init
   git add .
   git commit -m "Initial commit - JFB Field Notes PWA"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/jfb-fieldnotes.git
   git push -u origin main
   ```

2. **Enable GitHub Pages**
   - Go to your repository on GitHub
   - Click **Settings** → **Pages**
   - Under "Source", select **main** branch
   - Click **Save**
   - Your app will be live at: `https://YOUR-USERNAME.github.io/jfb-fieldnotes/`

3. **Access from your phone**
   - Open the GitHub Pages URL on your phone
   - Install as described above
   - Use offline anywhere!

## File Structure

```
jfb-fieldnotes-pwa/
├── index.html          # Main application HTML
├── styles.css          # Mobile-friendly styles
├── app.js              # Application logic
├── sw.js               # Service worker for offline
├── manifest.json       # PWA manifest
├── icon-192.png        # App icon (small)
├── icon-512.png        # App icon (large)
├── BrennanLogo.jpg     # Brennan Marine logo
└── README.md           # This file
```

## Usage Guide

### Starting a New Survey

1. Open the app
2. Select the survey type tab (MBES or SBES)
3. Fill in the project information
4. Complete equipment and coordinate sections
5. Record check-in data at the start of survey
6. Add notes throughout the day
7. Record check-out data at the end
8. Save or export your form

### Managing Control Points

1. Open the menu (☰)
2. Tap "Manage Control Points"
3. Add points with name, easting, northing, and elevation
4. Select control points in check-in/out sections
5. H and V differences calculate automatically

### Saving & Loading Forms

- **Auto-Save**: Form data saves automatically as you type
- **Save As**: Tap "Save [Type] Field Log" or Menu → "Save As..." to save with a custom name
- **Load Form**: Menu → "Load Saved Form" → select a form
- **Export PDF**: Menu → "Export to PDF" (includes Brennan logo)

### Using Templates

1. Fill in common/default values
2. Menu → "Manage Templates" → "Save Current as Template"
3. Name your template
4. Load anytime to pre-fill forms

## Data Storage

All data is stored locally in your browser's localStorage:
- Control Points
- Dropdown Options
- Saved Forms
- Templates
- Current form auto-save

**Important**: Clearing browser data will delete saved information. Use JSON export for backups!

## Browser Support

- ✅ Chrome (Android & Desktop)
- ✅ Safari (iOS & macOS)
- ✅ Firefox
- ✅ Edge
- ✅ Samsung Internet

## Technical Details

- **Framework**: Vanilla JavaScript (no dependencies except jsPDF)
- **Storage**: localStorage API
- **Offline**: Service Worker with Cache API
- **PDF Export**: jsPDF library (loaded from CDN)

## Version History

- **v2.0** - PWA version with offline support
- **v1.0** - Original Windows Forms application

## Support

For issues or feature requests, contact the development team or create an issue on GitHub.

---

**Brennan Marine Professionals**  
*JFB Field Notes PWA - Version 2.0*
