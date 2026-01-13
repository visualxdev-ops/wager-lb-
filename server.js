import express from "express";
import fetch from "node-fetch";

const app = express();
const PORT = process.env.PORT || 3000;

// ================= DATE LOGIC =================
// Start war vor 2 Tagen
const startDate = new Date();
startDate.setDate(startDate.getDate() - 2);

// Ende = Start + 14 Tage
const endDate = new Date(startDate);
endDate.setDate(startDate.getDate() + 14);

const formatDate = (d) => d.toISOString().split("T")[0];

const START_AT = formatDate(startDate);
const END_AT = formatDate(endDate);

// ================= API =================
const API_KEY = "fykab63cd2meb2fi6f2oydxaj3tzi8w6";
const API_URL =
  `https://api.roulobets.com/v1/external/affiliates` +
  `?start_at=${START_AT}&end_at=${END_AT}&key=${API_KEY}`;

// ================= API ROUTE =================
app.get("/api/wager", async (req, res) => {
  try {
    const r = await fetch(API_URL);
    const j = await r.json();
    res.json(j);
  } catch {
    res.status(500).json({ error: "API error" });
  }
});

// ================= FRONTEND =================
app.get("/", (req, res) => {
  res.setHeader("Content-Type", "text/html");
  res.end(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Wager Leaderboard</title>
<style>
body{margin:0;font-family:Arial;background:#0a0a0f;color:#fff}
header{background:#151529;padding:20px;text-align:center}
h1{margin:0;color:#00eaff}
.countdown{margin-top:8px;color:#ffe600;font-size:18px}
.period{margin-top:4px;color:#9aa4ff;font-size:14px}
table{width:80%;margin:40px auto;border-collapse:collapse}
th,td{padding:12px;text-align:center}
th{background:#1c1c28;color:#7fdfff}
tr:nth-child(even){background:#0f0f1a}
tr:nth-child(odd){background:#11111d}
.rank{color:#ffe600;font-weight:bold}
.user{color:#00ffd5;font-weight:bold}
.amount{color:#00ff7b}
</style>
</head>
<body>

<header>
  <h1>Wager Leaderboard</h1>
  <div class="countdown" id="cd"></div>
  <div class="period">Period: ${START_AT} → ${END_AT}</div>
</header>

<table>
<thead>
<tr><th>#</th><th>User</th><th>Total Wager</th></tr>
</thead>
<tbody id="lb">
<tr><td colspan="3">Loading...</td></tr>
</tbody>
</table>

<script>
const END = new Date("${END_AT}T23:59:59").getTime();

function updateCountdown(){
  const now = Date.now();
  const diff = END - now;

  if (diff <= 0){
    document.getElementById("cd").innerText = "Leaderboard ended";
    return;
  }

  const d = Math.floor(diff / (1000*60*60*24));
  const h = Math.floor(diff / (1000*60*60)) % 24;
  const m = Math.floor(diff / (1000*60)) % 60;

  document.getElementById("cd").innerText =
    "Ends in " + d + "d " + h + "h " + m + "m";
}

async function load(){
  try {
    const r = await fetch("/api/wager");
    const j = await r.json();
    const d = Array.isArray(j) ? j : (j.data || []);

    const tb = document.getElementById("lb");
    tb.innerHTML = "";

    if (!d.length){
      tb.innerHTML = "<tr><td colspan='3'>No data</td></tr>";
      return;
    }

    d.sort((a,b)=>(b.wager||0)-(a.wager||0)).forEach((p,i)=>{
      tb.innerHTML +=
        "<tr><td class='rank'>"+(i+1)+"</td>" +
        "<td class='user'>"+(p.username||p.user||'Unknown')+"</td>" +
        "<td class='amount'>"+Number(p.wager||0).toLocaleString()+" €</td></tr>";
    });
  } catch {
    console.error("Fehler beim Laden der Daten");
  }
}

updateCountdown();
setInterval(updateCountdown, 60000); // Countdown jede Minute updaten
load();
setInterval(load, 30000); // Leaderboard alle 30 Sekunden updaten
</script>

</body>
</html>`);
});

app.listen(PORT, () => {
  console.log("✅ Server läuft → http://localhost:" + PORT);
});
