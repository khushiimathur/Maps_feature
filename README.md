# Route Review & Suggestion MVP

A hackathon project for a web-based route review and suggestion system. Step 1 focuses on displaying multiple routes on an interactive map using Mapbox.

## 🎯 APIs Used

### 1. **Mapbox Directions API** ✅

- **What it does:** Fetches 2-3 alternative routes between two coordinates
- **Input:** Source coordinates + Destination coordinates
- **Output:**
  - Route polylines (path on map)
  - Duration & distance
  - Step-by-step instructions
- **Cost:** Free tier: 600 requests/month
- **Endpoint:** `https://api.mapbox.com/directions/v5/mapbox/driving/{lng1},{lat1};{lng2},{lat2}`

### 2. **Mapbox Geocoding API** ✅

- **What it does:** Converts address text → [longitude, latitude] coordinates
- **Input:** "Times Square, NY" or "42.356, -71.062"
- **Output:** Coordinates + bbox + place name
- **Cost:** Free tier: 600 requests/month
- **Endpoint:** `https://api.mapbox.com/geocoding/v5/mapbox.places/{location}`

### 3. **Mapbox Navigation SDK** (Future)

- **What it does:** Real-time turn-by-turn navigation with voice
- **Use case:** Step 2+ when implementing route following
- **Features:** Distance to next turn, current street name, lane guidance

## Current Features (Step 1)

✅ **Map Display**

- Interactive Mapbox map centered on NYC (default)
- Navigation controls for zoom and pan

✅ **Route Search**

- Input source and destination locations
- Display 2-3 alternative routes visually on the map

✅ **Route Visualization**

- Each route drawn with unique color polylines
- Route information cards showing:
  - Duration (in minutes)
  - Distance (in km)
  - Unique route_id
  - Route description

✅ **Modular Code Structure**

- Organized components: `RouteInput`, `RouteDisplay`, `MapContainer`
- Utility services: `mapService.js`, `routeParser.js`
- Clear separation of concerns for future extensibility

## 🛠️ Setup Instructions

### Prerequisites

- Node.js 16+
- npm or yarn
- **Mapbox Account** (free tier available)

### Installation & Getting Real Routes

#### Step 1: Get Mapbox API Token

