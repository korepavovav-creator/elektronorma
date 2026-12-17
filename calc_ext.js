function renderCalcsExt(box) {
// 5. Подбор УЗДП (Защита от дугового пробоя по СП 256)
const c5 = document.createElement('div');
c5.className = 'calc-card';
c5.innerHTML = `
<h3>5. Подбор УЗДП (СП 256.1325800 Изм. №6)</h3>
<label>Тип объекта и помещения:</label>
<select id="uzObj" onchange="calcUZDP()">
<option value="flat">Квартира (спальня, детская, гостиная)</option>
<option value="wood">Деревянный дом / каркасник / вагон-дом</option>
<option value="soc">Школа / Детсад / Музей / Архив</option>
<option value="tech">Техпомещение / Насосная / Вентиляция</option>
</select>
<label>Номинал защищаемой линии:</label>
<select id="uzIn" onchange="calcUZDP()">
<option value="10">10 А (Освещение)</option>
<option value="16" selected>16 А (Розеточная сеть)</option>
<option value="25">25 А (Силовая линия)</option>
</select>
<div class="calc-res" id="resUZDP"></div>`;

// 6. Расчет АКБ для ИБП
const c6 = document.createElement('div');
c6.className = 'calc-card';
c6.innerHTML = `
<h3>6. Емкость АКБ для ИБП (автономность)</h3>
<label>Мощность (кВт) и Время работы (мин):</label>
<div style="display:flex;gap:8px">
<input type="number" id="uPwr" value="15" oninput="calcUPS()">
<input type="number" id="uTime" value="120" oninput="calcUPS()">
</div>
<label>Шина постоянного тока ИБП (В):</label>
<select id="uVdc" onchange="calcUPS()">
<option value="384">384 В (32 АКБ по 12 В — пром. ИБП)</option>
<option value="480">480 В (40 АКБ по 12 В — пром. ИБП)</option>
<option value="48">48 В (4 АКБ — для котельной / АСУ)</option>
</select>
<div class="calc-res" id="resUPS"></div>`;

// 7. Контур заземления (вертикальные штыри)
const c7 = document.createElement('div');
c7.className = 'calc-card';
c7.innerHTML = `
<h3>7. Расчет контура заземления (ПУЭ гл. 1.7)</h3>
<label>Тип грунта и Норма сопротивления (Ом):</label>
<div style="display:flex;gap:8px">
<select id="gSoil" onchange="calcGnd()">
<option value="40">Суглинок / Чернозем (40 Ом·м)</option>
<option value="100" selected>Глина влажная / Супесь (100 Ом·м)</option>
<option value="300">Песок / Щебень (300 Ом·м)</option>
</select>
<select id="gNorm" onchange="calcGnd()">
<option value="4" selected>4 Ом (ТП / Общий контур)</option>
<option value="10">10 Ом (Повторное / Газ)</option>
<option value="30">30 Ом (Частный дом / Опора)</option>
</select>
</div>
<label>Длина одного вертикального электрода (м):</label>
<select id="gLen" onchange="calcGnd()"><option value="3" selected>3 метра (стандарт)</option><option value="6">6 метров (глубинный)</option></select>
<div class="calc-res" id="resGnd"></div>`;

// 8. Подбор мощности ДГУ с учетом пусковых токов
const c8 = document.createElement('div');
c8.className = 'calc-card';
c8.innerHTML = `
<h3>8. Подбор мощности ДГУ (дизель-генератора)</h3>
<label>Постоянная нагрузка (кВт) и Мощность крупного двигателя (кВт):</label>
<div style="display:flex;gap:8px">
<input type="number" id="dgBase" value="40" placeholder="База, кВт" oninput="calcDGU()">
<input type="number" id="dgMot" value="15" placeholder="Двигатель, кВт" oninput="calcDGU()">
</div>
<label>Способ пуска самого мощного двигателя:</label>
<select id="dgStart" onchange="calcDGU()">
<option value="1.6">Частотный преобразователь (ЧРП) — кратность 1.6</option>
<option value="2.5">Устройство плавного пуска (УПП) — кратность 2.5</option>
<option value="5.0">Прямой пуск (DOL) — кратность 5.0</option>
</select>
<div class="calc-res" id="resDGU"></div>`;

box.append(c5, c6, c7, c8);
calcUZDP(); calcUPS(); calcGnd(); calcDGU();
}

function calcUZDP() {
const obj = document.getElementById('uzObj').value;
const nom = document.getElementById('uzIn').value;
const req = {
flat: 'ОБЯЗАТЕЛЬНО по СП 256 (Изм. №6): УЗДП ' + nom + ' А + УЗО 30 мА (или комбинированный АВДТ+УЗДП).',
wood: 'ОБЯЗАТЕЛЬНО: УЗДП ' + nom + ' А с функцией защиты от перенапряжения (275 В) для деревянных конструкций.',
soc: 'ОБЯЗАТЕЛЬНО по СП 118 / СП 251: УЗДП ' + nom + ' А на групповые линии.',
tech: 'НЕ ТРЕБУЕТСЯ (в цепях насосов, вентиляции и лифтов УЗДП не ставится во избежание ложных срабатываний).'
};
document.getElementById('resUZDP').innerText = req[obj];
}

function calcUPS() {
const p = parseFloat(document.getElementById('uPwr').value) || 0;
const t = parseFloat(document.getElementById('uTime').value) || 0;
const vdc = parseFloat(document.getElementById('uVdc').value) || 384;
const ah = (p * 1000 * (t / 60)) / (vdc * 0.92 * 0.8);
document.getElementById('resUPS').innerText = 'Емкость массива АКБ: ~' + Math.ceil(ah) + ' Ач при шине ' + vdc + ' В.\n(Для лифта учитывайте ПВ 40% и пусковой ток ЧРП).';
}

function calcGnd() {
const rho = parseFloat(document.getElementById('gSoil').value) || 100;
const norm = parseFloat(document.getElementById('gNorm').value) || 4;
const l = parseFloat(document.getElementById('gLen').value) || 3;
// Сопротивление одного вертикального электрода (d=0.018м, заглубление 0.7м)
const rOne = (0.366 * rho / l) * (Math.log10(2 * l / 0.018) + 0.5 * Math.log10((4 * (l/2 + 0.7) + l) / (4 * (l/2 + 0.7) - l)));
// С учетом коэффициента использования ~0.75
const count = Math.ceil(rOne / (norm * 0.75));
document.getElementById('resGnd').innerText = 'Сопротивление 1 электрода: ~' + rOne.toFixed(1) + ' Ом\nПотребуется вертикальных штырей (по ' + l + ' м): ' + count + ' шт. (с шагом ≥ ' + l + ' м).';
}

function calcDGU() {
const base = parseFloat(document.getElementById('dgBase').value) || 0;
const mot = parseFloat(document.getElementById('dgMot').value) || 0;
const kStart = parseFloat(document.getElementById('dgStart').value) || 1.6;
// Расчетная мощность с учетом пика пуска двигателя и запаса 20%
const totalKw = (base + mot * kStart) * 1.15;
const totalKva = totalKw / 0.8;
document.getElementById('resDGU').innerText = 'Рекомендуемая номинальная мощность ДГУ:\nот ' + Math.ceil(totalKw) + ' кВт (' + Math.ceil(totalKva) + ' кВА) с учетом пускового тока.';
}
