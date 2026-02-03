// ================== 1) Mark -> Unit Weight (kg) ==================
const markWeights = {
  "C1":392.2,"C2":292.5,"C3":398.2,"C4":398.2,"C5":391.9,"C6":391.9,"C7":287.8,
  "EG1":236.6,"EG2":237.1,"EG3":223.4,"EG4":223.4,"EG5":236.6,
  "R1":789.1,"R2":795.7,"R3":791.1,"R4":706.6,"R5":706.6,"R6":666.7,"R7":687.8,"R8":687.8,
  "ST1":70.8,"ST2":56.4,"ST3":58.4,"ST4":56.9,
  "VB1":39,"HB1":84.6,"HB2":40,
  "NE1":2.3,"NE2":3,"NE3":2.9,"NE4":2.6,
  "PU1":43.9,"PU2":40.1,"PU3":42.3,"PU4":41,"PU5":41,"PU6":40.1,"PU7":41,"PU8":40.1,"PU9":41,
  "PU10":41,"PU11":41,"PU12":40.1,"PU13":40.1,"PU14":40.1,"PU15":41,"PU16":41,"PU17":41,
  "SG1":39.6,"SG2":38.6,"SG3":38.6,"SG4":39.7,"SG5":38.8,"SG6":39.7,"SG7":38.8
};

// ================== 2) Project Marks + QTY ==================
const projectData = [
  { mark:"C1", qty:4 }, { mark:"C2", qty:2 }, { mark:"C3", qty:2 }, { mark:"C4", qty:2 },
  { mark:"C5", qty:2 }, { mark:"C6", qty:2 }, { mark:"C7", qty:4 },

  { mark:"EG1", qty:2 }, { mark:"EG2", qty:1 }, { mark:"EG3", qty:2 }, { mark:"EG4", qty:2 }, { mark:"EG5", qty:1 },

  { mark:"R1", qty:2 }, { mark:"R2", qty:2 }, { mark:"R3", qty:2 }, { mark:"R4", qty:2 },
  { mark:"R5", qty:2 }, { mark:"R6", qty:4 }, { mark:"R7", qty:2 }, { mark:"R8", qty:2 },

  { mark:"ST1", qty:4 }, { mark:"ST2", qty:8 }, { mark:"ST3", qty:15 }, { mark:"ST4", qty:6 },

  { mark:"VB1", qty:16 }, { mark:"HB1", qty:12 }, { mark:"HB2", qty:24 },

  { mark:"NE1", qty:100 }, { mark:"NE2", qty:20 }, { mark:"NE3", qty:20 }, { mark:"NE4", qty:20 },

  { mark:"PU1", qty:4 }, { mark:"PU2", qty:6 }, { mark:"PU3", qty:6 }, { mark:"PU4", qty:2 },
  { mark:"PU5", qty:2 }, { mark:"PU6", qty:6 }, { mark:"PU7", qty:1 }, { mark:"PU8", qty:1 },
  { mark:"PU9", qty:2 }, { mark:"PU10", qty:31 }, { mark:"PU11", qty:4 }, { mark:"PU12", qty:6 },
  { mark:"PU13", qty:47 }, { mark:"PU14", qty:6 }, { mark:"PU15", qty:2 }, { mark:"PU16", qty:2 }, { mark:"PU17", qty:2 },

  { mark:"SG1", qty:24 }, { mark:"SG2", qty:2 }, { mark:"SG3", qty:2 }, { mark:"SG4", qty:4 },
  { mark:"SG5", qty:4 }, { mark:"SG6", qty:4 }, { mark:"SG7", qty:4 },
];

// ================== 3) Stage Config ==================
const STAGES_FULL = [
  { key:"builtup", label:"بلت أب" },
  { key:"grinding", label:"برادة" },
  { key:"welding", label:"لحام" },
  { key:"fajwal", label:"فجوال" },
  { key:"paint", label:"دهان" },
];

const STAGES_LIGHT = [
  { key:"fabrication", label:"تصنيع" },
  { key:"paint", label:"دهان" },
];

function getGroup(mark){
  const m = (mark || "").toUpperCase().match(/^[A-Z]+/);
  return m ? m[0] : "";
}

function getStagesForMark(mark){
  const g = getGroup(mark);
  if(["ST","VB","HB","NE","PU","SG"].includes(g)) return STAGES_LIGHT;
  return STAGES_FULL;
}

// ================== 4) LocalStorage ==================
const STORAGE_KEY = "production_tracker_weighted_v2";

