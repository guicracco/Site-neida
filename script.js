const services = [
  ["✦","Facial",["Limpeza de pele","Microagulhamento","Peeling químico","Radiofrequência facial","Fios de sustentação","Bioestimulador de colágeno facial"]],
  ["❋","Corporal",["BioCrio","Massagem modeladora","Drenagem linfática","Massagem relaxante","Enzimas para flacidez","Enzimas para celulite","Bioestimulador de colágeno corporal","Radiofrequência","Radiofrequência fracionada","Microagulhamento corporal"]],
  ["✺","Lasers",["Lavieen","Laser CO2","Depilação a laser","Ultraformer MPT"]],
  ["◈","Injetáveis",["Botox (axila, pescoço, rosto)","Preenchimentos","Rinomodelação","Preenchimento labial"]]
];

const marqueeItems = ["Fios de sustentação","Limpeza de pele","Microagulhamento","Peeling","Enzimas corporais","Bioestimulador de colágeno","Preenchimentos","Rinomodelação"];

const serviceContainer = document.getElementById("services");
if (serviceContainer) {
  serviceContainer.innerHTML = services.map(([symbol,title,items]) =>
    `<article class="service reveal"><span class="sym">${symbol}</span><h3>${title}</h3><ul>${items.map(i => `<li>${i}</li>`).join("")}</ul></article>`
  ).join("");
}

const track = document.getElementById("marquee");
if (track) track.innerHTML = marqueeItems.concat(marqueeItems, marqueeItems, marqueeItems).map(item => `<span>${item}<i>✦</i></span>`).join("");

const header = document.getElementById("hdr");
window.addEventListener("scroll", () => header?.classList.toggle("scrolled", window.scrollY > 30));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, {threshold:.12});
document.querySelectorAll(".reveal").forEach(element => observer.observe(element));

const workFilters = document.querySelectorAll(".work-filter");
const workCards = document.querySelectorAll(".work");
const workGrid = document.querySelector(".work-grid");
let workLayoutFrame = null;

function layoutWorkGrid() {
  if (!workGrid) return;
  const styles = getComputedStyle(workGrid);
  const rowHeight = parseFloat(styles.gridAutoRows);
  const gap = parseFloat(styles.rowGap);
  const columns = styles.gridTemplateColumns.trim().split(/\s+/).length;
  const cards = Array.from(workCards).filter(card => !card.hidden).map((card, index) => {
    card.style.gridColumnStart = "1";
    card.style.gridRowStart = "1";
    card.style.gridRowEnd = "span 1";
    return {card, index, height:card.getBoundingClientRect().height};
  }).sort((a, b) => b.height - a.height || a.index - b.index);
  const nextRows = Array(columns).fill(1);
  cards.forEach(({card, height}) => {
    const column = nextRows.indexOf(Math.min(...nextRows));
    const span = Math.max(1, Math.ceil((height + gap) / (rowHeight + gap)));
    card.style.gridColumnStart = String(column + 1);
    card.style.gridRowStart = String(nextRows[column]);
    card.style.gridRowEnd = `span ${span}`;
    nextRows[column] += span;
  });
}
function scheduleWorkGridLayout() {
  if (!workGrid) return;
  if (workLayoutFrame !== null) cancelAnimationFrame(workLayoutFrame);
  workLayoutFrame = requestAnimationFrame(() => {
    workLayoutFrame = null;
    layoutWorkGrid();
  });
}
if (workGrid) {
  workGrid.querySelectorAll("img").forEach(image => {
    image.addEventListener("load", scheduleWorkGridLayout);
  });
  window.addEventListener("resize", scheduleWorkGridLayout);
  scheduleWorkGridLayout();
}
workFilters.forEach(filter => {
  filter.addEventListener("click", () => {
    const category = filter.dataset.filter;
    workFilters.forEach(button => {
      const active = button === filter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    workCards.forEach(card => {
      card.hidden = category !== "all" && !card.dataset.category.split(" ").includes(category);
    });
    scheduleWorkGridLayout();
  });
});

const phone = "554599663225";
document.querySelectorAll(".wa").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    const message = link.dataset.msg || "Olá! Gostaria de mais informações.";
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  });
});

