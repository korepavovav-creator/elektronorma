(function(){
const origRender = window.renderCalcs;
window.renderCalcs = function() {
  if (typeof origRender === 'function') origRender();
  const box = document.getElementById('calcContainer');
  if (!box || document.getElementById('c9')) return;

  const c9 = document.createElement('div');
  c9.id = 'c9';
  c9.className = 'calc-card';
  c9.innerHTML = `
<h3>9. Расчет количества светильников (СП 52.13330)</h3>
<label>Площадь помещения S (м²) и Норма освещенности E (лк):</label>
<div style="display:flex;gap:8px">
<input type="number" id="lArea" value="120" oninput="calcLight()">
<select id="lLux" onchange="calcLight()">
<option value="150">150 лк (Склад / Коридор)</option>
<option value="200">200 лк (Техпомещение / Цех грубых работ)</option>
<option value="300" selected>300 лк (Офис / Класс / Цех)</option>
<option value="500">500 лк (Чертежная / Точная сборка)</option>
</select>
</div>
<label>Световой поток 1 светильника (лм) и Коэфф. использования:</label>
<div style="display:flex;gap:8px">
<input type="number" id="lFlux" value="4200" oninput="calcLight()">
<select id="lUtil" onchange="calcLight()">
<option value="0.65" selected>0.65 (Светлые стены, высота 3–4 м)</option>
<option value="0.50">0.50 (Высокий цех 6–10 м / темные стены)</option>
</select>
</div>
<div class="calc-res" id="resLight"></div>`;

  const c10 = document.createElement('div');
  c10.className = 'calc-card';
  c10.innerHTML = `
<h3>10. Выбор мощности трансформатора ТП 10/0.4 кВ</h3>
<label>Расчетная полная мощность нагрузки Sр (кВА):</label>
<input type="number" id="tpLoad" value="320" oninput="calcTP()">
<label>Категория надежности (число трансформаторов):</label>
<select id="tpCount" onchange="calcTP()">
<option value="1">1 трансформатор (III категория, Кз ≤ 0.85)</option>
<option value="2" selected>2 трансформатора (I–II категория, Кз ≤ 0.70)</option>
</select>
<div class="calc-res" id="resTP"></div>`;

  const c11 = document.createElement('div');
  c11.className = 'calc-card';
  c11.innerHTML = `
<h3>11. Ток в нуле (N) при перекосе фаз A, B, C</h3>
<label>Токи по фазам IA, IB, IC (Амперы):</label>
<div style="display:flex;gap:6px">
<input type="number" id="nIa" value="65" placeholder="IA" oninput="calcNeutral()">
<input type="number" id="nIb" value="40" placeholder="IB" oninput="calcNeutral()">
<input type="number" id="nIc" value="15" placeholder="IC" oninput="calcNeutral()">
</div>
<label>Характер нагрузки (наличие импульсных БП / LED):</label>
<select id="nHarm" onchange="calcNeutral()">
<option value="1">Обычная линейная нагрузка</option>
<option value="1.5">Офис / ТРЦ / Светодиоды (3-я гармоника)</option>
</select>
<div class="calc-res" id="resNeutral"></div>`;

  const c12 = document.createElement('div');
  c12.className = 'calc-card';
  c12.innerHTML = `
<h3>12. Расчет обогрева трубопровода (греющий кабель)</h3>
<label>Диаметр трубы (мм) и Длина участка (м):</label>
<div style="display:flex;gap:8px">
<select id="hDiam" onchange="calcHeat()">
<option value="15">Ду 25–32 мм (15 Вт/м)</option>
<option value="25" selected>Ду 50–80 мм (25 Вт/м)</option>
<option value="40">Ду 100–150 мм (40 Вт/м)</option>
</select>
<input type="number" id="hLen" value="60" oninput="calcHeat()">
</div>
<label>Способ укладки кабеля:</label>
<select id="hLay" onchange="calcHeat()">
<option value="1">В 1 нитку вдоль трубы</option>
<option value="1.3">Спиралью (шаг витка, коэфф. 1.3)</option>
</select>
<div class="calc-res" id="resHeat"></div>`;

  box.append(c9, c10, c11, c12);
  calcLight(); calcTP(); calcNeutral(); calcHeat();
};
})();

function calcLight() {
const s = parseFloat(document.getElementById('lArea').value) || 0;
const e = parseFloat(document.getElementById('lLux').value) || 300;
const f = parseFloat(document.getElementById('lFlux').value) || 4200;
const u = parseFloat(document.getElementById('lUtil').value) || 0.65;
const count = Math.ceil((e * s * 1.4) / (f * u));
document.getElementById('resLight').innerText = 'Требуемое количество: ' + count + ' шт.\n(С учетом коэффициента запаса Kз = 1.4 по СП 52.13330).';
}

function calcTP() {
const s = parseFloat(document.getElementById('tpLoad').value) || 0;
const cnt = parseInt(document.getElementById('tpCount').value, 10) || 2;
const std = new Array(100, 160, 250, 400, 630, 1000, 1250, 1600, 2500);
const needOne = cnt === 1 ? (s / 0.85) : (s / (2 * 0.70));
let chosen = 'индивидуально >2500';
for (let p of std) { if (p >= needOne) { chosen = p + ' кВА'; break; } }
const kz = chosen.includes('кВА') ? ((s / (cnt * parseInt(chosen))) * 100).toFixed(0) : '—';
document.getElementById('resTP').innerText = 'Рекомендуемая схема: ' + cnt + ' × ' + chosen + '\nКоэффициент загрузки в нормальном режиме: ~' + kz + '%.';
}

function calcNeutral() {
const a = parseFloat(document.getElementById('nIa').value) || 0;
const b = parseFloat(document.getElementById('nIb').value) || 0;
const c = parseFloat(document.getElementById('nIc').value) || 0;
const k = parseFloat(document.getElementById('nHarm').value) || 1;
const i0 = Math.sqrt(Math.max(0, a*a + b*b + c*c - a*b - b*c - a*c)) * k;
const maxPhase = Math.max(a, b, c);
const warn = i0 > maxPhase ? '⚠️ Ток в нуле превышает фазный! Сечение жилы N брать не меньше фазной.' : '✅ Ток в нулевом проводнике в пределах допустимого.';
document.getElementById('resNeutral').innerText = 'Расчетный ток в нулевом проводнике IN: ' + i0.toFixed(1) + ' А\n' + warn;
}

function calcHeat() {
const wPerM = parseFloat(document.getElementById('hDiam').value) || 25;
const len = parseFloat(document.getElementById('hLen').value) || 0;
const k = parseFloat(document.getElementById('hLay').value) || 1;
const totalLen = Math.ceil(len * k * 1.1);
const totalKw = (totalLen * wPerM) / 1000;
document.getElementById('resHeat').innerText = 'Длина греющего кабеля: ' + totalLen + ' м (с запасом 10%)\nСуммарная мощность обогрева: ' + totalKw.toFixed(2) + ' кВт.';
}