function loadState(){
  try{ return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
  catch(e){ return {}; }
}
function saveState(state){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function cbKey(mark, stage, index){
  return `${mark}__${stage}__${index}`;
}

// ================== 5) Build Table ==================
function buildTable(){
  const tbody = document.querySelector("#prodTable tbody");
  tbody.innerHTML = "";

  projectData.forEach(item=>{
    const tr = document.createElement("tr");

    const unitW = markWeights[item.mark] ?? 0;
    const totalWton = (unitW * item.qty) / 1000;

    const stages = getStagesForMark(item.mark);
    let stagesHtml = `<div class="muted" style="margin-bottom:6px;"><b>المراحل:</b> ${stages.map(s=>s.label).join(" + ")}</div>`;

    stages.forEach(s=>{
      stagesHtml += `
        <div style="border:1px dashed #ddd; padding:8px; margin:6px 0; border-radius:10px; background:#fff;">
          <div style="font-weight:bold; margin-bottom:6px;">${s.label}</div>
          <div class="stage" data-stage="${s.key}"></div>
        </div>
      `;
    });

    tr.innerHTML = `
      <td class="mark">${item.mark}</td>
      <td class="qty">${item.qty}</td>
      <td class="unitw">${unitW}</td>
      <td class="roww">${totalWton.toFixed(3)}</td>
      <td class="stagesCell">${stagesHtml}</td>
      <td class="result">0%</td>
    `;

    tbody.appendChild(tr);
  });

  buildCheckboxes();
}

// ================== 6) Build Checkboxes ==================
function buildCheckboxes(){
  const state = loadState();
  const rows = document.querySelectorAll("#prodTable tbody tr");

  rows.forEach(row=>{
    const mark = row.querySelector(".mark").innerText.trim();
    const qty = parseInt(row.querySelector(".qty").innerText) || 0;

    row.querySelectorAll(".stage").forEach(stageCell=>{
      stageCell.innerHTML = "";
      const stageName = stageCell.dataset.stage;

      const box = document.createElement("div");
      box.className = "stage-box";

      for(let i=1;i<=qty;i++){
        const cb = document.createElement("input");
        cb.type = "checkbox";

        const key = cbKey(mark, stageName, i);
        cb.checked = !!state[key];

        cb.addEventListener("change", ()=>{
          const s = loadState();
          s[key] = cb.checked ? 1 : 0;
          saveState(s);
          calculate();
        });

        box.appendChild(cb);
      }

      stageCell.appendChild(box);

      const info = document.createElement("div");
      info.className = "smalltxt";
      info.innerText = `0 / ${qty}`;
      stageCell.appendChild(info);
    });
  });

  calculate();
}

// ================== 7) Calculate ==================
function calculate(){
  const rows = document.querySelectorAll("#prodTable tbody tr");

  let totalProjectTon = 0;
  let doneProjectTon = 0;

  rows.forEach(row=>{
    const mark = row.querySelector(".mark").innerText.trim();
    const qty = parseInt(row.querySelector(".qty").innerText) || 0;

    const unitW = markWeights[mark] ?? 0;
    const rowTon = (unitW * qty) / 1000;
    totalProjectTon += rowTon;

    const stageCells = row.querySelectorAll(".stage");
    let rowPercentSum = 0;

    stageCells.forEach(stageCell=>{
      const cbs = stageCell.querySelectorAll('input[type="checkbox"]');
      const done = [...cbs].filter(c=>c.checked).length;

      const info = stageCell.querySelector(".smalltxt");
      if(info) info.innerText = `${done} / ${qty}`;

      const stagePercent = qty ? (done/qty)*100 : 0;
      rowPercentSum += stagePercent;
    });

    const rowPercent = stageCells.length ? (rowPercentSum / stageCells.length) : 0;
    row.querySelector(".result").innerText = rowPercent.toFixed(1) + "%";

    const rowDoneTon = rowTon * (rowPercent/100);
    doneProjectTon += rowDoneTon;
  });

  const remainTon = Math.max(totalProjectTon - doneProjectTon, 0);
  const totalPercent = totalProjectTon ? (doneProjectTon / totalProjectTon) * 100 : 0;

  document.getElementById("totalProjectWeight").innerText = totalProjectTon.toFixed(3);
  document.getElementById("doneWeight").innerText = doneProjectTon.toFixed(3);
  document.getElementById("remainWeight").innerText = remainTon.toFixed(3);
  document.getElementById("total").innerText = totalPercent.toFixed(1) + "%";
}

// ================== 8) Search Filter ==================
function filterRows(){
  const val = document.getElementById("searchInput").value.trim().toUpperCase();
  const rows = document.querySelectorAll("#prodTable tbody tr");

  rows.forEach(row=>{
    const mark = row.querySelector(".mark").innerText.trim().toUpperCase();
    row.style.display = mark.includes(val) ? "" : "none";
  });
}

// ================== 9) Export CSV ==================
function exportExcel(){
  const rows = document.querySelectorAll("#prodTable tbody tr");
  let csv = "MARK,QTY,UnitWeight_kg,RowWeight_ton,StagesDone,Row%\n";

  rows.forEach(row=>{
    if(row.style.display === "none") return;

    const mark = row.querySelector(".mark").innerText.trim();
    const qty = row.querySelector(".qty").innerText.trim();
    const unitW = row.querySelector(".unitw").innerText.trim();
    const rowW = row.querySelector(".roww").innerText.trim();

    const stageCells = row.querySelectorAll(".stage");
    let stageDone = [];

    stageCells.forEach(stageCell=>{
      const stageName = stageCell.dataset.stage;
      const cbs = stageCell.querySelectorAll('input[type="checkbox"]');
      const done = [...cbs].filter(c=>c.checked).length;
      stageDone.push(`${stageName}:${done}`);
    });

    const rowPercent = row.querySelector(".result").innerText.replace("%","").trim();
    csv += `${mark},${qty},${unitW},${rowW},"${stageDone.join(" | ")}",${rowPercent}\n`;
  });

  const blob = new Blob([csv], { type:"text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "Production_Tracker_Weighted.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ================== 10) Reset ==================
function resetProject(){
  if(!confirm("متأكد عايز تصفير المشروع بالكامل؟")) return;
  localStorage.removeItem(STORAGE_KEY);
  document.querySelectorAll('#prodTable input[type="checkbox"]').forEach(cb=>cb.checked=false);
  calculate();
}

// ================== Events ==================
document.addEventListener("DOMContentLoaded", ()=>{
  buildTable();

  document.getElementById("searchInput").addEventListener("input", filterRows);
  document.getElementById("exportBtn").addEventListener("click", exportExcel);
  document.getElementById("resetBtn").addEventListener("click", resetProject);
});
