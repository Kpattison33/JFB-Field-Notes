/**
 * JFB Field Notes PWA - Main Application
 * Version 2.0
 */

// ==========================================
// Data Storage Keys
// ==========================================
const STORAGE_KEYS = {
    CONTROL_POINTS: 'jfb_controlPoints',
    DROPDOWNS: 'jfb_dropdowns',
    SAVED_FORMS: 'jfb_savedForms',
    TEMPLATES: 'jfb_templates',
    CURRENT_MBES: 'jfb_currentMBES',
    CURRENT_SBES: 'jfb_currentSBES'
};

// ==========================================
// Default Data
// ==========================================
const DEFAULT_DROPDOWNS = {
    horzDatums: ['NAD83', 'WGS84', 'NAD27'],
    vertDatums: ['NAVD88', 'NGVD29', 'MLLW', 'MLW'],
    geoids: ['G18', 'G12A', 'G12B', 'G96', 'G99'],
    units: ['U.S. Survey Feet', 'Meters', 'International Feet'],
    // Equipment dropdowns
    vessels: ['70001', '7734', '7736', '7751', '7752', '7771', '7829', '8617', 'Goliath', '7749', '7750', '70058', '7532', 'RC Echoboat 160'],
    baseStations: ['WISCORS', 'Trimble R9', 'Trimble Net R9', 'Trimble Alloy', 'Trimble R5'],
    positioning: ['Applanix POS M', 'Trimble R10', 'Trimble R12', 'Trimble R8', 'Trimble R780'],
    sonars: ['R2 Sonic 2024', 'R2 Sonic 2022', 'R2 Sonic 2020'],
    frequencies: ['200kHz', '400kHz', '700kHz'],
    fathometers: ['Knudsen 1612', 'Knudsen Mini'],
    transducers: ['200 kHz', '200/28 kHz', '200/50 kHz'],
    svels: ['Sontek Castaway', 'AML Sound Profiler'],
    radios: [],
    // Weather conditions
    weatherConditions: [
        'Clear', 'Sunny', 'Partly Cloudy', 'Mostly Cloudy', 'Cloudy', 'Overcast',
        'Hazy', 'Foggy', 'Misty', 'Drizzle', 'Light Rain', 'Rain', 'Heavy Rain',
        'Showers', 'Thunderstorms', 'Snow', 'Light Snow', 'Heavy Snow', 'Sleet',
        'Freezing Rain', 'Hail', 'Windy', 'Breezy', 'Calm', 'Hot', 'Cold', 'Humid'
    ]
};

const DEFAULT_CONTROL_POINTS = {};

// ==========================================
// Application State
// ==========================================
let controlPoints = {};
let dropdowns = {};
let savedForms = [];
let templates = [];
let mbesPhotos = [];
let sbesPhotos = [];

// ==========================================
// Initialization
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    loadAllData();
    setupEventListeners();
    populateDropdowns();
    populateControlPointSelects();
    setDefaultDates();
    setupCalculationListeners();
    registerServiceWorker();
    checkOnlineStatus();
    autoSaveSetup();
}

// ==========================================
// Service Worker Registration
// ==========================================
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(reg => {
                console.log('Service Worker registered:', reg.scope);
            })
            .catch(err => {
                console.log('Service Worker registration failed:', err);
            });
    }
}

// ==========================================
// Online/Offline Status
// ==========================================
function checkOnlineStatus() {
    const statusEl = document.getElementById('offlineStatus');
    
    function updateStatus() {
        if (navigator.onLine) {
            statusEl.textContent = '● Online';
            statusEl.classList.remove('offline');
        } else {
            statusEl.textContent = '● Offline';
            statusEl.classList.add('offline');
        }
    }
    
    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);
    updateStatus();
}

// ==========================================
// Data Loading/Saving
// ==========================================
function loadAllData() {
    // Load control points
    const savedCP = localStorage.getItem(STORAGE_KEYS.CONTROL_POINTS);
    controlPoints = savedCP ? JSON.parse(savedCP) : DEFAULT_CONTROL_POINTS;
    
    // Load dropdowns
    const savedDropdowns = localStorage.getItem(STORAGE_KEYS.DROPDOWNS);
    dropdowns = savedDropdowns ? JSON.parse(savedDropdowns) : { ...DEFAULT_DROPDOWNS };
    
    // Load saved forms
    const savedFormsList = localStorage.getItem(STORAGE_KEYS.SAVED_FORMS);
    savedForms = savedFormsList ? JSON.parse(savedFormsList) : [];
    
    // Load templates
    const savedTemplates = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
    templates = savedTemplates ? JSON.parse(savedTemplates) : [];
    
    // Restore current form data if exists
    restoreFormData('mbes');
    restoreFormData('sbes');
}

function saveControlPoints() {
    localStorage.setItem(STORAGE_KEYS.CONTROL_POINTS, JSON.stringify(controlPoints));
}

function saveDropdowns() {
    localStorage.setItem(STORAGE_KEYS.DROPDOWNS, JSON.stringify(dropdowns));
}

function saveForms() {
    localStorage.setItem(STORAGE_KEYS.SAVED_FORMS, JSON.stringify(savedForms));
}

function saveTemplates() {
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
}

// ==========================================
// Auto-Save Current Form
// ==========================================
function autoSaveSetup() {
    // Auto-save MBES form on input change
    document.getElementById('mbesForm').addEventListener('input', () => {
        saveCurrentFormData('mbes');
    });
    
    // Auto-save SBES form on input change
    document.getElementById('sbesForm').addEventListener('input', () => {
        saveCurrentFormData('sbes');
    });
}

function saveCurrentFormData(type) {
    const formData = collectFormData(type);
    const key = type === 'mbes' ? STORAGE_KEYS.CURRENT_MBES : STORAGE_KEYS.CURRENT_SBES;
    localStorage.setItem(key, JSON.stringify(formData));
}

function restoreFormData(type) {
    const key = type === 'mbes' ? STORAGE_KEYS.CURRENT_MBES : STORAGE_KEYS.CURRENT_SBES;
    const saved = localStorage.getItem(key);
    if (saved) {
        const data = JSON.parse(saved);
        loadFormData(type, data);
    }
}

// ==========================================
// Event Listeners Setup
// ==========================================
function setupEventListeners() {
    // Menu toggle
    document.getElementById('menuBtn').addEventListener('click', openMenu);
    document.getElementById('closeMenuBtn').addEventListener('click', closeMenu);
    document.getElementById('menuOverlay').addEventListener('click', closeMenu);
    
    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    
    // Menu actions
    document.getElementById('newFormBtn').addEventListener('click', () => {
        closeMenu();
        newForm();
    });
    
    document.getElementById('saveFormBtn').addEventListener('click', () => {
        closeMenu();
        openSaveAsModal();
    });
    
    document.getElementById('loadFormBtn').addEventListener('click', () => {
        closeMenu();
        openModal('savedFormsModal');
        renderSavedFormsList();
    });
    
    document.getElementById('exportPdfBtn').addEventListener('click', () => {
        closeMenu();
        exportToPDF();
    });
    
    document.getElementById('manageControlPtsBtn').addEventListener('click', () => {
        closeMenu();
        openModal('controlPointsModal');
        renderControlPointsList();
    });
    
    document.getElementById('manageDropdownsBtn').addEventListener('click', () => {
        closeMenu();
        openModal('dropdownsModal');
        renderDropdownLists();
    });
    
    document.getElementById('manageTemplatesBtn').addEventListener('click', () => {
        closeMenu();
        openModal('templatesModal');
        renderTemplatesList();
    });
    
    document.getElementById('saveTemplateBtn').addEventListener('click', () => {
        closeMenu();
        saveAsTemplate();
    });
    
    document.getElementById('viewSavedFormsBtn').addEventListener('click', () => {
        closeMenu();
        openModal('savedFormsModal');
        renderSavedFormsList();
    });
    
    // Save buttons
    document.getElementById('saveMbesBtn').addEventListener('click', () => openSaveAsModal());
    document.getElementById('saveSbesBtn').addEventListener('click', () => openSaveAsModal());
    
    // Confirm save button in modal
    document.getElementById('confirmSaveBtn').addEventListener('click', confirmSaveForm);
    
    // Modal close buttons
    document.querySelectorAll('[data-close]').forEach(btn => {
        btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });
    
    // Control point add
    document.getElementById('addControlPointBtn').addEventListener('click', addControlPoint);
    
    // Dropdown add buttons
    document.querySelectorAll('[data-add]').forEach(btn => {
        btn.addEventListener('click', () => addDropdownItem(btn.dataset.add));
    });
    
    // Template save
    document.getElementById('saveAsTemplateBtn').addEventListener('click', saveAsTemplate);
    
    // Confirm save template button in modal
    document.getElementById('confirmSaveTemplateBtn').addEventListener('click', confirmSaveTemplate);
    
    // Close modals on overlay click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
}

