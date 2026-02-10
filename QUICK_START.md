# Quick Start Guide - APIs & Route Display

## 📍 Your Question: "Which API should I use and why routes/maps aren't showing?"

## Answer:

### **APIs Used in This Project**

| API                   | Purpose        | What it does                                  |
| --------------------- | -------------- | --------------------------------------------- |
| **Mapbox Directions** | Route finding  | Takes 2 coordinates → Returns 2-3 route paths |
| **Mapbox Geocoding**  | Address lookup | Converts "Times Square" → [-73.98, 40.76]     |
| **Mapbox Maps GL**    | Map rendering  | Shows interactive map + draws routes on it    |

---

## 🚀 Why Routes Weren't Displaying

**Problem:** The default code used a dummy API key, so:

1. ❌ Map wouldn't load properly
2. ❌ API calls would fail
3. ❌ Only descriptions showed, not actual routes

**Solution:** Use a real Mapbox token!

---

## ✅ Quick Setup (5 minutes)

### 1. Get Real Mapbox Token

```
Go to: https://account.mapbox.com/tokens/
Click: Create token
Scopes needed:
  ✓ styles:read
  ✓ directions:read
  ✓ geocoding:search
Copy token (looks like: pk_pk_test_abc123...)
```

### 2. Add to Project

Edit `.env` file:

```
VITE_MAPBOX_TOKEN=pk_test_YOUR_TOKEN_HERE
```

### 3. Run Project

```powershell
npm install
npm run dev
```

### 4. Test

- Open: http://localhost:3000
- Enter: `Times Square, NY` → `Central Park, NY`
- See: 3 colored routes on map! 🎉

---

## 🗺️ How It Works (Step by Step)

```
User Input: "Times Square" → "Central Park"
    ↓
Geocoding API converts addresses to coordinates
    ↓
Directions API fetches 3 route options
    ↓
Routes drawn as colored polylines on map
    ↓
Route cards show duration & distance
```

### API Calls Made:

**Call 1: Geocoding Source**

```
https://api.mapbox.com/geocoding/v5/mapbox.places/Times%20Square%2C%20NY
→ Returns: [-73.985, 40.758]
```

**Call 2: Geocoding Destination**

```
https://api.mapbox.com/geocoding/v5/mapbox.places/Central%20Park%2C%20NY
→ Returns: [-73.9687, 40.7829]
```

**Call 3: Get Routes**

```
https://api.mapbox.com/directions/v5/mapbox/driving/-73.985,40.758;-73.9687,40.7829
→ Returns: [route1, route2, route3] with polylines
```

---

## 🎯 For Route Following (Step 2+)

To actually **follow routes on the road** in real-time:

### Option A: Mapbox Navigation SDK

```javascript
// Real-time navigation with voice guidance
import MapboxDirections from "@mapbox/mapbox-gl-directions";

// Shows:
// - Current position
// - Distance to next turn
// - Street names
// - Lane guidance
```

### Option B: Mapbox GL (built-in)

```javascript
// Manual implementation using:
// - User Location (Geolocation API)
// - Snap-to-route logic
// - Progress tracking along polyline
```

### Option C: Third-party

- Google Maps Navigation SDK
- Apple Maps
- Mapillary for road imagery

---

## 📊 What Each Component Does Now

| Component          | Uses         | Returns                   |
| ------------------ | ------------ | ------------------------- |
| `RouteInput.jsx`   | User form    | Source + Destination text |
| `mapService.js`    | Mapbox APIs  | Routes with polylines     |
| `routeParser.js`   | Raw API data | Structured route objects  |
| `MapContainer.jsx` | Everything   | Renders map + routes      |
| `RouteDisplay.jsx` | Route data   | Cards with info           |

---

## 💡 Troubleshooting

### Map shows gray area?

- `.env` VITE_MAPBOX_TOKEN is wrong
- Check browser console for errors
- Verify token has `styles:read` scope

### Routes don't appear?

- Check if geocoding worked (search console)
- Verify API token has `directions:read` scope
- Try with coordinates instead: `-74.006,40.7128;-73.935,40.7614`

### Only descriptions visible?

- Map CSS issue or map didn't initialize
- Check `.map-container` width/height
- Refresh browser & clear cache

---

## 📈 Next Steps (Step 2)

Once routes display properly, you can add:

```javascript
1. Route Segmentation
   - Break polylines into street segments
   - Store segment-level metadata

2. Safety Reviews
   - Add rating per segment
   - Highlight unsafe areas in red

3. Community Feedback
   - Collect user incident reports
   - Aggregate safety scores

4. Real Navigation
   - Track user position
   - Update progress on route
   - Give turn-by-turn directions
```

---

## 🔑 Key Files to Edit

- `.env` - Add your Mapbox token here
- `src/services/mapService.js` - Route fetching logic
- `src/components/MapContainer.jsx` - Map initialization
- `src/services/routeParser.js` - Route data parsing

---

**Now go get that Mapbox token and see real routes! 🚗**
