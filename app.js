
const NRW_BASE = "https://api.naturalresources.wales/rivers-and-seas/v1";
const PARAM_RIVER = 166;
const stations = [{"id": 4173, "name": "Aldford / Ironbridge"}, {"id": 4174, "name": "Farndon Bridge"}, {"id": 4176, "name": "Bangor-on-Dee"}, {"id": 4177, "name": "Rossett"}, {"id": 4178, "name": "Alyn Bridge"}, {"id": 4179, "name": "Lea Hall"}, {"id": 4180, "name": "Bowling Bank"}];

window.onload = () => {
  loadStations();
  loadStationData(stations[0].id);
  loadTides();
};

function loadStations() {
  const sel = document.getElementById("stationSelect");
  stations.forEach(s => {
    let o=document.createElement("option");
    o.value=s.id;
    o.textContent=s.name;
    sel.appendChild(o);
  });
  sel.onchange=()=>loadStationData(sel.value);
}

async function loadStationData(id) {
  document.getElementById("stationTitle").textContent="Loading…";
  const urlL = NRW_BASE+"/api/StationData?location="+id+"&parameter="+PARAM_RIVER;
  const urlH = NRW_BASE+"/api/StationData/historical?location="+id+"&parameter="+PARAM_RIVER;

  try {
    const r = await fetch(urlL);
    const d = await r.json();
    const item = d.data[0];
    const level = item.latestValue;
    const time = item.latestTime;

    document.getElementById("stationTitle").textContent =
      stations.find(s=>s.id==id).name;

    document.getElementById("liveLevel").textContent = level.toFixed(2)+" m";
    document.getElementById("liveUpdated").textContent = "Updated: "+time;

    const r2 = await fetch(urlH);
    const h = await r2.json();
    const rows = h.readings;

    buildChart(rows);
    document.getElementById("liveTrend").textContent = computeTrend(rows);

  } catch(e) {
    document.getElementById("liveLevel").textContent="Error";
    console.error(e);
  }
}

function computeTrend(rows) {
  if(rows.length < 2) return "→ Steady (0.000 m/hr)";
  const latest = rows[0];
  const prev = rows[1];
  const dv = latest.Value - prev.Value;
  const dt = (new Date(latest.time) - new Date(prev.time)) / 3600000;
  const rate = dv / dt;

  if(rate > 0.005) return "↑ Rising (+"+rate.toFixed(3)+" m/hr)";
  if(rate < -0.005) return "↓ Falling ("+rate.toFixed(3)+" m/hr)";
  return "→ Steady ("+rate.toFixed(3)+" m/hr)";
}

let chart = null;
function buildChart(rows) {
  const ctx=document.getElementById("riverChart").getContext("2d");
  if(chart) chart.destroy();
  chart = new Chart(ctx,{
    type:"line",
    data:{
      labels:rows.map(r=>r.time),
      datasets:[{label:"Level (m)",data:rows.map(r=>r.Value),borderWidth:2,tension:0.2}]
    }
  });
}

async function loadTides() {
  const url="https://rivertide1.onrender.com/api/tides/chester";
  const list=document.getElementById("tideList");
  list.innerHTML="<li>Loading…</li>";
  try {
    let r=await fetch(url);
    let d=await r.json();
    list.innerHTML="";
    d.tides.forEach(t=>{
      let li=document.createElement("li");
      li.textContent = t.type+" — "+t.time+" — "+t.height;
      list.appendChild(li);
    });
  } catch(e) {
    list.innerHTML="<li>Error loading tides</li>";
  }
}