// ==========================================
// Menu Functions
// ==========================================
function openMenu() {
    document.getElementById('sideMenu').classList.add('open');
    document.getElementById('menuOverlay').classList.add('open');
}

function closeMenu() {
    document.getElementById('sideMenu').classList.remove('open');
    document.getElementById('menuOverlay').classList.remove('open');
}

// ==========================================
// Tab Functions
// ==========================================
function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `${tab}Tab`);
    });
}

function getCurrentTab() {
    return document.querySelector('.tab-btn.active').dataset.tab;
}

// ==========================================
// Modal Functions
// ==========================================
function openModal(modalId) {
    document.getElementById(modalId).classList.add('open');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('open');
}

// ==========================================
// Toast Notifications
// ==========================================
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ==========================================
// Date Functions
// ==========================================
function setDefaultDates() {
    const today = new Date().toISOString().split('T')[0];
    
    const mbesDate = document.getElementById('mbesDate');
    const sbesDate = document.getElementById('sbesDate');
    
    if (!mbesDate.value) mbesDate.value = today;
    if (!sbesDate.value) sbesDate.value = today;
}

// ==========================================
// Dropdown Management
// ==========================================
function populateDropdowns() {
    // Ensure all dropdown arrays exist (for backwards compatibility)
    if (!dropdowns.vessels) dropdowns.vessels = [];
    if (!dropdowns.baseStations) dropdowns.baseStations = ['WISCORS'];
    if (!dropdowns.positioning) dropdowns.positioning = ['Applanix POS M', 'Trimble R10', 'Trimble R12'];
    if (!dropdowns.sonars) dropdowns.sonars = ['R2 2024', 'R2 2020'];
    if (!dropdowns.frequencies) dropdowns.frequencies = ['200kHz', '400kHz', '700kHz'];
    if (!dropdowns.fathometers) dropdowns.fathometers = [];
    if (!dropdowns.transducers) dropdowns.transducers = [];
    if (!dropdowns.svels) dropdowns.svels = ['Sontek Castaway'];
    if (!dropdowns.radios) dropdowns.radios = [];
    if (!dropdowns.weatherConditions) dropdowns.weatherConditions = [
        'Clear', 'Sunny', 'Partly Cloudy', 'Mostly Cloudy', 'Cloudy', 'Overcast',
        'Hazy', 'Foggy', 'Misty', 'Drizzle', 'Light Rain', 'Rain', 'Heavy Rain',
        'Showers', 'Thunderstorms', 'Snow', 'Light Snow', 'Heavy Snow', 'Sleet',
        'Freezing Rain', 'Hail', 'Windy', 'Breezy', 'Calm', 'Hot', 'Cold', 'Humid'
    ];
    
    // Weather conditions dropdowns
    populateSelect('mbesWeatherConditions', dropdowns.weatherConditions);
    populateSelect('sbesWeatherConditions', dropdowns.weatherConditions);
    
    // MBES equipment dropdowns
    populateSelect('mbesVessel', dropdowns.vessels);
    populateSelect('mbesBaseStation', dropdowns.baseStations);
    populateSelect('mbesPositioning', dropdowns.positioning);
    populateSelect('mbesSonar', dropdowns.sonars);
    populateSelect('mbesFrequency', dropdowns.frequencies);
    populateSelect('mbesSvel', dropdowns.svels);
    populateSelect('mbesRadio', dropdowns.radios);
    
    // SBES equipment dropdowns
    populateSelect('sbesVessel', dropdowns.vessels);
    populateSelect('sbesBaseStation', dropdowns.baseStations);
    populateSelect('sbesPositioning', dropdowns.positioning);
    populateSelect('sbesFathometer', dropdowns.fathometers);
    populateSelect('sbesTransducer', dropdowns.transducers);
    populateSelect('sbesSvel', dropdowns.svels);
    populateSelect('sbesRadio', dropdowns.radios);
    
    // MBES coordinate system dropdowns
    populateSelect('mbesHorzDatum', dropdowns.horzDatums);
    populateSelect('mbesVertDatum', dropdowns.vertDatums);
    populateSelect('mbesGeoid', dropdowns.geoids);
    populateSelect('mbesHorzUnits', dropdowns.units);
    populateSelect('mbesVertUnits', dropdowns.units);
    
    // SBES coordinate system dropdowns
    populateSelect('sbesHorzDatum', dropdowns.horzDatums);
    populateSelect('sbesVertDatum', dropdowns.vertDatums);
    populateSelect('sbesGeoid', dropdowns.geoids);
    populateSelect('sbesHorzUnits', dropdowns.units);
    populateSelect('sbesVertUnits', dropdowns.units);
}

function populateSelect(selectId, options) {
    const select = document.getElementById(selectId);
    if (!select) return;
    
    const currentValue = select.value;
    select.innerHTML = '<option value="">Select or type...</option>';
    
    options.forEach(opt => {
        const option = document.createElement('option');
        option.value = opt;
        option.textContent = opt;
        select.appendChild(option);
    });
    
    if (currentValue) select.value = currentValue;
}

function renderDropdownLists() {
    // Equipment lists
    renderDropdownList('vesselList', dropdowns.vessels || [], 'vessels');
    renderDropdownList('baseStationList', dropdowns.baseStations || [], 'baseStations');
    renderDropdownList('positioningList', dropdowns.positioning || [], 'positioning');
    renderDropdownList('sonarList', dropdowns.sonars || [], 'sonars');
    renderDropdownList('frequencyList', dropdowns.frequencies || [], 'frequencies');
    renderDropdownList('fathometerList', dropdowns.fathometers || [], 'fathometers');
    renderDropdownList('transducerList', dropdowns.transducers || [], 'transducers');
    renderDropdownList('svelList', dropdowns.svels || [], 'svels');
    renderDropdownList('radioList', dropdowns.radios || [], 'radios');
    
    // Weather lists
    renderDropdownList('weatherConditionsList', dropdowns.weatherConditions || [], 'weatherConditions');
    
    // Coordinate system lists
    renderDropdownList('horzDatumList', dropdowns.horzDatums, 'horzDatums');
    renderDropdownList('vertDatumList', dropdowns.vertDatums, 'vertDatums');
    renderDropdownList('geoidList', dropdowns.geoids, 'geoids');
    renderDropdownList('unitsList', dropdowns.units, 'units');
}

function renderDropdownList(listId, items, key) {
    const list = document.getElementById(listId);
    list.innerHTML = items.map((item, idx) => `
        <div class="item">
            <span class="item-name">${item}</span>
            <button class="delete-btn" onclick="deleteDropdownItem('${key}', ${idx})">×</button>
        </div>
    `).join('');
}

function addDropdownItem(type) {
    const inputId = `new${type.charAt(0).toUpperCase() + type.slice(1)}`;
    const input = document.getElementById(inputId);
    const value = input.value.trim();
    
    if (!value) {
        showToast('Please enter a value', 'error');
        return;
    }
    
    // Map type to key
    const keyMap = {
        'horzDatum': 'horzDatums',
        'vertDatum': 'vertDatums',
        'geoid': 'geoids',
        'units': 'units',
        'vessel': 'vessels',
        'baseStation': 'baseStations',
        'positioning': 'positioning',
        'sonar': 'sonars',
        'frequency': 'frequencies',
        'fathometer': 'fathometers',
        'transducer': 'transducers',
        'svel': 'svels',
        'radio': 'radios',
        'weatherCondition': 'weatherConditions'
    };
    
    const key = keyMap[type] || type;
    
    // Ensure array exists
    if (!dropdowns[key]) {
        dropdowns[key] = [];
    }
    
    if (!dropdowns[key].includes(value)) {
        dropdowns[key].push(value);
        saveDropdowns();
        populateDropdowns();
        renderDropdownLists();
        input.value = '';
        showToast('Item added', 'success');
    } else {
        showToast('Item already exists', 'error');
    }
}

function deleteDropdownItem(key, index) {
    dropdowns[key].splice(index, 1);
    saveDropdowns();
    populateDropdowns();
    renderDropdownLists();
    showToast('Item deleted', 'success');
}

// ==========================================
// Control Points Management
// ==========================================
function populateControlPointSelects() {
    const cpNames = Object.keys(controlPoints).sort();
    
    ['mbesCheckInCP', 'mbesCheckOutCP', 'sbesCheckInCP', 'sbesCheckOutCP'].forEach(selectId => {
        const select = document.getElementById(selectId);
        if (!select) return;
        
        const currentValue = select.value;
        select.innerHTML = '<option value="">Select control point...</option>';
        
        cpNames.forEach(name => {
            const option = document.createElement('option');
            option.value = name;
            option.textContent = name;
            select.appendChild(option);
        });
        
        if (currentValue) select.value = currentValue;
    });
}

