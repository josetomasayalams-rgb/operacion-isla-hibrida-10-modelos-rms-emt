(function () {
  "use strict";
  const profiles = {
    "current-limiter": { minimum: "EMT", time: "µs–100 ms", data: "limitador, P/Q y FRT", best: ["emt"], poor: ["rms"], scale: "subcycle", label: "limitador", plain: "RMS no conserva la forma de onda ni la entrada/salida del saturador.", technical: "Use EMT con control, limitador, secuencias y red equivalente consistentes; la fortaleza de red altera la trayectoria.", emt: "M55 165 C160 165 190 165 250 70 C270 42 290 185 310 80 C330 35 350 175 370 92 C410 120 470 120 860 120", rms: "M55 165 C180 165 225 165 250 128 C350 108 520 112 860 120" },
    "phase-jump": { minimum: "EMT", time: "1–300 ms", data: "PLL, GFM y detección PCC", best: ["emt", "small-signal"], poor: ["rms"], scale: "cycles", label: "phase jump", plain: "RMS conserva la envolvente, pero el salto de ángulo y la recuperación del PLL pueden requerir EMT.", technical: "El estudio debe identificar la referencia de tensión, lógica de islanding y comportamiento de GFL ante el salto.", emt: "M55 150 C150 150 220 150 250 70 C280 35 310 175 350 98 C410 120 530 120 860 120", rms: "M55 150 C190 150 235 150 250 112 C350 112 560 118 860 120" },
    energization: { minimum: "EMT", time: "1–500 ms", data: "curva B-H, inrush, protecciones", best: ["emt"], poor: ["rms"], scale: "cycles", label: "inrush", plain: "La representación fasorial puede esconder el pico asimétrico y la interacción con 87/limitadores.", technical: "Se necesitan datos de transformador, remanencia, secuencia de cierre, protecciones y respuesta PCS.", emt: "M55 168 C210 168 232 168 250 45 C265 20 285 190 305 55 C325 28 346 180 370 80 C420 130 520 130 860 130", rms: "M55 168 C210 168 244 168 250 90 C350 110 560 128 860 130" },
    resonance: { minimum: "Impedancia + EMT", time: "subciclo–segundos", data: "Z(f), filtros y control", best: ["impedance", "emt"], poor: ["rms"], scale: "subcycle", label: "resonancia", plain: "El RMS estándar no identifica por sí solo un cruce de impedancias ni una resonancia armónica.", technical: "Combine impedance scan, red equivalente dependiente de frecuencia y EMT para observar amortiguamiento y saturaciones.", emt: "M55 150 C175 150 220 150 250 70 C280 35 315 188 350 58 C390 38 420 182 465 90 C520 112 650 118 860 120", rms: "M55 150 C205 150 245 150 250 126 C420 118 620 118 860 120" },
    dispatch: { minimum: "RMS / energético", time: "segundos–horas", data: "perfiles, SOC y reserva", best: ["rms"], poor: ["emt", "impedance"], scale: "seconds", label: "despacho", plain: "Aquí la envolvente energética es la señal importante: potencia, SOC, reserva y restricciones.", technical: "RMS o modelos cuasiestáticos son útiles si sus límites no se usan para defender un transitorio de control rápido.", emt: "M55 160 C230 160 250 150 320 140 C430 125 570 105 860 90", rms: "M55 160 C230 160 250 150 320 140 C430 125 570 105 860 90" }
  };
  const c = { phenomenon: document.getElementById("model-phenomenon"), phase: document.getElementById("model-phase"), scr: document.getElementById("model-scr") };
  const out = { scr: document.getElementById("model-scr-value"), minimum: document.getElementById("minimum-model"), minimumDetail: document.getElementById("minimum-model-detail"), scale: document.getElementById("time-scale"), scaleDetail: document.getElementById("time-scale-detail"), data: document.getElementById("required-data"), status: document.getElementById("model-status"), plain: document.getElementById("model-plain"), technical: document.getElementById("model-technical"), emt: document.getElementById("emt-path"), rms: document.getElementById("rms-path"), event: document.getElementById("event-label") };
  const fmt = (n) => Number(n).toLocaleString("es-CL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function render() {
    const p = profiles[c.phenomenon.value];
    out.scr.value = `${fmt(c.scr.value)} SCR`;
    out.minimum.textContent = p.minimum;
    out.minimumDetail.textContent = `fenómeno: ${p.label}`;
    out.scale.textContent = p.time;
    out.scaleDetail.textContent = c.phase.value === "commissioning" ? "comparar contra registro" : "definir antes de modelar";
    out.data.textContent = p.data;
    out.status.className = "stage-status is-good";
    out.status.textContent = `Recomendado: ${p.minimum}`;
    out.plain.innerHTML = `<strong>En simple:</strong> ${p.plain}`;
    out.technical.innerHTML = `<strong>Lectura de ingeniería:</strong> ${p.technical} <span class="evidence-tag">R</span>`;
    out.emt.setAttribute("d", p.emt); out.rms.setAttribute("d", p.rms); out.event.textContent = p.label;
    document.querySelectorAll("[data-model]").forEach((row) => {
      const name = row.dataset.model; const best = p.best.includes(name); const poor = p.poor.includes(name);
      row.classList.toggle("is-best", best); row.classList.toggle("is-poor", poor);
      row.querySelector(".model-bar i").style.width = `${best ? 92 : poor ? 22 : 58}%`;
    });
    document.querySelectorAll(".model-scale span").forEach((node) => node.classList.toggle("is-active", node.id === `scale-${p.scale}`));
    window.GFMApp.update((s) => { s.activeModule = "10"; Object.assign(s.scenario.modeling, { phenomenon: c.phenomenon.value, modelClass: p.minimum.toLowerCase().includes("emt") ? "emt" : "rms", projectPhase: c.phase.value }); s.scenario.grid.scr = Number(c.scr.value); return s; });
  }
  const s = window.GFMApp.getState(); c.phenomenon.value = profiles[s.scenario.modeling.phenomenon] ? s.scenario.modeling.phenomenon : "current-limiter"; c.phase.value = s.scenario.modeling.projectPhase || "design"; c.scr.value = s.scenario.grid.scr; Object.values(c).forEach((el) => el.addEventListener("input", render)); window.GFMApp.markComplete("10"); render();
})();