1. Sign up at **[mapbox.com](https://mapbox.com)** (free account)
2. Go to **Tokens** page: `https://account.mapbox.com/tokens/`
3. Click **Create a token**
4. Name it (e.g., "Route MVP")
5. **Enable these scopes:**
   - ✅ `styles:read` (for map styling)
   - ✅ `directions:read` (for route directions)
   - ✅ `geocoding:search` (for address lookup)
6. Create token and **copy it**

#### Step 2: Add Token to Project

1. Navigate to project folder:

   ```bash
   cd maps_project
   ```

2. Edit `.env` file (create if missing):
   ```
   VITE_MAPBOX_TOKEN=pk_YOUR_ACTUAL_TOKEN_HERE
   ```
   Replace `pk_YOUR_ACTUAL_TOKEN_HERE` with your copied token

#### Step 3: Install & Run

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Start development server:**

   ```bash
   npm run dev
   ```

3. **Open browser:**
   - Navigate to `http://localhost:3000`
   - Enter real locations: **"Times Square, NY"** → **"Central Park, NY"**
   - See real routes appear on the map! 🎉

### Without Real Mapbox Token (Demo Mode)

If you want to test without API key:

1. App will use **3 dummy routes** with NYC coordinates
2. Good for checking UI/UX
3. Routes won't update with real locations
4. No navigation tracking yet

## 📁 Project Structure

```
src/
├── components/
│   ├── MapContainer.jsx      # Main component managing map & routes
│   ├── RouteInput.jsx        # Form for source/destination input
│   └── RouteDisplay.jsx      # Route cards display
├── services/
│   ├── mapService.js         # Mapbox initialization & route drawing
│   └── routeParser.js        # Route data parsing & dummy generator
├── styles/
│   └── App.css              # Styling (minimal, functional)
├── utils/
│   └── constants.js         # API keys & config constants
├── App.jsx                  # Root component
└── main.jsx                 # React entry point
```

## 🚀 How It Works

1. **User enters** source and destination in the form
2. **App fetches** 2-3 routes (dummy for MVP, real API ready)
3. **Routes are drawn** on map as colored polylines:
   - 🔴 Red: Fastest route (width 3)
   - 🔷 Teal: Scenic route (width 2)
   - 🔵 Blue: Alternative route (width 2)
4. **Route cards** show duration, distance, and unique route_id
5. **Hover effects** highlight routes on both map and cards

## 📊 Route Data Format

Each route follows this structure for future extension:

```javascript
{
  route_id: "route_1_1705000000000",        // Unique identifier
  polyline: [[-74.006, 40.7128], ...],      // Coordinate array
  duration: 28,                              // Minutes
  distance: 8.5,                             // Kilometers
  name: "Fastest Route",                     // Display name
  description: "Via FDR Drive"               // Route description
}
```

## 🔮 Future Extensions (Step 2+)

🚧 **Not in Step 1, but prepared for:**

### Route Segmentation

- Break each route into street segments
- Store segment-level data for analysis

### Safety Reviews

- Community safety ratings per segment
- Visual highlighting of unsafe patches
- User-submitted incident reports

### Road Quality

- Surface condition ratings
- Traffic pattern history
- Weather impact analysis

### Authentication

- User accounts for review tracking
- Reputation system for reviewers

### Backend Integration

- Replace dummy routes with real Mapbox Directions API
- Store reviews in database
- User preference learning

## 💡 Development Notes

### Mapbox Setup

- Currently using dummy token for MVP
- Replace with real token in `src/utils/constants.js`
- Geocoding API required for real address-to-coordinates conversion

### Dummy Routes

- Routes are generated in `src/services/routeParser.js`
- Based on default NYC coordinates
- Replace function call with real API when needed

### Styling Strategy

- Minimal CSS, functional layout
- Flexbox for responsive design
- Easy to customize colors and layouts
- Mobile responsive at 768px breakpoint

## 🎮 Testing the MVP

### Real Routes (with Mapbox token)

**Example Input:**

- From: `Times Square, NY`
- To: `Central Park, NY`

**Expected Output:**

- 3 colored routes drawn on interactive map
- Route cards showing different durations (~15-25 mins)
- Clickable routes with hover effects
- Green marker (A) at Times Square
- Red marker (B) at Central Park

**Try these:**

- `Manhattan Bridge, NY` → `Brooklyn Bridge, NY`
- `Newark Airport, NJ` → `Times Square, NY`
- Coordinates: `-74.006,40.7128` → `-73.935,40.7614` (NYC)

### Dummy Routes (without token)

App automatically uses 3 pre-set NYC routes as fallback:

- Different durations: 28, 32, 34 minutes
- Good for testing UI without API calls
- Markers stay at NYC default locations

## 📝 Code organization for future devs

All components are designed to be extended:

- `MapContainer`: Add route selection, filtering logic
- `RouteDisplay`: Add detailed view, reviews panel
- `mapService`: Add real API calls, advanced drawing
- `routeParser`: Add segment parsing, safety analysis

## 🐛 Known Limitations (Step 1)

- Dummy routes use hardcoded NYC coordinates
- No real address geocoding (for MVP demo)
- Mapbox token is placeholder
- Routes don't update with real location data
- No backend storage

**These are intentional for Step 1 MVP scope** ✓

## 📦 Dependencies

- **react**: UI framework
- **react-dom**: React rendering
- **mapbox-gl**: Interactive map library
- **vite**: Fast build tool
- **@vitejs/plugin-react**: React support for Vite

## 🚢 Building for Production

```bash
npm run build
```

Generated optimized files in `dist/` folder.

## � Troubleshooting

### Routes not showing on map?

- ✅ **Check token**: Is your `.env` file valid?
- ✅ **Check address**: Try with exact city names
- ✅ **Check browser console**: Look for API errors
- ✅ **Try coordinates**: Use `-74.006,40.7128` (longitude,latitude format)

### "Only descriptions visible"?

- **Map not loading**: Ensure Mapbox token is in `.env`
- **Routes not drawing**: Check Mapbox API response in browser DevTools
- **Markers missing**: Verify geocoding returned valid coordinates

### Getting 401 Unauthorized?

- Token is invalid or missing
- Token doesn't have required scopes (directions:read, geocoding:search)
- Recreate token with all scopes enabled

### Getting 429 Too Many Requests?

- Exceeded free tier limit (600/month)
- Upgrade to paid plan or reset next month

## �📄 License

MIT - Feel free to extend and modify!

---

**Happy Hackathoning! 🎉**

For Step 2, we'll add community reviews and safety features to each route segment.
