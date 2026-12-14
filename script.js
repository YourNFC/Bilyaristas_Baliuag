// ===== YOUR DATA =====
let tables = [1,2,3,4,5,6].map(n => ({name:`Table ${n}`, type:"8-ft standard", rate:200, free:true}));
tables.push({name:"Table 7", type:"VIP table, 8-ft standard", rate:400, free:true});

const champions = [["Juan Dela Cruz","9-Ball Champion 2026"],["Maria Santos","8-Ball Champion 2026"],["Alex Reyes","10-Ball Champion 2025"]];
const events = [["Friday 9-Ball Night","Every Friday, 7 PM. Entry ₱200."],["Holiday Cup","December 27, 2026, 1 PM. Open to all."],["Beginner Clinic","Every Sunday, 2 PM. Free with table rental."]];
const staff = [["Carlo Mendoza","Manager"],["Jenny Lim","Cashier"],["Rico Tan","Coach and referee"],["Bea Cruz","Server"]];
const menu = [["Sizzling sisig","Food",180],["Chicken wings","Food",220],["French fries","Food",90],["Iced tea","Drink",60],["Soft drinks","Drink",50],["Coffee","Drink",70]];
const SHEET_URL = ""; // Google Sheet CSV link

// ===== LISTS =====
const $ = id => document.getElementById(id);
const fill = (id, html) => { if ($(id)) $(id).innerHTML = html; };
const cards = list => list.map(([a, b]) => `<div class="card"><h3>${a}</h3><p>${b}</p></div>`).join("");

fill("championList", cards(champions));
fill("eventList", cards(events));
fill("staffList", cards(staff));
fill("menuList", menu.map(([i, t, p]) => `<tr><td>${i}</td><td>${t}</td><td>₱${p}</td></tr>`).join(""));

let filter = "available";
function showTables(){
  const list = tables.filter(t => filter === "all" || t.free);
  fill("tableList", list.map(t => `
    <div class="card ${t.free ? "" : "busy"}">
      <div class="table"><img src="${t.photo || "/" + t.name.toLowerCase().replace(/\s+/g,"") + ".jpg"}" alt="${t.name}" onerror="this.remove()"></div>
      <h3>${t.name}: ${t.free ? "Available" : "In use"}</h3>
      <p>${t.type}, ₱${t.rate} per hour</p>
    </div>`).join("") || "<p>All tables are in use.</p>");
}
document.querySelectorAll("[data-filter]").forEach(button => {
  button.onclick = () => {
    document.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("on", b === button));
    filter = button.dataset.filter;
    showTables();
  };
});
showTables();

// ===== GOOGLE SHEET (no commas inside cells) =====
async function loadSheet(){
  if (!SHEET_URL) return;
  const res = await fetch(SHEET_URL, {cache:"no-store"});
  if (!res.ok) return;
  const [head, ...rows] = (await res.text()).trim().split(/\r?\n/).map(r => r.split(","));
  tables = rows.map(r => Object.fromEntries(head.map((k, i) => [k.trim().toLowerCase(), (r[i] || "").trim()])))
    .map(t => ({...t, free: t.status.toLowerCase() === "available"}));
  showTables();
}
loadSheet();
setInterval(loadSheet, 60000);

// ===== OPENING SCREEN =====
function closeIntro(){ $("intro").classList.add("hide"); sessionStorage.setItem("entered","1"); }
if ($("intro") && sessionStorage.getItem("entered")) $("intro").remove();
[["tableCount",tables],["championCount",champions],["eventCount",events]].forEach(([id, list]) => {
  if ($(id)) $(id).textContent = list.length;
});

// ===== FADE IN AND OUT, FROM LEFT AND RIGHT =====
document.documentElement.style.overflowX = "clip";
const slider = new IntersectionObserver(entries => {
  entries.forEach(({target, isIntersecting}) => {
    target.animate(
      isIntersecting
        ? [{opacity:0, transform:`translateX(${target.dataset.from})`}, {opacity:1, transform:"none"}]
        : [{opacity:1, transform:"none"}, {opacity:0,
