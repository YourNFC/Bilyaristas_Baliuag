
// ===== EDIT YOUR DATA HERE (all sample data) =====
let tables = [
  {name:"Table 1", type:"8-ft standard", rate:200, free:true},
  {name:"Table 2", type:"8-ft standard", rate:200, free:true},
  {name:"Table 3", type:"8-ft standard", rate:200, free:true},
  {name:"Table 4", type:"8-ft standard", rate:200, free:true},
  {name:"Table 5", type:"8-ft standard", rate:200, free:true},
  {name:"Table 6", type:"8-ft standard", rate:200, free:true},
  {name:"Table 7", type:"VIP table, 8-ft standard", rate:400, free:true}
];
const champions = [
  ["Juan Dela Cruz","9-Ball Champion 2026"],
  ["Maria Santos","8-Ball Champion 2026"],
  ["Alex Reyes","10-Ball Champion 2025"]
];
const events = [
  ["Friday 9-Ball Night","Every Friday, 7 PM. Entry ₱200."],
  ["Holiday Cup","December 27, 2026, 1 PM. Open to all."],
  ["Beginner Clinic","Every Sunday, 2 PM. Free with table rental."]
];
const staff = [
  ["Carlo Mendoza","Manager"],
  ["Jenny Lim","Cashier"],
  ["Rico Tan","Coach and referee"],
  ["Bea Cruz","Server"]
];
const menu = [
  ["Sizzling sisig","Food",180],
  ["Chicken wings","Food",220],
  ["French fries","Food",90],
  ["Iced tea","Drink",60],
  ["Soft drinks","Drink",50],
  ["Coffee","Drink",70]
];

// ===== DISPLAY =====
const $ = id => document.getElementById(id);
const cards = list => list.map(([title, text]) =>
  `<div class="card"><h3>${title}</h3><p>${text}</p></div>`).join("");

if ($("championList")) $("championList").innerHTML = cards(champions);
if ($("eventList")) $("eventList").innerHTML = cards(events);
if ($("staffList")) $("staffList").innerHTML = cards(staff);
if ($("menuList")) $("menuList").innerHTML = menu.map(([item, type, price]) =>
  `<tr><td>${item}</td><td>${type}</td><td>₱${price}</td></tr>`).join("");

function showTables(filter){
  if (!$("tableList")) return;
  const list = tables.filter(t => filter === "all" || t.free);
  $("tableList").innerHTML = list.map(t => `
    <div class="card ${t.free ? "" : "busy"}">
      <div class="table"><img src="${esc(t.photo || t.name.toLowerCase().replace(/\s+/g,"") + ".jpg")}" alt="${esc(t.name)}" onerror="this.remove()"></div>
      <h3>${esc(t.name)}: ${t.free ? "Available" : "In use"}</h3>
      <p>${esc(t.type)}, ₱${esc(t.rate)} per hour</p>
    </div>`).join("") || "<p>All tables are in use. Please check back soon.</p>";
}

// ===== STAFF UPDATES THROUGH GOOGLE SHEETS =====
// Paste the "Publish to web" CSV link of your sheet between the quotes.
// Columns in row 1: name, type, rate, status, photo
const SHEET_URL = "";
let currentFilter = "available";

