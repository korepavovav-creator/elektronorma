function renderCalcs() {
const box = document.getElementById('calcContainer');
box.innerHTML = '';

const c1 = document.createElement('div');
c1.className = 'calc-card';
c1.innerHTML = `
<h3>1. Сечение кабеля и номинал автомата (ПУЭ)</h3>
<label>Мощность P (кВт) и Напряжение:</label>
<div style="display:flex;gap:8px">
<input type="number" id="cPwr" value="15" oninput="calcCable()">
<select id="cVolt" onchange="calcCable()"><option value="380">380 В (3ф)</option><option value="220">220 В (1ф)</option></select>
</div>
<label>Способ прокладки:</label>
<select id="cLay" onchange="calcCable()"><option value="air">В лотке / трубе / открыто</option><option value="ground">В земле (траншее)</option></select>
<div class="calc-res" id="resCable"></div>`;

const c2 = document.createElement('div');
c2.className = 'calc-card';
c2.innerHTML = `
<h3>2. Потери напряжения (ΔU%) на длинной линии</h3>
<label>Мощность (кВт) и Длина линии (м):</label>
<div style="display:flex;gap:8px">
<input type="number" id="dPwr" value="10" oninput="calcDrop()">
<input type="number" id="dLen" value="180" oninput="calcDrop()">
</div>
<label>Сечение (мм²), Материал и Сеть:</label>
<div style="display:flex;gap:6px">
<select id="dSec" onchange="calcDrop()"><option value="2.5">2.5</option><option value="4">4</option><option value="6" selected>6</option><option value="10">10</option><option value="16">16</option><option value="25">25</option><option value="35">35</option><option value="50">50</option><option value="70">70</option></select>
<select id="dMat" onchange="calcDrop()"><option value="cu">Медь</option><option value="al">Алюм.</option></select>
<select id="dVolt" onchange="calcDrop()"><option value="380">380 В</option><option value="220">220 В</option></select>
</div>
<div class="calc-res" id="resDrop"></div>`;

const c3 = document.createElement('div');
c3.className = 'calc-card';
c3.innerHTML = `
<h3>3. Ток 1-фазного КЗ (петля фаза-ноль)</h3>
<label>Мощность ТП (кВА) и Длина кабеля (м):</label>
<div style="display:flex;gap:8px">
<select id="kzTp" onchange="calcKZ()"><option value="400">ТП 400 кВА</option><option value="630" selected>ТП 630 кВА</option><option value="1000">ТП 1000 кВА</option></select>
<input type="number" id="kzLen" value="120" placeholder="Длина, м" oninput="calcKZ()">
</div>
<label>Сечение фазы / нуля (мм² медь) и Автомат (А):</label>
<div style="display:flex;gap:8px">
<select id="kzSec" onchange="calcKZ()"><option value="2.5">2.5 мм²</option><option value="4">4 мм²</option><option value="6">6 мм²</option><option value="10" selected>10 мм²</option><option value="16">16 мм²</option><option value="25">25 мм²</option><option value="35">35 мм²</option></select>
<input type="number" id="kzIn" value="32" placeholder="Номинал АВ, А" oninput="calcKZ()">
</div>
<div class="calc-res" id="resKZ"></div>`;

const c4 = document.createElement('div');
c4.className = 'calc-card';
c4.innerHTML = `
<h3>4. Расчет установки УКРМ (кВАр)</h3>
<label>Активная мощность нагрузки P (кВт):</label>
<input type="number" id="qPwr" value="250" oninput="calcUKRM()">
<label>Текущий cos φ и Желаемый cos φ:</label>
<div style="display:flex;gap:8px">
<input type="number" step="0.01" id="qCos1" value="0.72" oninput="calcUKRM()">
<input type="number" step="0.01" id="qCos2" value="0.95" oninput="calcUKRM()">
</div>
<label>Доля частотных приводов / ЧПУ в нагрузке:</label>
<select id="qHarm" onchange="calcUKRM()"><option value="low">Менее 20% (стандартная УКРМ)</option><option value="high">Более 20% (нужны дроссели 7%/14%)</option></select>
<div class="calc-res" id="resUKRM"></div>`;

box.append(c1, c2, c3, c4);
calcCable(); calcDrop(); calcKZ(); calcUKRM();
if (typeof renderCalcsExt === 'function') renderCalcsExt(box);
}