/* ===== Agendamento em 4 passos ===== */
const stepBody = document.getElementById("stepBody");
const steps = document.getElementById("steps");
const back = document.getElementById("back");
const next = document.getElementById("next");

if (stepBody && steps && back && next) {
  let current = 0;
  const data = {name:"", service:"", day:""};

  const serviceOptions = ["Limpeza de pele","Botox","Preenchimento","Microagulhamento","Criolipólise","Depilação a laser","Drenagem","Peeling","Outros"];

  function getDays() {
    const list = [];
    const d = new Date();
    while (list.length < 6) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0) {
        list.push(d.toLocaleDateString("pt-BR", {weekday:"short", day:"2-digit", month:"2-digit"}));
      }
    }
    return list;
  }

  const labels = ["1. Seu nome","2. Serviço","3. Dia","4. Confirmar"];

  function optionsHTML(list, key) {
    return `<div class="options">${list.map(o =>
      `<label class="option ${data[key] === o ? "selected" : ""}"><input type="radio" name="opt" value="${o}" ${data[key] === o ? "checked" : ""}>${o}</label>`
    ).join("")}</div>`;
  }

  function isValid() {
    if (current === 0) return data.name.trim().length > 1;
    if (current === 1) return !!data.service;
    if (current === 2) return !!data.day;
    return true;
  }

  function updateNext() { next.disabled = !isValid(); }

  function render() {
    steps.innerHTML = labels.map((l,i) => `<div class="step ${i <= current ? "active" : ""}">${l}</div>`).join("");

    if (current === 0) {
      stepBody.innerHTML = `<h3>Como podemos te chamar?</h3><input type="text" id="nameInput" placeholder="Digite seu nome" value="${data.name}" autocomplete="given-name">`;
      const input = document.getElementById("nameInput");
      input.addEventListener("input", () => { data.name = input.value; updateNext(); });
      input.addEventListener("keydown", e => { if (e.key === "Enter" && isValid()) next.click(); });
    } else if (current === labels.length - 1) {
      stepBody.innerHTML = `<h3>Confirme seu pedido</h3><div class="summary"><b>Nome:</b> <span id="summaryName"></span><br><b>Serviço:</b> <span id="summaryService"></span><br><b>Dia desejado:</b> <span id="summaryDay"></span><p class="muted">A equipe confirmará a disponibilidade pelo WhatsApp.</p></div>`;
      document.getElementById("summaryName").textContent = data.name;
      document.getElementById("summaryService").textContent = data.service;
      document.getElementById("summaryDay").textContent = data.day;
    } else {
      const cfg = [null,
        {title:"Qual serviço você deseja?", list:serviceOptions, key:"service"},
        {title:"Qual dia fica melhor?", list:getDays(), key:"day"}
      ][current];
      stepBody.innerHTML = `<h3>${cfg.title}</h3>${optionsHTML(cfg.list, cfg.key)}`;
      stepBody.querySelectorAll("input").forEach(input => input.addEventListener("change", () => {
        data[cfg.key] = input.value;
        stepBody.querySelectorAll(".option").forEach(o => o.classList.remove("selected"));
        input.closest(".option").classList.add("selected");
        updateNext();
      }));
    }

    back.style.visibility = current === 0 ? "hidden" : "visible";
    next.textContent = current === labels.length - 1 ? "Enviar pelo WhatsApp" : "Continuar →";
    updateNext();
  }

  back.addEventListener("click", () => { if (current > 0) { current--; render(); } });
  next.addEventListener("click", () => {
    if (!isValid()) return;
    if (current < labels.length - 1) { current++; render(); return; }
    const message = `Olá! Gostaria de solicitar um agendamento.\nNome: ${data.name}\nServiço: ${data.service}\nDia desejado: ${data.day}\nPor favor, confirme se há disponibilidade.`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  });
  render();
}