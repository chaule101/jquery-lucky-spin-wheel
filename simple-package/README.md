# Spin Wheel - Simple Integration Package

This is a standalone package for backend developers to easily integrate the spin wheel with their API.

## 📦 What's Included

```
simple-package/
├── index.html              # Main HTML file (ready to use)
├── config.js              # API configuration (EDIT THIS!)
├── app.js                 # Application logic (no changes needed)
├── css/
│   ├── jquery-lucky-spin-wheel.css
│   └── style.css
├── js/
│   └── jquery-lucky-spin-wheel.js
└── assets/
    └── greek-key-pattern.png
```

## 🚀 Quick Start

### 1. Copy to Your Project

Copy the entire `simple-package` folder to your project:

```bash
cp -r simple-package /path/to/your/project/
```

### 2. Test with Mock Data (Optional)

Open `index.html` in your browser - it works out of the box with mock data!

```bash
# Open directly in browser
open index.html

# Or serve with a local server
python3 -m http.server 8000
# Then visit: http://localhost:8000
```

### 3. Configure Your API

Edit `config.js` to connect to your backend:

```javascript
const API_CONFIG = {
    // Change to true when ready
    USE_REAL_API: true,

    // Your API base URL
    BASE_URL: 'https://your-api-domain.com/api',

    ENDPOINTS: {
        GET_ITEMS: '/spin/items',
        SPIN: '/spin/result'
    },

    // If your API needs authentication
    AUTH: {
        ENABLED: true,
        TOKEN: 'your-bearer-token'
    }
};
```

### 4. Done! 🎉

That's it! The wheel will now use your real API.

---

## 🔌 API Requirements

### Endpoint 1: Get Items

**GET** `/api/spin/items`

**Response:**
```json
{
  "items": [
    {
      "id": 1,
      "label": "Prize 1",
      "color": "#fee4a7",
      "textColor": "#000000",
      "value": "prize-1",
      "image": "https://example.com/image1.jpg",
      "imageSize": 80
    },
    {
      "id": 2,
      "label": "Prize 2",
      "color": "#ffd700",
      "textColor": "#8B4513",
      "value": "prize-2",
      "image": "https://example.com/image2.jpg",
      "imageSize": 80
    }
  ]
}
```

**Item Properties:**
- `id` *(required)*: Unique identifier
- `label` *(required)*: Display name
- `color` *(optional)*: Background color (hex)
- `textColor` *(optional)*: Text color (hex)
- `value` *(optional)*: Custom value
- `image` *(optional)*: Image URL
- `imageSize` *(optional)*: Image size in pixels (default: 60)

---

### Endpoint 2: Spin Result

**POST** `/api/spin/result`

**Request:**
```json
{
  "items": [
    { "id": 1, "label": "Prize 1" },
    { "id": 2, "label": "Prize 2" }
  ]
}
```

**Response:**
```json
{
  "itemId": 2,
  "itemLabel": "Prize 2"
}
```

**Important:** `itemId` must match one of the IDs from the GET items response.

---

## ⚙️ Configuration Options

### Basic Configuration

```javascript
// config.js
const API_CONFIG = {
    USE_REAL_API: true,
    BASE_URL: 'https://api.example.com',
    ENDPOINTS: {
        GET_ITEMS: '/spin/items',
        SPIN: '/spin/result'
    }
};
```

### With Authentication

```javascript
const API_CONFIG = {
    USE_REAL_API: true,
    BASE_URL: 'https://api.example.com',

    AUTH: {
        ENABLED: true,

        // Option 1: Static token
        TOKEN: 'your-bearer-token',

        // Option 2: Dynamic token (recommended)
        getToken: function() {
            return localStorage.getItem('auth_token');
        }
    }
};
```

### Custom Headers

```javascript
const API_CONFIG = {
    HEADERS: {
        'Content-Type': 'application/json',
        'X-Custom-Header': 'custom-value',
        'X-Client-Version': '1.0.0'
    }
};
```

---

## 🎨 Customization

### Change Wheel Appearance

Edit in `app.js` (line ~130):

```javascript
$('#spinWheel').spinWheel({
    items: items,
    size: 600,                    // Wheel size
    spinButtonText: 'SPIN',       // Button text
    segmentColor: '#fee4a7',      // Default segment color
    textColor: '#a88a43',         // Default text color
    fontSize: 18,                 // Font size
    duration: 8000,               // Spin duration (ms)
    spins: 10                     // Number of rotations
});
```

