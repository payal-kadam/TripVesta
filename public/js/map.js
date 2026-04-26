console.log("Map JS Loaded");

const mapDiv = document.getElementById("map");

if (mapDiv) {
  const coords = JSON.parse(mapDiv.dataset.coords || "[]");
  console.log("Coords:", coords);

  if (Array.isArray(coords) && coords.length === 2) {
    const lat = coords[1];
    const lng = coords[0];

    // 🔥 WAIT for DOM + layout to settle
    window.addEventListener("load", () => {
      const map = L.map("map").setView([lat, lng], 13);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      L.marker([lat, lng])
        .addTo(map)
        .bindPopup( `📍 ${locationName}`)
        .openPopup();

      // 🔥 IMPORTANT FIX
      setTimeout(() => {
        map.invalidateSize();
      }, 200);
    });
  }
}