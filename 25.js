async function drawRoute(routeName){
    if(routeLine) map.removeLayer(routeLine);
    if(carMarker) map.removeLayer(carMarker);
    if(startMarker) map.removeLayer(startMarker);
    if(endMarker) map.removeLayer(endMarker);

    let coords = [];
    switch(routeName){
        case "Oran → Ghardaia": coords=[[35.697, -0.635],[32.490, 3.670]]; break;
        case "Algiers → Ghardaia": coords=[[36.753, 3.058],[32.490, 3.670]]; break;
        case "Constantine → Ghardaia": coords=[[36.365, 6.614],[32.490, 3.670]]; break;
        case "Tunisia → Ghardaia": coords=[[36.818, 10.165],[32.490, 3.670]]; break;
        default: coords=[[32.5,3.5],[32.5,3.5]]; break;
    }

    const url = `https://router.project-osrm.org/route/v1/driving/${coords[0][1]},${coords[0][0]};${coords[1][1]},${coords[1][0]}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    const data = await res.json();
    const routeCoords = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);

    // ⭐ ENABLE STAR RATING + SAVE TO LOCAL STORAGE
function enableRatings() {
    document.querySelectorAll(".box").forEach(box => {
        const driverName = box.querySelector("h3").textContent;
        const stars = box.querySelectorAll(".rating i");

        stars.forEach((star, index) => {
            star.addEventListener("click", () => {
                const rating = index + 1;

                // save rating
                let allRatings = JSON.parse(localStorage.getItem(driverName + "_allRatings") || "[]");
                allRatings.push(rating);
                localStorage.setItem(driverName + "_allRatings", JSON.stringify(allRatings));

                // update UI
                stars.forEach((s, i) => {
                    s.classList.toggle("selected", i < rating);
                });
            });

            // hover effect
            star.addEventListener("mouseover", () => {
                stars.forEach((s, i) => {
                    s.classList.toggle("hover", i <= index);
                });
            });

            star.addEventListener("mouseout", () => {
                stars.forEach(s => s.classList.remove("hover"));
            });
        });
    });
}



// 📋 ENABLE COPY BUTTON
function enableCopyButtons() {
    document.querySelectorAll(".copy-button").forEach(btn => {
        btn.addEventListener("click", () => {
            const phone = btn.parentElement.querySelector("strong").textContent;

            navigator.clipboard.writeText(phone).then(() => {
                btn.innerHTML = `<i class="fa-solid fa-check"></i> Copied!`;
                setTimeout(() => {
                    btn.innerHTML = `<i class="fa-solid fa-copy"></i> Copy`;
                }, 1200);
            });
        });
    });
}


    // --- Beautiful road line ---
    routeLine = L.polyline(routeCoords, {
        color:'#28a745', 
        weight:7,
        opacity:0.8,
        lineJoin:'round',
        dashArray:'10,5',
        className:'glowRoad'
    }).addTo(map);

    // --- Start & End markers ---
    startMarker = L.marker(routeCoords[0], {icon:L.icon({iconUrl:'https://cdn-icons-png.flaticon.com/512/69/69524.png', iconSize:[35,35]})}).addTo(map);
    endMarker = L.marker(routeCoords[routeCoords.length-1], {icon:L.icon({iconUrl:'https://cdn-icons-png.flaticon.com/512/684/684908.png', iconSize:[35,35]})}).addTo(map);

    // --- Car icon ---
    const carIcon = L.icon({iconUrl:'https://cdn-icons-png.flaticon.com/512/743/743131.png', iconSize:[40,40], iconAnchor:[20,20]});
    carMarker = L.rotatedMarker(routeCoords[0], {icon:carIcon, rotationAngle:0}).addTo(map);

    let progress = 0;
    const speed = 0.0025; // slower smoother
    function interpolate(p1,p2,t){ return [p1[0]+(p2[0]-p1[0])*t, p1[1]+(p2[1]-p1[1])*t]; }
    function moveCar(){
        if(progress>=1) return;
        const total = routeCoords.length-1;
        const index = Math.floor(progress*total);
        const t = (progress*total)-index;
        const pos = interpolate(routeCoords[index], routeCoords[index+1]||routeCoords[index], t);

        const p1 = routeCoords[index];
        const p2 = routeCoords[index+1]||p1;
        const angle = Math.atan2(p2[0]-p1[0], p2[1]-p1[1])*180/Math.PI;

        carMarker.setLatLng(pos);
        carMarker.setRotationAngle(angle);

        progress += speed;
        requestAnimationFrame(moveCar);
    }
    moveCar();
}
