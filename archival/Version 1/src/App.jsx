import { useState } from "react";
import "./App.css";

function App() {
  const [search, setSearch] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);

  const locations = [
    "Library",
    "Study Areas",
    "Computer Labs",
    "Dining",
    "Academic Buildings",
    "Dormitories",
    "Sports Facilities",
    "Administrative Offices",
    "Dining Halls",
    "Recreational Areas",
    "Parking Lots",
    "Medical Facilities",
    "Cultural Centers",
    "Student Services",
  ];



  const filteredLocations = locations.filter((location) =>
    location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <main className="main-content">

        {/* Main 3D area */}
        <div className="map-area">

          <div className={`page-title ${panelOpen ? "title-open" : "title-closed"}`}>
          <h1>WIT Virtual Campus</h1>

        {/* Search stays on the main page */}
          <input
            type="text"
            placeholder="Search locations..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            />
        </div>

          <h2>Map</h2>
          <p>PLACEHOLDER FOR  MAP</p>

        </div>


        {/* Slide-out location panel */}
        <aside
          className={`location-panel ${
            panelOpen ? "panel-open" : "panel-closed"
          }`}
        >
          <h2>Pouplar catagories</h2>

          {filteredLocations.map((location) => (
            <button
              key={location}
              className="location-button"
            >
              {location}
            </button>
          ))}
        </aside>

        {/* Pull-out tab */}
        <button
          className={`panel-tab ${
            panelOpen ? "tab-open" : "tab-closed"
          }`}
          onClick={() => setPanelOpen(!panelOpen)}
        >
          {panelOpen ? "‹" : "›"}
        </button>

      </main>
    </div>
  );
}

export default App;