function renderControlPointsList() {
    const list = document.getElementById('controlPointsList');
    const cpNames = Object.keys(controlPoints).sort();
    
    if (cpNames.length === 0) {
        list.innerHTML = '<div class="empty-state"><p>No control points defined</p></div>';
        return;
    }
    
    list.innerHTML = cpNames.map(name => {
        const cp = controlPoints[name];
        return `
            <div class="item">
                <div>
                    <span class="item-name">${cp.name}</span>
                    <div class="item-details">
                        E: ${cp.easting} | N: ${cp.northing} | Elev: ${cp.elevation}
                    </div>
                </div>
                <button class="delete-btn" onclick="deleteControlPoint('${name}')">×</button>
            </div>
        `;
    }).join('');
}

function addControlPoint() {
    const name = document.getElementById('cpName').value.trim();
    const easting = parseFloat(document.getElementById('cpEasting').value) || 0;
    const northing = parseFloat(document.getElementById('cpNorthing').value) || 0;
    const elevation = parseFloat(document.getElementById('cpElevation').value) || 0;
    const description = document.getElementById('cpDescription').value.trim();
    
    if (!name) {
        showToast('Please enter a control point name', 'error');
        return;
    }
    
    controlPoints[name] = {
        name,
        easting,
        northing,
        elevation,
        description
    };
    
    saveControlPoints();
    populateControlPointSelects();
    renderControlPointsList();
    
    // Clear form
    document.getElementById('cpName').value = '';
    document.getElementById('cpEasting').value = '';
    document.getElementById('cpNorthing').value = '';
    document.getElementById('cpElevation').value = '';
    document.getElementById('cpDescription').value = '';
    
    showToast('Control point added', 'success');
}

function deleteControlPoint(name) {
    if (confirm(`Delete control point "${name}"?`)) {
        delete controlPoints[name];
        saveControlPoints();
        populateControlPointSelects();
        renderControlPointsList();
        showToast('Control point deleted', 'success');
    }
}

// ==========================================
// Calculation Functions
// ==========================================
function setupCalculationListeners() {
    // MBES Check-In calculations
    ['mbesCheckInCP', 'mbesCheckInEasting', 'mbesCheckInNorthing', 'mbesCheckInZElev'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', () => calculateCheckDifferences('mbes', 'In'));
        document.getElementById(id)?.addEventListener('change', () => calculateCheckDifferences('mbes', 'In'));
    });
    
    // MBES Check-Out calculations
    ['mbesCheckOutCP', 'mbesCheckOutEasting', 'mbesCheckOutNorthing', 'mbesCheckOutZElev'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', () => calculateCheckDifferences('mbes', 'Out'));
        document.getElementById(id)?.addEventListener('change', () => calculateCheckDifferences('mbes', 'Out'));
    });
    
    // SBES Check-In calculations
    ['sbesCheckInCP', 'sbesCheckInEasting', 'sbesCheckInNorthing', 'sbesCheckInZElev'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', () => calculateCheckDifferences('sbes', 'In'));
        document.getElementById(id)?.addEventListener('change', () => calculateCheckDifferences('sbes', 'In'));
    });
    
    // SBES Check-Out calculations
    ['sbesCheckOutCP', 'sbesCheckOutEasting', 'sbesCheckOutNorthing', 'sbesCheckOutZElev'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', () => calculateCheckDifferences('sbes', 'Out'));
        document.getElementById(id)?.addEventListener('change', () => calculateCheckDifferences('sbes', 'Out'));
    });
    
    // MBES Final Elevation Calculator
    ['mbesFinalTide', 'mbesFinalBarDepth', 'mbesFinalHypack'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', () => calculateFinalElevation('mbes'));
    });
    
    // SBES Final Elevation Calculator
    ['sbesFinalTide', 'sbesFinalBarDepth', 'sbesFinalHypack'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', () => calculateFinalElevation('sbes'));
    });
}

function calculateCheckDifferences(type, inOut) {
    const prefix = type + 'Check' + inOut;
    const cpSelect = document.getElementById(prefix + 'CP');
    const cpName = cpSelect?.value;
    
    if (!cpName || !controlPoints[cpName]) return;
    
    const cp = controlPoints[cpName];
    const easting = parseFloat(document.getElementById(prefix + 'Easting')?.value) || 0;
    const northing = parseFloat(document.getElementById(prefix + 'Northing')?.value) || 0;
    const zElev = parseFloat(document.getElementById(prefix + 'ZElev')?.value) || 0;
    
    // Calculate horizontal difference (distance)
    const deltaE = easting - cp.easting;
    const deltaN = northing - cp.northing;
    const hDiff = Math.sqrt(deltaE * deltaE + deltaN * deltaN);
    
    // Calculate vertical difference
    const vDiff = zElev - cp.elevation;
    
    const hField = document.getElementById(prefix + 'H');
    const vField = document.getElementById(prefix + 'V');
    
    if (hField) hField.value = hDiff.toFixed(3);
    if (vField) vField.value = vDiff.toFixed(3);
}

function calculateFinalElevation(type) {
    const tide = parseFloat(document.getElementById(type + 'FinalTide')?.value) || 0;
    const barDepth = parseFloat(document.getElementById(type + 'FinalBarDepth')?.value) || 0;
    const hypack = parseFloat(document.getElementById(type + 'FinalHypack')?.value) || 0;
    
    // Calculated Bar Elevation = Tide - Bar Depth Below WL
    const calcBarElev = tide - barDepth;
    
    // Z = Calculated Bar Elevation - Hypack's Final Elevation
    const z = calcBarElev - hypack;
    
    const calcElevField = document.getElementById(type + 'FinalCalcElev');
    const zField = document.getElementById(type + 'FinalZ');
    
    if (calcElevField) calcElevField.value = calcBarElev.toFixed(3);
    if (zField) zField.value = z.toFixed(3);
}

// ==========================================
// Form Data Collection/Loading
// ==========================================
function collectFormData(type) {
    const prefix = type;
    const form = document.getElementById(type + 'Form');
    const formData = {};
    
    // Collect all inputs
    form.querySelectorAll('input, select, textarea').forEach(el => {
        if (el.type === 'checkbox') {
            formData[el.id] = el.checked;
        } else {
            formData[el.id] = el.value;
        }
    });
    
    formData.type = type.toUpperCase();
    formData.savedAt = new Date().toISOString();
    
    // Include photos
    if (type === 'mbes') {
        formData.photos = mbesPhotos.map(p => ({
            id: p.id,
            data: p.data,
            name: p.name,
            comment: p.comment || '',
            rotation: p.rotation || 0
        }));
    } else {
        formData.photos = sbesPhotos.map(p => ({
            id: p.id,
            data: p.data,
            name: p.name,
            comment: p.comment || '',
            rotation: p.rotation || 0
        }));
    }
    
    return formData;
}

function loadFormData(type, data) {
    const form = document.getElementById(type + 'Form');
    
    Object.keys(data).forEach(key => {
        const el = document.getElementById(key);
        if (el) {
            if (el.type === 'checkbox') {
                el.checked = data[key];
            } else {
                el.value = data[key];
            }
        }
    });
    
    // Restore photos
    if (data.photos && Array.isArray(data.photos)) {
        if (type === 'mbes') {
            mbesPhotos = data.photos.map(p => ({
                id: p.id || Date.now() + Math.random(),
                data: p.data,
                name: p.name,
                comment: p.comment || '',
                rotation: p.rotation || 0
            }));
        } else {
            sbesPhotos = data.photos.map(p => ({
                id: p.id || Date.now() + Math.random(),
                data: p.data,
                name: p.name,
                comment: p.comment || '',
                rotation: p.rotation || 0
            }));
        }
        renderPhotoPreview(type);
    }
    
    // Trigger calculations
    calculateCheckDifferences(type, 'In');
    calculateCheckDifferences(type, 'Out');
    calculateFinalElevation(type);
}

function clearForm(type) {
    const form = document.getElementById(type + 'Form');
    form.reset();
    setDefaultDates();
    
    // Clear calculated fields
    const calcFields = form.querySelectorAll('.calculated');
    calcFields.forEach(field => field.value = '');
    
    // Clear photos
    if (type === 'mbes') {
        mbesPhotos = [];
    } else {
        sbesPhotos = [];
    }
    renderPhotoPreview(type);
    
    // Clear auto-saved data
    const key = type === 'mbes' ? STORAGE_KEYS.CURRENT_MBES : STORAGE_KEYS.CURRENT_SBES;
    localStorage.removeItem(key);
}

