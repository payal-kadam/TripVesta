const axios = require("axios");

async function getCoordinates(location) {
  const url = `https://nominatim.openstreetmap.org/search`;

  const response = await axios.get(url, {
    params: {
      q: location,
      format: "json",
      limit: 1
    },
    headers: {
      "User-Agent": "wanderlust-app" // REQUIRED by OSM
    }
  });

  if (response.data.length === 0) return null;

  return [
    parseFloat(response.data[0].lon),
    parseFloat(response.data[0].lat)
  ];
}