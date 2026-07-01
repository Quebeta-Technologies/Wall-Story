// ============================================================================
// THE WALL STORY — Backend Server
// ============================================================================
// Setup:  npm install
// Run:    node server.js
// Open:   http://localhost:3000
// ============================================================================

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets (images, video, etc.)
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// Serve the frontend HTML file
app.use(express.static(path.join(__dirname, 'public')));

// ============================================================================
// API: Contact form endpoint (saves lead to leads.json)
// ============================================================================
app.post('/api/contact', (req, res) => {
  try {
    const lead = {
      id: Date.now(),
      firstName: req.body.firstName || '',
      lastName: req.body.lastName || '',
      email: req.body.email || '',
      phone: req.body.phone || '',
      service: req.body.service || '',
      message: req.body.message || '',
      submittedAt: new Date().toISOString()
    };

    const leadsFile = path.join(__dirname, 'leads.json');
    let leads = [];
    if (fs.existsSync(leadsFile)) {
      try { leads = JSON.parse(fs.readFileSync(leadsFile, 'utf-8')); } catch (e) { leads = []; }
    }
    leads.push(lead);
    fs.writeFileSync(leadsFile, JSON.stringify(leads, null, 2));

    console.log('New lead received:', lead);
    res.json({ success: true, message: 'Thank you. Our design consultant will reach out within 24 hours.' });
  } catch (err) {
    console.error('Contact error:', err);
    res.status(500).json({ success: false, message: 'Something went wrong. Please try calling us directly.' });
  }
});

// ============================================================================
// API: View all leads (admin peek — add auth before going to production)
// ============================================================================
app.get('/api/leads', (req, res) => {
  const leadsFile = path.join(__dirname, 'leads.json');
  if (!fs.existsSync(leadsFile)) return res.json([]);
  try { res.json(JSON.parse(fs.readFileSync(leadsFile, 'utf-8'))); }
  catch (e) { res.json([]); }
});

// ============================================================================
// Fallback: serve index.html for any unmatched route (SPA-friendly)
// ============================================================================
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ============================================================================
// START
// ============================================================================
app.listen(PORT, () => {
  console.log('\n═══════════════════════════════════════════════════');
  console.log('  ✦  THE WALL STORY  ✦');
  console.log('  Running at:  http://localhost:' + PORT);
  console.log('  Contact API: POST /api/contact');
  console.log('  View leads:  GET  /api/leads');
  console.log('═══════════════════════════════════════════════════\n');
});