// ==========================================
// Save/Load Forms
// ==========================================
function newForm() {
    const tab = getCurrentTab();
    if (confirm('Clear current form and start new?')) {
        clearForm(tab);
        showToast('New form created', 'success');
    }
}

function openSaveAsModal() {
    const tab = getCurrentTab();
    const data = collectFormData(tab);
    
    // Generate suggested name
    const date = data[tab + 'Date'] || new Date().toISOString().split('T')[0];
    const projNum = data[tab + 'ProjNum'] || '';
    const surveyName = data[tab + 'SurveyName'] || '';
    
    let suggestedName = '';
    if (projNum) suggestedName += projNum;
    if (surveyName) suggestedName += (suggestedName ? ' - ' : '') + surveyName;
    if (!suggestedName) suggestedName = `${tab.toUpperCase()} Survey ${date}`;
    
    document.getElementById('saveFormName').value = suggestedName;
    openModal('saveAsModal');
    
    // Focus the input
    setTimeout(() => document.getElementById('saveFormName').focus(), 100);
}

function confirmSaveForm() {
    const formName = document.getElementById('saveFormName').value.trim();
    
    if (!formName) {
        showToast('Please enter a name for the form', 'error');
        return;
    }
    
    const tab = getCurrentTab();
    const data = collectFormData(tab);
    data.formName = formName;
    data.displayName = formName;
    
    // Check if already exists
    const existingIdx = savedForms.findIndex(f => f.formName === formName);
    if (existingIdx >= 0) {
        if (confirm(`A form named "${formName}" already exists. Overwrite?`)) {
            savedForms[existingIdx] = data;
        } else {
            return;
        }
    } else {
        savedForms.unshift(data);
    }
    
    saveForms();
    closeModal('saveAsModal');
    showToast(`Form saved as "${formName}"`, 'success');
}

function saveForm() {
    // Legacy function - now uses Save As modal
    openSaveAsModal();
}

function loadForm(index) {
    const form = savedForms[index];
    if (!form) return;
    
    const type = form.type.toLowerCase();
    switchTab(type);
    loadFormData(type, form);
    closeModal('savedFormsModal');
    showToast('Form loaded', 'success');
}

function deleteForm(index) {
    if (confirm('Delete this saved form?')) {
        savedForms.splice(index, 1);
        saveForms();
        renderSavedFormsList();
        showToast('Form deleted', 'success');
    }
}