function calcCable() {
const p = parseFloat(document.getElementById('cPwr').value) || 0;
const v = document.getElementById('cVolt').value;
const lay = document.getElementById('cLay').value;
const i = v === '380' ? (p * 1000) / (1.732 * 380 * 0.9) : (p * 1000) / (220 * 0.95);

const ampsAir = new Array(19, 27, 38, 50, 70, 90, 115, 145, 175, 215, 260);
const ampsGnd = new Array(27, 38, 49, 65, 90, 115, 140, 175, 210, 250, 300);
const amps = lay === 'air' ? ampsAir : ampsGnd;
const secs = new Array('1.5', '2.5', '4', '6', '10', '16', '25', '35', '50', '70', '95');
const brek = new Array('10 А', '16 А', '25 А', '32 А', '40 А', '63 А', '80 А', '100 А', '125 А', '160 А', '200 А');

let resSec = 'более 95', resBr = 'от 250 А';
for (let k = 0; k < amps.length; k++) { if (amps[k] >= i * 1.15) { resSec = secs[k]; resBr = brek[k]; break; } }
document.getElementById('resCable').innerText = 'Ток: ' + i.toFixed(1) + ' А • Кабель: ' + resSec + ' мм²\nАвтомат защиты: ' + resBr + ' (характеристика C).';
}

function calcDrop() {
const p = parseFloat(document.getElementById('dPwr').value) || 0;
const len = parseFloat(document.getElementById('dLen').value) || 0;
const sec = parseFloat(document.getElementById('dSec').value) || 6;
const mat = document.getElementById('dMat').value;
const v = parseFloat(document.getElementById('dVolt').value) || 380;
const gamma = mat === 'cu' ? 57 : 35;
const du = ((v === 380 ? 1 : 2) * (p * 1000) * len * 100) / (gamma * sec * v * v);
const el = document.getElementById('resDrop');
el.style.borderLeftColor = du <= 5 ? '#16a34a' : '#dc2626';
el.style.background = du <= 5 ? '#f0fdf4' : '#fef2f2';
el.innerText = 'Потери напряжения ΔU: ' + du.toFixed(2) + '%\n' + (du <= 5 ? '✅ В пределах нормы (≤ 5% по ПУЭ).' : '⚠️ Превышение 5%! Увеличьте сечение кабеля.');
}

function calcKZ() {
const tp = document.getElementById('kzTp').value;
const len = parseFloat(document.getElementById('kzLen').value) || 0;
const sec = parseFloat(document.getElementById('kzSec').value) || 10;
const inNom = parseFloat(document.getElementById('kzIn').value) || 32;
const zTp = tp === '400' ? 0.036 : (tp === '630' ? 0.023 : 0.015);
const zLine = (2 * 0.0225 * len) / sec;
const ikz = 220 / (zTp + zLine);
const needI = inNom * 11;
const ok = ikz >= needI;
const el = document.getElementById('resKZ');
el.style.borderLeftColor = ok ? '#16a34a' : '#dc2626';
el.style.background = ok ? '#f0fdf4' : '#fef2f2';
el.innerText = 'Ток 1-фазного КЗ: ' + Math.round(ikz) + ' А (требуется ≥ ' + needI + ' А)\n' + (ok ? '✅ Автомат C' + inNom + ' сработает за 0.4 сек (ПУЭ п. 1.7.79).' : '⚠️ Автомат не отсечет КЗ! Увеличьте сечение или ставьте хар-ку B.');
}

function calcUKRM() {
const p = parseFloat(document.getElementById('qPwr').value) || 0;
const c1 = Math.min(0.99, Math.max(0.4, parseFloat(document.getElementById('qCos1').value) || 0.72));
const c2 = Math.min(0.99, Math.max(0.8, parseFloat(document.getElementById('qCos2').value) || 0.95));
const harm = document.getElementById('qHarm').value;
const tg1 = Math.tan(Math.acos(c1));
const tg2 = Math.tan(Math.acos(c2));
const qkvar = Math.max(0, p * (tg1 - tg2));
const typeTxt = harm === 'high' ? 'УКРМФ с антирезонансными дросселями (защита от гармоник ЧРП).' : 'Стандартная конденсаторная установка УКРМ-0.4.';
document.getElementById('resUKRM').innerText = 'Требуемая мощность батареи: ' + Math.ceil(qkvar) + ' кВАр\nРекомендация: ' + typeTxt;
}