function esc(v){
  return String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
}
function readCSV(text){
  const rows = [[]]; let cell = "", quoted = false;
  for (let i = 0; i < text.length; i++){
    const c = text[i];
    if (c === '"'){
      if (quoted && text[i+1] === '"'){ cell += '"'; i++; } else quoted = !quoted;
    } else if (c === "," && !quoted){ rows.at(-1).push(cell); cell = ""; }
    else if (c === "\n" && !quoted){ rows.at(-1).push(cell); cell = ""; rows.push([]); }
    else if (c !== "\r") cell += c;
  }
  rows.at(-1).push(cell);
  return rows;
}
async function loadSheet(){
  if (!SHEET_URL) return;
  try {
    const res = await fetch(SHEET_URL, {cache:"no-store"});
    if (!res.ok) return;
    const [head, ...rows] = readCSV(await res.text());
    const keys = head.map(h => h.trim().toLowerCase());
    tables = rows.map(r => Object.fromEntries(keys.map((k, i) => [k, (r[i] || "").trim()])))
      .filter(t => t.name)
      .map(t => ({...t, free: t.status.toLowerCase() === "available"}));
    if ($("tableCount")) $("tableCount").textContent = tables.length;
    showTables(currentFilter);
  } catch (e) { console.warn("Could not load the sheet", e); }
}
loadSheet();
setInterval(loadSheet, 60000);

document.querySelectorAll("[data-filter]").forEach(button => {
  button.onclick = () => {
    document.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("on", b === button));
    currentFilter = button.dataset.filter;
    showTables(currentFilter);
  };
});
showTables("available");
function closeIntro(){ $("intro").classList.add("hide"); sessionStorage.setItem("entered","1"); }
if ($("intro") && sessionStorage.getItem("entered")) $("intro").remove();
if ($("tableCount")) $("tableCount").textContent = tables.length;
if ($("championCount")) $("championCount").textContent = champions.length;
if ($("eventCount")) $("eventCount").textContent = events.length;
// show each section as you scroll to it
if ("IntersectionObserver" in window) {
  const watcher = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        watcher.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -60px 0px" });

  document.querySelectorAll("section").forEach(section => {
    section.classList.add("wait");
    watcher.observe(section);
  });
}// cards appear one by one
if ("IntersectionObserver" in window) {
  const cardWatcher = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.animate(
        [{opacity: 0, transform: "translateY(50px) scale(.95)"},
         {opacity: 1, transform: "none"}],
        {duration: 700, delay: i * 150, easing: "ease-out", fill: "backwards"}
      );
      e.target.style.visibility = "visible";
      cardWatcher.unobserve(e.target);
    });
  });
  document.querySelectorAll(".card").forEach(card => {
    card.style.visibility = "hidden";
    cardWatcher.observe(card);
  });
}
// moving letters on headings
if ("IntersectionObserver" in window) {
  const letterWatcher = new IntersectionObserver(entries => {
    entries.forEach(e => e.target.classList.toggle("go", e.isIntersecting));
  });

  document.querySelectorAll(".hero h1, h2").forEach(heading => {
    const text = heading.textContent.trim();
    let n = 0;
    heading.setAttribute("aria-label", text);
    heading.innerHTML = text.split(/\s+/).map(word =>
      '<span class="word" aria-hidden="true">' +
      [...word].map(ch =>
        `<span class="letter" style="animation-delay:${n++ * 0.05}s">${ch}</span>`
      ).join("") +
      "</span>"
    ).join(" ");
    heading.classList.add("letters");
    letterWatcher.observe(heading);
  });
}
// numbers count up
document.querySelectorAll(".stats b").forEach(number => {
  const end = Number(number.textContent);
  let now = 0;
  number.textContent = 0;
  const timer = setInterval(() => {
    if (now >= end) return clearInterval(timer);
    number.textContent = ++now;
  }, 150);
});// tap the headline background to see a description
const hero = document.querySelector(".hero");
if (hero) {
  const box = document.createElement("dialog");
  box.innerHTML = `
    <h3>Our billiards hall</h3>
    <p>Bilyaristas in Baliuag, Bulacan has 7 tables, including a VIP table. Open daily, 12 noon to 2 AM.</p>
    <form method="dialog"><button class="btn">Close</button></form>`;
  document.body.append(box);
  hero.addEventListener("click", e => {
    if (!e.target.closest("a, button")) box.showModal();
  });
  const hint = hero.querySelector(":scope > p:last-of-type");
  if (hint) hint.textContent = "Tap the photo to learn more. Scroll to explore.";
}