function renderSavedFormsList() {
    const list = document.getElementById('savedFormsList');
    
    if (savedForms.length === 0) {
        list.innerHTML = '<div class="empty-state"><p>No saved forms</p></div>';
        return;
    }
    
    list.innerHTML = savedForms.map((form, idx) => {
        const date = new Date(form.savedAt).toLocaleDateString();
        const displayName = form.displayName || form.formName || 'Unnamed Form';
        return `
            <div class="saved-form-item">
                <div class="saved-form-info">
                    <h4>${displayName}</h4>
                    <p>Type: ${form.type} | Saved: ${date}</p>
                </div>
                <div class="saved-form-actions">
                    <button class="btn btn-small btn-primary" onclick="loadForm(${idx})">Load</button>
                    <button class="btn btn-small btn-danger" onclick="deleteForm(${idx})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// ==========================================
// Templates
// ==========================================
function saveAsTemplate() {
    openModal('saveTemplateModal');
    document.getElementById('saveTemplateName').value = '';
    setTimeout(() => document.getElementById('saveTemplateName').focus(), 100);
}

function confirmSaveTemplate() {
    const templateName = document.getElementById('saveTemplateName').value.trim();
    
    if (!templateName) {
        showToast('Please enter a template name', 'error');
        return;
    }
    
    const tab = getCurrentTab();
    const data = collectFormData(tab);
    
    data.templateName = templateName;
    data.type = tab.toUpperCase();
    
    // Check if already exists
    const existingIdx = templates.findIndex(t => t.templateName === templateName);
    if (existingIdx >= 0) {
        if (confirm(`A template named "${templateName}" already exists. Overwrite?`)) {
            templates[existingIdx] = data;
        } else {
            return;
        }
    } else {
        templates.push(data);
    }
    
    saveTemplates();
    closeModal('saveTemplateModal');
    renderTemplatesList();
    showToast(`Template saved as "${templateName}"`, 'success');
}

function loadTemplate(index) {
    const template = templates[index];
    if (!template) return;
    
    const type = template.type.toLowerCase();
    switchTab(type);
    loadFormData(type, template);
    closeModal('templatesModal');
    showToast('Template loaded', 'success');
}

function deleteTemplate(index) {
    if (confirm('Delete this template?')) {
        templates.splice(index, 1);
        saveTemplates();
        renderTemplatesList();
        showToast('Template deleted', 'success');
    }
}

function renderTemplatesList() {
    const list = document.getElementById('templatesList');
    
    if (templates.length === 0) {
        list.innerHTML = '<div class="empty-state"><p>No templates saved</p></div>';
        return;
    }
    
    list.innerHTML = templates.map((tmpl, idx) => `
        <div class="item">
            <div>
                <span class="item-name">${tmpl.templateName}</span>
                <div class="item-details">Type: ${tmpl.type}</div>
            </div>
            <div style="display: flex; gap: 8px;">
                <button class="btn btn-small btn-primary" onclick="loadTemplate(${idx})">Load</button>
                <button class="delete-btn" onclick="deleteTemplate(${idx})">×</button>
            </div>
        </div>
    `).join('');
}

// ==========================================
// Export Functions
// ==========================================

// Store logo as base64 for PDF export
let logoBase64 = null;

// Load logo on startup
function loadLogoForPDF() {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = function() {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        logoBase64 = canvas.toDataURL('image/jpeg');
    };
    img.src = 'BrennanLogo.jpg';
}

// Call on load
loadLogoForPDF();

function exportToPDF() {
    const tab = getCurrentTab();
    const data = collectFormData(tab);
    
    // Generate filename first for metadata
    const fileName = `${tab.toUpperCase()}_FieldLog_${data[tab + 'Date'] || new Date().toISOString().split('T')[0]}`;
    
    // Use jsPDF
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Set PDF document properties to avoid blob URL issues
    doc.setProperties({
        title: fileName,
        subject: `${tab.toUpperCase()} Field Notes - Hydrographic Survey`,
        author: 'JFB Field Notes',
        creator: 'JFB Field Notes PWA'
    });
    
    let y = 15;
    const marginLeft = 15;
    const marginRight = 195;
    const contentWidth = marginRight - marginLeft;
    const labelWidth = 55;
    const valueX = marginLeft + labelWidth + 5;
    
    // Colors
    const blueR = 0, blueG = 85, blueB = 165;
    const lightGrayR = 240, lightGrayG = 240, lightGrayB = 240;
    
    // Add Brennan logo at the top
    if (logoBase64) {
        try {
            doc.addImage(logoBase64, 'JPEG', marginLeft, y, 50, 17);
            y += 22;
        } catch (e) {
            console.log('Could not add logo to PDF:', e);
            y += 5;
        }
    } else {
        y += 5;
    }
    
    // Title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(blueR, blueG, blueB);
    doc.text(`${tab.toUpperCase()} FIELD NOTES`, marginLeft, y);
    y += 4;
    
    // Title underline
    doc.setDrawColor(blueR, blueG, blueB);
    doc.setLineWidth(0.5);
    doc.line(marginLeft, y, marginRight, y);
    y += 10;
    
    // Reset for content
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0);
    
    const sections = generatePDFSections(tab, data);
    
    sections.forEach((section, sectionIndex) => {
        // Check if need new page (need space for header + at least 2 fields)
        if (y > 255) {
            doc.addPage();
            y = 20;
        }
        
        // Section header with blue background
        doc.setFillColor(blueR, blueG, blueB);
        doc.rect(marginLeft, y - 4, contentWidth, 8, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text(section.title, marginLeft + 3, y + 1);
        y += 8;
        
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        
        section.fields.forEach((field, fieldIndex) => {
            if (y > 280) {
                doc.addPage();
                y = 20;
            }
            
            // Alternate row background
            if (fieldIndex % 2 === 0) {
                doc.setFillColor(lightGrayR, lightGrayG, lightGrayB);
                doc.rect(marginLeft, y - 4, contentWidth, 7, 'F');
            }
            
            // Label (bold)
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(60, 60, 60);
            const labelText = field.label ? field.label + ':' : '';
            doc.text(labelText, marginLeft + 3, y);
            
            // Value (normal)
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);
            const valueText = field.value || '-';
            
            // Handle long text wrapping
            const maxValueWidth = marginRight - valueX - 5;
            const splitValue = doc.splitTextToSize(valueText, maxValueWidth);
            doc.text(splitValue, valueX, y);
            
            // Add line separator
            doc.setDrawColor(200, 200, 200);
            doc.setLineWidth(0.1);
            const rowHeight = Math.max(7, splitValue.length * 4);
            y += rowHeight - 3;
            doc.line(marginLeft, y, marginRight, y);
            y += 4;
        });
        
        // Space between sections
        y += 5;
    });
    
    // Add photos section if there are photos
    const photos = tab === 'mbes' ? mbesPhotos : sbesPhotos;
    if (photos && photos.length > 0) {
        // Check if need new page for photos header
        if (y > 250) {
            doc.addPage();
            y = 20;
        }
        
        // Photos section header
        doc.setFillColor(blueR, blueG, blueB);
        doc.rect(marginLeft, y - 4, contentWidth, 8, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('PHOTOS', marginLeft + 3, y + 1);
        y += 12;
        
        // Add each photo - one per row to maintain orientation
        const maxPhotoWidth = 160;
        const maxPhotoHeight = 100;
        
        for (let i = 0; i < photos.length; i++) {
            const photo = photos[i];
            
            // Apply rotation if needed
            let photoData = photo.data;
            if (photo.rotation && photo.rotation !== 0) {
                photoData = rotateImageData(photo.data, photo.rotation);
            }
            
            // Calculate space needed (photo + comment)
            const commentHeight = photo.comment ? 12 : 0;
            const totalHeight = maxPhotoHeight + commentHeight + 5;
            
            // Check if need new page
            if (y + totalHeight > 270) {
                doc.addPage();
                y = 20;
            }
            
            try {
                // Use jsPDF's built-in image properties to get dimensions
                const imgProps = doc.getImageProperties(photoData);
                let imgWidth = imgProps.width;
                let imgHeight = imgProps.height;
                
                // Scale to fit within max bounds while maintaining aspect ratio
                const widthRatio = maxPhotoWidth / imgWidth;
                const heightRatio = maxPhotoHeight / imgHeight;
                const scale = Math.min(widthRatio, heightRatio);
                
                const displayWidth = imgWidth * scale;
                const displayHeight = imgHeight * scale;
                
                doc.addImage(photoData, imgProps.fileType, marginLeft, y, displayWidth, displayHeight);
                y += displayHeight + 2;
            } catch (e) {
                // Fallback if can't get properties
                try {
                    doc.addImage(photoData, 'JPEG', marginLeft, y, maxPhotoWidth, maxPhotoHeight);
                    y += maxPhotoHeight + 2;
                } catch (e2) {
                    console.log('Could not add photo to PDF:', e2);
                    y += 10;
                }
            }
            
            // Add comment if exists
            if (photo.comment) {
                doc.setTextColor(80, 80, 80);
                doc.setFont('helvetica', 'italic');
                doc.setFontSize(9);
                const commentLines = doc.splitTextToSize(photo.comment, maxPhotoWidth);
                doc.text(commentLines, marginLeft, y + 3);
                y += commentLines.length * 4 + 2;
            }
            
            y += 8; // Space between photos
        }
    }
    
    // Footer with generation date
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(128, 128, 128);
        doc.text(`Generated: ${new Date().toLocaleString()}`, marginLeft, 290);
        doc.text(`Page ${i} of ${pageCount}`, marginRight - 20, 290);
    }
    
    const fullFileName = fileName + '.pdf';
    
    // Try to use native share API (works great on mobile)
    if (navigator.share && navigator.canShare) {
        // Convert to blob for sharing
        const pdfBlob = doc.output('blob');
        const file = new File([pdfBlob], fullFileName, { type: 'application/pdf' });
        
        // Check if we can share files
        if (navigator.canShare({ files: [file] })) {
            navigator.share({
                files: [file],
                title: fileName,
                text: `${tab.toUpperCase()} Field Notes`
            }).then(() => {
                showToast('PDF ready to share', 'success');
            }).catch((err) => {
                // User cancelled or error - fall back to opening PDF
                if (err.name !== 'AbortError') {
                    openPDFInNewTab(doc, fullFileName);
                }
            });
            return;
        }
    }
    
    // Fallback: Open PDF in new tab (allows save/share on most devices)
    openPDFInNewTab(doc, fullFileName);
}

function openPDFInNewTab(doc, fileName) {
    const pdfBlob = doc.output('blob');
    const pdfUrl = URL.createObjectURL(pdfBlob);
    
    // Open in new tab - on mobile this opens the PDF viewer with share options
    const newWindow = window.open(pdfUrl, '_blank');
    
    if (!newWindow) {
        // Popup blocked - fall back to download
        const link = document.createElement('a');
        link.href = pdfUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('PDF downloaded', 'success');
    } else {
        showToast('PDF opened - use share button to send', 'success');
    }
    
    // Clean up blob URL after a delay
    setTimeout(() => URL.revokeObjectURL(pdfUrl), 10000);
}

function generatePDFSections(type, data) {
    const prefix = type;
    const sections = [];
    
    // Project Info
    sections.push({
        title: 'PROJECT INFORMATION',
        fields: [
            { label: 'Date', value: data[prefix + 'Date'] },
            { label: 'Project Number', value: data[prefix + 'ProjNum'] },
            { label: 'Crew', value: data[prefix + 'Crew'] },
            { label: 'Survey Name', value: data[prefix + 'SurveyName'] }
        ]
    });
    
    // Weather / Conditions
    const airTempUnit = data[prefix + 'AirTempUnit'] || '°F';
    const airTempValue = data[prefix + 'AirTemp'] ? `${data[prefix + 'AirTemp']} ${airTempUnit}` : '-';
    const windSpeedUnit = data[prefix + 'WindSpeedUnit'] || 'MPH';
    const windSpeedValue = data[prefix + 'WindSpeed'] ? `${data[prefix + 'WindSpeed']} ${windSpeedUnit}` : '-';
    const windDirValue = data[prefix + 'WindDirection'] || '-';
    const waterTempUnit = data[prefix + 'WaterTempUnit'] || '°F';
    const waterTempValue = data[prefix + 'WaterTemp'] ? `${data[prefix + 'WaterTemp']} ${waterTempUnit}` : '-';
    sections.push({
        title: 'WEATHER / CONDITIONS',
        fields: [
            { label: 'Weather Conditions', value: data[prefix + 'WeatherConditions'] },
            { label: 'Air Temperature', value: airTempValue },
            { label: 'Wind Speed', value: windSpeedValue },
            { label: 'Wind Direction', value: windDirValue },
            { label: 'Water Temperature', value: waterTempValue }
        ]
    });
    
    // Equipment
    const equipFields = [
        { label: 'Vessel', value: data[prefix + 'Vessel'] },
        { label: 'Base Station', value: data[prefix + 'BaseStation'] },
        { label: 'Positioning', value: data[prefix + 'Positioning'] }
    ];
    
    if (type === 'mbes') {
        equipFields.push(
            { label: 'Sonar', value: data[prefix + 'Sonar'] },
            { label: 'Frequency', value: data[prefix + 'Frequency'] }
        );
    } else {
        equipFields.push(
            { label: 'Fathometer', value: data[prefix + 'Fathometer'] },
            { label: 'Transducer', value: data[prefix + 'Transducer'] }
        );
    }
    equipFields.push(
        { label: 'SVEL', value: data[prefix + 'Svel'] },
        { label: 'Radio', value: data[prefix + 'Radio'] }
    );
    
    sections.push({ title: 'EQUIPMENT', fields: equipFields });
    
    // Coordinate System
    sections.push({
        title: 'COORDINATE SYSTEM',
        fields: [
            { label: 'Horizontal Datum', value: data[prefix + 'HorzDatum'] },
            { label: 'Vertical Datum', value: data[prefix + 'VertDatum'] },
            { label: 'Coordinate System', value: data[prefix + 'CoordSystem'] },
            { label: 'Geoid', value: data[prefix + 'Geoid'] },
            { label: 'Horizontal Units', value: data[prefix + 'HorzUnits'] },
            { label: 'Vertical Units', value: data[prefix + 'VertUnits'] }
        ]
    });
    
    // MBES specific: Hypack Offsets
    if (type === 'mbes') {
        sections.push({
            title: 'HYPACK OFFSETS',
            fields: [
                { label: '0° Head - Stbd/Fwd/Vert', value: `${data.mbes0DegStbd || '-'} / ${data.mbes0DegFwd || '-'} / ${data.mbes0DegVert || '-'}` },
                { label: '45° Head - Stbd/Fwd/Vert', value: `${data.mbes45DegStbd || '-'} / ${data.mbes45DegFwd || '-'} / ${data.mbes45DegVert || '-'}` }
            ]
        });
        
        sections.push({
            title: 'POS OFFSETS',
            fields: [
                { label: 'Ref to IMU Target (X/Y/Z)', value: `${data.mbesRefIMU_X || '-'} / ${data.mbesRefIMU_Y || '-'} / ${data.mbesRefIMU_Z || '-'}` },
                { label: 'IMU Frame w.r.t Ref (X/Y/Z)', value: `${data.mbesIMUFrame_X || '-'} / ${data.mbesIMUFrame_Y || '-'} / ${data.mbesIMUFrame_Z || '-'}` },
                { label: 'Ref to Primary GNSS (X/Y/Z)', value: `${data.mbesRefGNSS_X || '-'} / ${data.mbesRefGNSS_Y || '-'} / ${data.mbesRefGNSS_Z || '-'}` },
                { label: 'Bare IMU Enabled', value: data.mbesBareIMU ? 'Yes' : 'No' }
            ]
        });
    }
    
    // Position Check-In
    sections.push({
        title: 'POSITION CHECK-IN',
        fields: [
            { label: 'Control Point', value: data[prefix + 'CheckInCP'] },
            { label: 'Easting', value: data[prefix + 'CheckInEasting'] },
            { label: 'Northing', value: data[prefix + 'CheckInNorthing'] },
            { label: 'Z/Elev', value: data[prefix + 'CheckInZElev'] },
            { label: 'ΔH / ΔV', value: `${data[prefix + 'CheckInH'] || '-'} / ${data[prefix + 'CheckInV'] || '-'}` },
            { label: 'H Tol / V Tol', value: `${data[prefix + 'CheckInHTol'] || '-'} / ${data[prefix + 'CheckInVTol'] || '-'}` }
        ]
    });
    
    // Tide Check-In
    sections.push({
        title: 'TIDE/WSE CHECK-IN',
        fields: [
            { label: 'Z', value: data[prefix + 'TideInZ'] },
            { label: 'Location', value: data[prefix + 'TideInLoc'] }
        ]
    });
    
    // SBES specific: GPS Antenna Offset
    if (type === 'sbes') {
        const gpsOffsetUnit = data.sbesGPSAntennaOffsetUnit || 'ft';
        const gpsOffsetValue = data.sbesGPSAntennaOffset ? `${data.sbesGPSAntennaOffset} ${gpsOffsetUnit}` : '-';
        sections.push({
            title: 'GPS ANTENNA-TO-TRANSDUCER Z OFFSET',
            fields: [
                { label: 'Offset', value: gpsOffsetValue }
            ]
        });
    }
    
    // Sound Velocity In
    const svelInUnit = data[prefix + 'SVelInUnit'] || 'F/S';
    const svelInValue = data[prefix + 'SVelInAvg'] ? `${data[prefix + 'SVelInAvg']} ${svelInUnit}` : '-';
    sections.push({
        title: 'SOUND VELOCITY MEASUREMENT-IN',
        fields: [
            { label: 'Avg. value from cast', value: svelInValue }
        ]
    });
    
    // SBES specific: Bar Check-In
    if (type === 'sbes') {
        const barInDraftUnit = data.sbesBarCheckInDraftUnit || 'ft';
        const barInDraftValue = data.sbesBarCheckInDraft ? `${data.sbesBarCheckInDraft} ${barInDraftUnit}` : '-';
        const barInDepthsUnit = data.sbesBarCheckInDepthsUnit || 'ft';
        const barInDepthsValue = data.sbesBarCheckInDepths ? `${data.sbesBarCheckInDepths} ${barInDepthsUnit}` : '-';
        sections.push({
            title: 'BAR CHECK-IN',
            fields: [
                { label: 'Measured Draft at Start', value: barInDraftValue },
                { label: 'Depth(s)', value: barInDepthsValue }
            ]
        });
    }
    
    // Final Elevation Calculator
    const barDepthUnit = data[prefix + 'FinalBarDepthUnit'] || 'ft';
    const barDepthValue = data[prefix + 'FinalBarDepth'] ? `${data[prefix + 'FinalBarDepth']} ${barDepthUnit}` : '-';
    sections.push({
        title: 'FINAL ELEVATION CALCULATOR',
        fields: [
            { label: 'Tide', value: data[prefix + 'FinalTide'] },
            { label: 'Bar Depth Below WL', value: barDepthValue },
            { label: 'Calculated Bar Elev', value: data[prefix + 'FinalCalcElev'] },
            { label: 'Hypack\'s Final Elev', value: data[prefix + 'FinalHypack'] },
            { label: 'ΔZ', value: data[prefix + 'FinalZ'] },
            { label: 'Tolerance', value: data[prefix + 'FinalTol'] }
        ]
    });
    
    // Sound Velocity Out
    const svelOutUnit = data[prefix + 'SVelOutUnit'] || 'F/S';
    const svelOutValue = data[prefix + 'SVelOutAvg'] ? `${data[prefix + 'SVelOutAvg']} ${svelOutUnit}` : '-';
    sections.push({
        title: 'SOUND VELOCITY MEASUREMENT-OUT',
        fields: [
            { label: 'Avg. value from cast', value: svelOutValue }
        ]
    });
    
    // SBES specific: Bar Check-Out
    if (type === 'sbes') {
        const barOutDraftUnit = data.sbesBarCheckOutDraftUnit || 'ft';
        const barOutDraftValue = data.sbesBarCheckOutDraft ? `${data.sbesBarCheckOutDraft} ${barOutDraftUnit}` : '-';
        const barOutDepthsUnit = data.sbesBarCheckOutDepthsUnit || 'ft';
        const barOutDepthsValue = data.sbesBarCheckOutDepths ? `${data.sbesBarCheckOutDepths} ${barOutDepthsUnit}` : '-';
        sections.push({
            title: 'BAR CHECK-OUT',
            fields: [
                { label: 'Measured Draft at End', value: barOutDraftValue },
                { label: 'Depth(s)', value: barOutDepthsValue }
            ]
        });
    }
    
    // Position Check-Out
    sections.push({
        title: 'POSITION CHECK-OUT',
        fields: [
            { label: 'Control Point', value: data[prefix + 'CheckOutCP'] },
            { label: 'Easting', value: data[prefix + 'CheckOutEasting'] },
            { label: 'Northing', value: data[prefix + 'CheckOutNorthing'] },
            { label: 'Z/Elev', value: data[prefix + 'CheckOutZElev'] },
            { label: 'ΔH / ΔV', value: `${data[prefix + 'CheckOutH'] || '-'} / ${data[prefix + 'CheckOutV'] || '-'}` },
            { label: 'H Tol / V Tol', value: `${data[prefix + 'CheckOutHTol'] || '-'} / ${data[prefix + 'CheckOutVTol'] || '-'}` }
        ]
    });
    
    // Tide Check-Out
    sections.push({
        title: 'TIDE/WSE CHECK-OUT',
        fields: [
            { label: 'Z', value: data[prefix + 'TideOutZ'] },
            { label: 'Location', value: data[prefix + 'TideOutLoc'] }
        ]
    });
    
    // Notes
    sections.push({
        title: 'NOTES',
        fields: [
            { label: '', value: data[prefix + 'Notes'] }
        ]
    });
    
    return sections;
}

// ==========================================
// Photo Handling
// ==========================================

function initPhotoHandlers() {
    const mbesPhotoInput = document.getElementById('mbesPhotoInput');
    const sbesPhotoInput = document.getElementById('sbesPhotoInput');
    
    if (mbesPhotoInput) {
        mbesPhotoInput.addEventListener('change', (e) => handlePhotoSelect(e, 'mbes'));
    }
    
    if (sbesPhotoInput) {
        sbesPhotoInput.addEventListener('change', (e) => handlePhotoSelect(e, 'sbes'));
    }
}

function takePhoto(tab) {
    const input = document.getElementById(`${tab}PhotoInput`);
    if (input) {
        input.setAttribute('capture', 'environment');
        input.click();
    }
}

function uploadPhoto(tab) {
    const input = document.getElementById(`${tab}PhotoInput`);
    if (input) {
        input.removeAttribute('capture');
        input.click();
    }
}

function handlePhotoSelect(event, tab) {
    const files = event.target.files;
    const photos = tab === 'mbes' ? mbesPhotos : sbesPhotos;
    
    for (let file of files) {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                // Fix orientation using canvas with timeout protection
                try {
                    fixImageOrientation(e.target.result, (fixedData) => {
                        const photoData = {
                            id: Date.now() + Math.random(),
                            data: fixedData,
                            name: file.name,
                            comment: '',
                            rotation: 0
                        };
                        photos.push(photoData);
                        renderPhotoPreview(tab);
                    });
                } catch (err) {
                    // Fallback - just use original image
                    console.log('EXIF processing failed, using original:', err);
                    const photoData = {
                        id: Date.now() + Math.random(),
                        data: e.target.result,
                        name: file.name,
                        comment: '',
                        rotation: 0
                    };
                    photos.push(photoData);
                    renderPhotoPreview(tab);
                }
            };
            reader.readAsDataURL(file);
        }
    }
    
    // Reset input so same file can be selected again
    event.target.value = '';
}

// Fix image orientation based on EXIF data
function fixImageOrientation(dataUrl, callback) {
    // Set a timeout to prevent freezing
    const timeoutId = setTimeout(() => {
        console.log('EXIF processing timeout, using original');
        callback(dataUrl);
    }, 3000);
    
    const img = new Image();
    img.onerror = function() {
        clearTimeout(timeoutId);
        callback(dataUrl);
    };
    img.onload = function() {
        clearTimeout(timeoutId);
        try {
            // Get EXIF orientation
            const orientation = getExifOrientationSync(dataUrl);
            
            if (orientation <= 1 || orientation > 8) {
                // No rotation needed
                callback(dataUrl);
                return;
            }
            
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            let width = img.width;
            let height = img.height;
            
            // Swap dimensions for 90° rotations
            if (orientation >= 5 && orientation <= 8) {
                canvas.width = height;
                canvas.height = width;
            } else {
                canvas.width = width;
                canvas.height = height;
            }
            
            // Apply transformations based on orientation
            switch (orientation) {
                case 2: ctx.transform(-1, 0, 0, 1, width, 0); break;
                case 3: ctx.transform(-1, 0, 0, -1, width, height); break;
                case 4: ctx.transform(1, 0, 0, -1, 0, height); break;
                case 5: ctx.transform(0, 1, 1, 0, 0, 0); break;
                case 6: ctx.transform(0, 1, -1, 0, height, 0); break;
                case 7: ctx.transform(0, -1, -1, 0, height, width); break;
                case 8: ctx.transform(0, -1, 1, 0, 0, width); break;
            }
            
            ctx.drawImage(img, 0, 0);
            callback(canvas.toDataURL('image/jpeg', 0.9));
        } catch (err) {
            console.log('Canvas processing failed:', err);
            callback(dataUrl);
        }
    };
    img.src = dataUrl;
}

// Synchronous EXIF orientation extraction with safety limits
function getExifOrientationSync(dataUrl) {
    try {
        const base64 = dataUrl.split(',')[1];
        if (!base64) return 1;
        
        const binary = atob(base64);
        const len = Math.min(binary.length, 65536); // Limit scan to first 64KB
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        
        if (bytes[0] !== 0xFF || bytes[1] !== 0xD8) return 1;
        
        let offset = 2;
        let maxIterations = 100; // Prevent infinite loops
        
        while (offset < len && maxIterations-- > 0) {
            if (bytes[offset] !== 0xFF) return 1;
            
            const marker = bytes[offset + 1];
            
            if (marker === 0xE1) {
                const exifOffset = offset + 4;
                if (exifOffset + 10 > len) return 1;
                
                if (String.fromCharCode(bytes[exifOffset], bytes[exifOffset + 1], bytes[exifOffset + 2], bytes[exifOffset + 3]) !== 'Exif') {
                    return 1;
                }
                
                const tiffOffset = exifOffset + 6;
                if (tiffOffset + 8 > len) return 1;
                
                const littleEndian = bytes[tiffOffset] === 0x49;
                const ifdOffset = tiffOffset + readUint32(bytes, tiffOffset + 4, littleEndian);
                
                if (ifdOffset + 2 > len) return 1;
                
                const numEntries = readUint16(bytes, ifdOffset, littleEndian);
                
                for (let i = 0; i < Math.min(numEntries, 20); i++) {
                    const entryOffset = ifdOffset + 2 + (i * 12);
                    if (entryOffset + 12 > len) return 1;
                    
                    const tag = readUint16(bytes, entryOffset, littleEndian);
                    if (tag === 0x0112) {
                        return readUint16(bytes, entryOffset + 8, littleEndian);
                    }
                }
                return 1;
            }
            
            if (offset + 4 > len) return 1;
            const segmentLength = (bytes[offset + 2] << 8) | bytes[offset + 3];
            offset += 2 + segmentLength;
        }
        
        return 1;
    } catch (err) {
        return 1;
    }
}

function readUint16(bytes, offset, littleEndian) {
    if (offset + 2 > bytes.length) return 0;
    if (littleEndian) {
        return bytes[offset] | (bytes[offset + 1] << 8);
    }
    return (bytes[offset] << 8) | bytes[offset + 1];
}

function readUint32(bytes, offset, littleEndian) {
    if (offset + 4 > bytes.length) return 0;
    if (littleEndian) {
        return bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24);
    }
    return (bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3];
}

function renderPhotoPreview(tab) {
    const photos = tab === 'mbes' ? mbesPhotos : sbesPhotos;
    const previewContainer = document.getElementById(`${tab}PhotoPreview`);
    
    if (!previewContainer) return;
    
    previewContainer.innerHTML = photos.map((photo, index) => `
        <div class="photo-preview-container">
            <div class="photo-preview-item">
                <img src="${photo.data}" alt="${photo.name}" style="transform: rotate(${photo.rotation || 0}deg);">
                <button type="button" class="remove-photo" onclick="removePhoto('${tab}', '${photo.id}')">×</button>
            </div>
            <div class="photo-controls">
                <button type="button" class="rotate-btn" onclick="rotatePhoto('${tab}', '${photo.id}', -90)">↺</button>
                <button type="button" class="rotate-btn" onclick="rotatePhoto('${tab}', '${photo.id}', 90)">↻</button>
            </div>
            <input type="text" class="photo-comment" placeholder="Add comment..." 
                value="${photo.comment || ''}" 
                onchange="updatePhotoComment('${tab}', '${photo.id}', this.value)">
        </div>
    `).join('');
}

function rotatePhoto(tab, photoId, degrees) {
    const photos = tab === 'mbes' ? mbesPhotos : sbesPhotos;
    const photo = photos.find(p => p.id == photoId);
    if (photo) {
        photo.rotation = ((photo.rotation || 0) + degrees + 360) % 360;
        renderPhotoPreview(tab);
    }
}

// Rotate image data for PDF export (synchronous)
function rotateImageData(dataUrl, degrees) {
    // Create a canvas to rotate the image
    const img = new Image();
    img.src = dataUrl;
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // For 90 or 270 degree rotations, swap width and height
    if (degrees === 90 || degrees === 270) {
        canvas.width = img.height;
        canvas.height = img.width;
    } else {
        canvas.width = img.width;
        canvas.height = img.height;
    }
    
    // Move to center, rotate, then move back
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(degrees * Math.PI / 180);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    
    return canvas.toDataURL('image/jpeg', 0.9);
}

function updatePhotoComment(tab, photoId, comment) {
    const photos = tab === 'mbes' ? mbesPhotos : sbesPhotos;
    const photo = photos.find(p => p.id == photoId);
    if (photo) {
        photo.comment = comment;
    }
}

function removePhoto(tab, photoId) {
    if (tab === 'mbes') {
        mbesPhotos = mbesPhotos.filter(p => p.id != photoId);
    } else {
        sbesPhotos = sbesPhotos.filter(p => p.id != photoId);
    }
    renderPhotoPreview(tab);
}

// ==========================================
// Temperature Conversion
// ==========================================
function initTempConversion() {
    const tempUnits = ['mbesWaterTempUnit', 'sbesWaterTempUnit'];
    
    tempUnits.forEach(unitId => {
        const unitSelect = document.getElementById(unitId);
        if (unitSelect) {
            unitSelect.addEventListener('change', (e) => {
                const inputId = unitId.replace('Unit', '');
                const input = document.getElementById(inputId);
                if (input && input.value) {
                    const currentValue = parseFloat(input.value);
                    if (!isNaN(currentValue)) {
                        if (e.target.value === '°C') {
                            // Convert F to C
                            input.value = ((currentValue - 32) * 5 / 9).toFixed(1);
                        } else {
                            // Convert C to F
                            input.value = (currentValue * 9 / 5 + 32).toFixed(1);
                        }
                    }
                }
            });
        }
    });
}

// ==========================================
// Sound Velocity Conversion (F/S <-> M/S)
// ==========================================
function initSVelConversion() {
    const svelUnits = [
        'mbesSVelInUnit', 'mbesSVelOutUnit',
        'sbesSVelInUnit', 'sbesSVelOutUnit'
    ];
    
    svelUnits.forEach(unitId => {
        const unitSelect = document.getElementById(unitId);
        if (unitSelect) {
            unitSelect.addEventListener('change', (e) => {
                const inputId = unitId.replace('Unit', 'Avg');
                const input = document.getElementById(inputId);
                if (input && input.value) {
                    const currentValue = parseFloat(input.value);
                    if (!isNaN(currentValue)) {
                        if (e.target.value === 'M/S') {
                            // Convert F/S to M/S (1 foot = 0.3048 meters)
                            input.value = (currentValue * 0.3048).toFixed(1);
                        } else {
                            // Convert M/S to F/S
                            input.value = (currentValue / 0.3048).toFixed(1);
                        }
                    }
                }
            });
        }
    });
}

// ==========================================
// Depth/Distance Conversion (ft <-> m)
// ==========================================
function initDepthConversion() {
    const depthUnits = [
        'mbesFinalBarDepthUnit',
        'sbesGPSAntennaOffsetUnit',
        'sbesBarCheckInDraftUnit',
        'sbesBarCheckInDepthsUnit',
        'sbesFinalBarDepthUnit',
        'sbesBarCheckOutDraftUnit',
        'sbesBarCheckOutDepthsUnit'
    ];
    
    depthUnits.forEach(unitId => {
        const unitSelect = document.getElementById(unitId);
        if (unitSelect) {
            unitSelect.addEventListener('change', (e) => {
                const inputId = unitId.replace('Unit', '');
                const input = document.getElementById(inputId);
                if (input && input.value) {
                    // Handle multiple values (for depths field)
                    if (input.value.includes(',') || input.value.includes(' ')) {
                        const values = input.value.split(/[,\s]+/).filter(v => v);
                        const converted = values.map(v => {
                            const num = parseFloat(v);
                            if (!isNaN(num)) {
                                if (e.target.value === 'm') {
                                    // Convert ft to m
                                    return (num * 0.3048).toFixed(3);
                                } else {
                                    // Convert m to ft
                                    return (num / 0.3048).toFixed(3);
                                }
                            }
                            return v;
                        });
                        input.value = converted.join(', ');
                    } else {
                        const currentValue = parseFloat(input.value);
                        if (!isNaN(currentValue)) {
                            if (e.target.value === 'm') {
                                // Convert ft to m
                                input.value = (currentValue * 0.3048).toFixed(3);
                            } else {
                                // Convert m to ft
                                input.value = (currentValue / 0.3048).toFixed(3);
                            }
                        }
                    }
                }
            });
        }
    });
}

// Make functions available globally for onclick handlers
window.loadForm = loadForm;
window.deleteForm = deleteForm;
window.loadTemplate = loadTemplate;
window.deleteTemplate = deleteTemplate;
window.deleteControlPoint = deleteControlPoint;
window.deleteDropdownItem = deleteDropdownItem;
window.confirmSaveTemplate = confirmSaveTemplate;
window.removePhoto = removePhoto;
window.takePhoto = takePhoto;
window.uploadPhoto = uploadPhoto;
window.updatePhotoComment = updatePhotoComment;
window.rotatePhoto = rotatePhoto;
window.getWeather = getWeather;

// ==========================================
// Get Weather from Location
// ==========================================
async function getWeather(tab) {
    const prefix = tab;
    const weatherSelect = document.getElementById(`${prefix}WeatherConditions`);
    const airTempInput = document.getElementById(`${prefix}AirTemp`);
    const windSpeedInput = document.getElementById(`${prefix}WindSpeed`);
    const windDirectionSelect = document.getElementById(`${prefix}WindDirection`);
    
    // Show loading state
    const btn = event.target;
    const originalText = btn.innerHTML;
    btn.innerHTML = '⏳ Getting weather...';
    btn.disabled = true;
    
    try {
        // Get current position
        const position = await new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation not supported'));
                return;
            }
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000 // 5 minutes cache
            });
        });
        
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        
        // Fetch weather from Open-Meteo API (free, no API key needed)
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m&temperature_unit=fahrenheit&wind_speed_unit=mph`
        );
        
        if (!response.ok) {
            throw new Error('Weather API error');
        }
        
        const data = await response.json();
        const current = data.current;
        
        // Map weather code to condition
        const weatherCondition = mapWeatherCode(current.weather_code);
        
        // Set the weather dropdown
        if (weatherSelect) {
            let optionExists = false;
            for (let option of weatherSelect.options) {
                if (option.value === weatherCondition) {
                    optionExists = true;
                    break;
                }
            }
            if (!optionExists) {
                const newOption = document.createElement('option');
                newOption.value = weatherCondition;
                newOption.textContent = weatherCondition;
                weatherSelect.appendChild(newOption);
            }
            weatherSelect.value = weatherCondition;
        }
        
        // Set air temperature
        if (airTempInput) {
            airTempInput.value = Math.round(current.temperature_2m);
        }
        
        // Set wind speed
        if (windSpeedInput) {
            windSpeedInput.value = Math.round(current.wind_speed_10m);
        }
        
        // Set wind direction
        if (windDirectionSelect) {
            const windDir = degreesToCardinal(current.wind_direction_10m);
            windDirectionSelect.value = windDir;
        }
        
        showToast(`Weather updated: ${weatherCondition}, ${Math.round(current.temperature_2m)}°F, Wind ${Math.round(current.wind_speed_10m)} MPH`, 'success');
        
    } catch (error) {
        console.error('Weather error:', error);
        if (error.code === 1) {
            showToast('Location access denied. Please enable location services.', 'error');
        } else if (error.code === 2) {
            showToast('Could not determine location. Please try again.', 'error');
        } else if (error.code === 3) {
            showToast('Location request timed out. Please try again.', 'error');
        } else {
            showToast('Could not get weather. Please try again.', 'error');
        }
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
}

// Convert wind direction degrees to cardinal direction
function degreesToCardinal(degrees) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
}