### Change Colors

Edit `config.js` mock data or your API response:

```javascript
{
    id: 1,
    label: 'Prize 1',
    color: '#FF6B6B',        // Segment background
    textColor: '#FFFFFF'     // Text color
}
```

### Change Modal Styling

Edit `css/style.css` - all modal styles are there with comments.

---

## 🐛 Troubleshooting

### Issue: CORS Error

**Problem:** Browser blocks API requests from different domain

**Solution:** Backend must enable CORS:

```javascript
// Express.js example
app.use(cors({
    origin: 'https://your-frontend-domain.com'
}));
```

### Issue: Items Not Loading

**Check:**
1. API endpoint is correct in `config.js`
2. API returns correct JSON format
3. Check browser console for errors
4. Test API with Postman/curl first

### Issue: Wrong Item Wins

**Check:**
- API returns `itemId` that exists in items list
- IDs match exactly (check for string vs number)

### Issue: Modal Not Showing

**Check:**
- All CSS files are loaded
- Check browser console for JavaScript errors
- Tailwind CSS CDN is loading

---

## 📱 Features

✅ **Responsive Design** - Works on mobile, tablet, desktop
✅ **Smooth Animations** - Beautiful spin and confetti effects
✅ **Modal Dialog** - Professional winner announcement
✅ **API Integration** - Easy backend connection
✅ **Mock Mode** - Test without backend
✅ **Authentication** - Bearer token support
✅ **Error Handling** - Graceful fallbacks
✅ **Cross-browser** - Works on all modern browsers

---

## 🔒 Security Notes

1. **HTTPS:** Always use HTTPS in production
2. **Token Storage:** Store auth tokens securely (not in code)
3. **CORS:** Configure CORS properly on backend
4. **Validation:** Backend should validate all requests
5. **Rate Limiting:** Prevent abuse with rate limits

---

## 📚 Dependencies

All loaded from CDN (no installation needed):

- jQuery 3.7.1
- Canvas Confetti 1.9.2
- Tailwind CSS (latest)

---

## 🆘 Need Help?

### Quick Debug Checklist

1. Open browser console (F12)
2. Check for error messages
3. Verify `USE_REAL_API` setting
4. Test API endpoints separately
5. Check network tab for failed requests

### Common Fixes

```javascript
// If your API returns array directly (not { items: [...] })
// app.js already handles this!

// If your API uses different field names
// Modify in app.js around line 50-55

// If you need custom error handling
// Add logic in app.js catch blocks
```

---

## 📄 File Sizes

- Total package: ~150KB
- Plugin JS: ~45KB
- Plugin CSS: ~12KB
- Style CSS: ~5KB
- HTML: ~4KB
- Config + App: ~10KB

---

## 🎯 Backend Developer Checklist

- [ ] Copy `simple-package/` to project
- [ ] Update `config.js` with API endpoints
- [ ] Test with mock data first (`USE_REAL_API: false`)
- [ ] Implement GET `/items` endpoint
- [ ] Implement POST `/spin` endpoint
- [ ] Enable CORS on backend
- [ ] Test with real API (`USE_REAL_API: true`)
- [ ] Add authentication if needed
- [ ] Deploy and enjoy! 🎉

---

## 📖 Example Integration

### Node.js/Express Backend

```javascript
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Get items endpoint
app.get('/api/spin/items', (req, res) => {
    const items = [
        { id: 1, label: 'Prize 1', color: '#fee4a7' },
        { id: 2, label: 'Prize 2', color: '#ffd700' },
        { id: 3, label: 'Prize 3', color: '#fee4a7' }
    ];
    res.json({ items });
});

// Spin result endpoint
app.post('/api/spin/result', (req, res) => {
    const { items } = req.body;

    // Your logic to determine winner
    const winner = items[Math.floor(Math.random() * items.length)];

    res.json({
        itemId: winner.id,
        itemLabel: winner.label
    });
});

app.listen(3000, () => {
    console.log('API running on port 3000');
});
```

---

## ✨ That's It!

You now have a fully functional spin wheel ready to integrate with your backend API. No build tools, no complex setup - just copy, configure, and go!

**Questions?** Check the console logs - they're very detailed! 🔍
