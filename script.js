// Helper function to generate a color gradient based on Earthquake Magnitude
// Mag 2.5 = Yellow/Green, Mag 8+ = Deep Red
function getColorByMagnitude(mag) {
    const minMag = 2.5;
    const maxMag = 8.0;
    const normalized = Math.max(0, Math.min(1, (mag - minMag) / (maxMag - minMag)));
    
    // HSL: 60 is Yellow, 0 is Red. We transition from yellow to red based on magnitude.
    const hue = (1 - normalized) * 60; 
    return `hsl(${hue}, 100%, 50%)`;
}
// 1. Initialize the Globe
const myGlobe = Globe()
    (document.getElementById('globe-container'))
    .globeImageUrl('//unpkg.com/three-globe/example/img/earth-night.jpg') // Dark earth texture
    .bumpImageUrl('//unpkg.com/three-globe/example/img/earth-topology.png') // Adds 3D terrain bumps
    .backgroundImageUrl('//unpkg.com/three-globe/example/img/night-sky.png') // Starry sky background
    .pointLat(d => d.geometry.coordinates[1]) // Latitude from GeoJSON
    .pointLng(d => d.geometry.coordinates[0]) // Longitude from GeoJSON
    // Dynamic height based on magnitude
    .pointAltitude(d => Math.max(0.01, (d.properties.mag - 2.5) * 0.1)) 
    // Dynamic radius based on magnitude
    .pointRadius(d => Math.max(0.2, (d.properties.mag - 2.5) * 0.4)) 
    .pointColor(d => getColorByMagnitude(d.properties.mag))
    .pointResolution(32) // Makes points rounder
    // HTML returned for the tooltip when hovering over a point
    .pointLabel(d => {
        const date = new Date(d.properties.time);
        return `
            <div class="tooltip-title">Magnitude ${d.properties.mag.toFixed(1)}</div>
            <div class="tooltip-info">
                <strong>Location:</strong> ${d.properties.place}<br>
                <strong>Time:</strong> ${date.toLocaleString()}<br>
                <strong>Depth:</strong> ${d.geometry.coordinates[2]} km
            </div>
        `;
    });
// 2. Configure Globe Controls for a cinematic feel
myGlobe.controls().autoRotate = true;
myGlobe.controls().autoRotateSpeed = 0.6;
myGlobe.controls().enablePan = false; // Disable panning so earth stays centered
myGlobe.controls().minDistance = 120; // How close user can zoom
myGlobe.controls().maxDistance = 400; // How far user can zoom
// 3. Handle window resizing to keep it full screen
window.addEventListener('resize', () => {
    myGlobe.width(window.innerWidth);
    myGlobe.height(window.innerHeight);
});
// 4. Fetch Live Data from USGS Earthquake API
// This endpoint returns all earthquakes > Mag 2.5 in the last 30 days
const API_URL = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_month.geojson';
fetch(API_URL)
    .then(res => res.json())
    .then(data => {
        // Feed the GeoJSON features array to the globe
        myGlobe.pointsData(data.features);
        
        // Update the UI with total loaded earthquakes
        document.getElementById('eq-count').innerText = data.features.length;
        
        // Add a cool zoom-in animation when data loads
        // Initial zoom is far, it animates to altitude 2 over 3 seconds
        myGlobe.pointOfView({ altitude: 2.5 }, 3000);
    })
    .catch(error => {
        console.error("Error fetching earthquake data: ", error);
        document.getElementById('eq-count').innerText = 'Error';
    });
