# jQuery Lucky Spin Wheel

A customizable spin wheel component for jQuery with easy backend integration.

## 🎯 For Backend Developers

This repository contains a **ready-to-use package** for backend integration.

### Quick Start

```bash
# Copy the package to your project
cp -r simple-package /path/to/your/project/

# Test immediately (works with mock data)
open simple-package/index.html

# Configure your API
# Edit simple-package/config.js with your API endpoints

# Done! 🎉
```

## 📦 What's Included

### `simple-package/` - Ready for Backend Integration

Complete standalone package with:
- ✅ No build tools needed
- ✅ Works with mock data out of the box
- ✅ Easy API configuration
- ✅ Fully responsive UI with modal and confetti
- ✅ Complete documentation

**Files:**
```
simple-package/
├── index.html          # Main page (ready to use)
├── config.js          # ⭐ Edit this for your API
├── app.js             # Logic (no changes needed)
├── README.md          # Complete documentation
├── css/               # Styles
├── js/                # Plugin
└── assets/            # Images
```

### `demo/` - Working Demo

Interactive demo showing all features:
- Full responsive design
- Modal with confetti animation
- Mock API integration example

### `src/` - Plugin Source Files

Core plugin files if you want to customize:
- `jquery-lucky-spin-wheel.js` - Plugin core
- `jquery-lucky-spin-wheel.css` - Plugin styles

---

## 🚀 For Backend Developers

### 1. Copy the Package

```bash
cp -r simple-package /your/project/spin-wheel
```

### 2. Test with Mock Data

```bash
cd simple-package
open index.html
```

Works immediately! No setup needed.

### 3. Configure Your API

Edit `config.js`:

```javascript
const API_CONFIG = {
    USE_REAL_API: true,
    BASE_URL: 'https://your-api.com/api',
    ENDPOINTS: {
        GET_ITEMS: '/spin/items',
        SPIN: '/spin/result'
    }
};
```

### 4. That's It! 🎉

Full integration guide: **[BACKEND_INTEGRATION.md](BACKEND_INTEGRATION.md)**

---

## 🔌 API Requirements

Your backend needs just **2 endpoints**:

### GET `/api/spin/items`

Returns list of items for the wheel.

```json
{
  "items": [
  // {
    // 	id: id,
    // 	label: tên trên slice,
    // 	color: màu background trên slice,
    // 	textColor: màu text trên slice,
    // 	value: value,
    // 	image: hình,
    // 	imageSize: size hình
  // },
    // {
		// 	id: 1,
		// 	label: 'Green',
		// 	color: '#fee4a7',
		// 	textColor: '',
		// 	value: 'hoa-hiep',
		// 	image: 'https://picsum.photos/200/300',
		// 	imageSize: 80
		// },
  ]
}
```

### POST `/api/spin/result`

Returns which item wins.

```json
{
  "itemId": 1,
  "itemLabel": "Prize 1"
}
```

Complete API specs in `simple-package/README.md`

---

## ✨ Features

- 🎨 **Beautiful UI** - Professional design with animations
- 📱 **Fully Responsive** - Mobile, tablet, desktop
- 🎊 **Confetti Effect** - Celebration animation on win
- 🔄 **Easy Integration** - Just 2 API endpoints
- 🔧 **Mock Mode** - Test without backend
- 🔐 **Auth Support** - Bearer token authentication
- ⚡ **Lightweight** - Only ~150KB
- 🚫 **No Build Tools** - Works immediately


## 🎯 Use Cases

- Promotional campaigns
- Lucky draws
- Gamification
- Prize wheels
- Spin-to-win promotions
- Event giveaways

---

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

---

## 📦 Package Size

- Total: ~150KB (very lightweight)
- No dependencies to install
- All libraries loaded from CDN

---

## 📄 License

MIT

---

## 🚀 Quick Deploy

```bash
# Copy to your backend project
cp -r simple-package /path/to/project/

# Update API config
nano simple-package/config.js

# Deploy with your backend
# That's it!
```

---

## 💡 Example Integration

### Node.js/Express

```javascript
app.get('/api/spin/items', (req, res) => {
    res.json({
        items: [
            { id: 1, label: 'Prize 1', color: '#fee4a7' },
            { id: 2, label: 'Prize 2', color: '#ffd700' }
        ]
    });
});

app.post('/api/spin/result', (req, res) => {
    const items = req.body.items;
    const winner = items[Math.floor(Math.random() * items.length)];
    res.json({ itemId: winner.id, itemLabel: winner.label });
});
```

More examples in [BACKEND_INTEGRATION.md](BACKEND_INTEGRATION.md)

---

## 🎉 That's It!

The `simple-package/` folder contains everything your backend team needs to integrate the spin wheel. No complex setup, no build tools - just copy, configure, and go!

**Ready to integrate?** See [BACKEND_INTEGRATION.md](BACKEND_INTEGRATION.md)