// Map Open-Meteo weather codes to condition strings
function mapWeatherCode(code) {
    const weatherCodes = {
        0: 'Clear',
        1: 'Mostly Clear',
        2: 'Partly Cloudy',
        3: 'Overcast',
        45: 'Foggy',
        48: 'Foggy',
        51: 'Drizzle',
        53: 'Drizzle',
        55: 'Drizzle',
        56: 'Freezing Rain',
        57: 'Freezing Rain',
        61: 'Light Rain',
        63: 'Rain',
        65: 'Heavy Rain',
        66: 'Freezing Rain',
        67: 'Freezing Rain',
        71: 'Light Snow',
        73: 'Snow',
        75: 'Heavy Snow',
        77: 'Snow',
        80: 'Showers',
        81: 'Showers',
        82: 'Heavy Rain',
        85: 'Snow',
        86: 'Heavy Snow',
        95: 'Thunderstorms',
        96: 'Thunderstorms',
        99: 'Thunderstorms'
    };
    return weatherCodes[code] || 'Cloudy';
}

// ==========================================
// Air Temperature Conversion
// ==========================================
function initAirTempConversion() {
    const airTempUnits = ['mbesAirTempUnit', 'sbesAirTempUnit'];
    
    airTempUnits.forEach(unitId => {
        const unitSelect = document.getElementById(unitId);
        if (unitSelect) {
            unitSelect.addEventListener('change', (e) => {
                const inputId = unitId.replace('Unit', '');
                const input = document.getElementById(inputId);
                if (input && input.value) {
                    const currentValue = parseFloat(input.value);
                    if (!isNaN(currentValue)) {
                        if (e.target.value === '°C') {
                            // Convert F to C
                            input.value = ((currentValue - 32) * 5 / 9).toFixed(1);
                        } else {
                            // Convert C to F
                            input.value = (currentValue * 9 / 5 + 32).toFixed(1);
                        }
                    }
                }
            });
        }
    });
}

// ==========================================
// Wind Speed Conversion (MPH <-> KM/H)
// ==========================================
function initWindSpeedConversion() {
    const windSpeedUnits = ['mbesWindSpeedUnit', 'sbesWindSpeedUnit'];
    
    windSpeedUnits.forEach(unitId => {
        const unitSelect = document.getElementById(unitId);
        if (unitSelect) {
            unitSelect.addEventListener('change', (e) => {
                const inputId = unitId.replace('Unit', '');
                const input = document.getElementById(inputId);
                if (input && input.value) {
                    const currentValue = parseFloat(input.value);
                    if (!isNaN(currentValue)) {
                        if (e.target.value === 'KM/H') {
                            // Convert MPH to KM/H
                            input.value = (currentValue * 1.60934).toFixed(1);
                        } else {
                            // Convert KM/H to MPH
                            input.value = (currentValue / 1.60934).toFixed(1);
                        }
                    }
                }
            });
        }
    });
}

// Update DOMContentLoaded to include new conversions
document.addEventListener('DOMContentLoaded', () => {
    initPhotoHandlers();
    initTempConversion();
    initAirTempConversion();
    initSVelConversion();
    initDepthConversion();
    initWindSpeedConversion();
});
