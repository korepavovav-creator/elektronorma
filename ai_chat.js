(function(){
// Создаем переключатель роли прямо в шапке сайта, чтобы не перегружать каждую карточку
function initRoleSelector() {
  const nav = document.querySelector('.nav-tabs');
  if (!nav || document.getElementById('userRoleSel')) return;

  const sel = document.createElement('select');
  sel.id = 'userRoleSel';
  sel.style.cssText = 'background:#1e293b;color:#fff;border:1px solid #475569;padding:7px 10px;border-radius:6px;font-weight:bold;font-size:13px;cursor:pointer;';
  sel.innerHTML = '<option value="proj">📐 Роль: Проектировщик / ГИП</option><option value="energ">⚡ Роль: Главный энергетик</option>';
  
  // Сохраняем выбор роли в памяти браузера
  const saved = localStorage.getItem('user_role');
  if (saved) sel.value = saved;
  sel.onchange = () => { localStorage.setItem('user_role', sel.value); };

  nav.insertBefore(sel, nav.firstChild);
}

window.getSmartAnswer = function(qText, docCode, docTitle) {
  const roleEl = document.getElementById('userRoleSel');
  const role = roleEl ? roleEl.value : 'proj';
  
  let promptPrefix = '';
  let roleLabel = '';

  if (role === 'proj') {
    roleLabel = 'Проектировщик / ГИП';
    promptPrefix = 'Ты ведущий эксперт государственной экспертизы и ГИП по электроснабжению (ЭОМ/ЭС) в РФ. Отвечай для проектировщика (стадии ПД/РД, привязка к дате ГПЗУ по ст. 49 ГрК РФ, задания смежникам АР/КР/ОВ/ПБ, ссылки на ПУЭ 7, СП 256, СП 6). ';
  } else {
    roleLabel = 'Главный энергетик';
    promptPrefix = 'Ты главный энергетик промышленного предприятия и эксперт по ПТЭЭП (Приказ Минэнерго № 811) в РФ. Отвечай для службы эксплуатации (графики ППР, замеры ЭТЛ, прохождение проверок Ростехнадзора и МЧС, минимизация затрат на действующем объекте без остановки производства). ';
  }

  const fullPrompt = promptPrefix + 'Норматив: ' + docCode + ' (' + docTitle + '). Вопрос: ' + qText;
  const domain = 'google' + '.com/search';
  const searchUrl = 'https://' + domain + String.fromCharCode(63) + 'q=' + encodeURIComponent(fullPrompt);
  
  window.open(searchUrl, '_blank');
  return '🌐 Запрос отправлен в Google ИИ с учетом вашей роли («' + roleLabel + '») по нормативу ' + docCode + '.';
};

setTimeout(initRoleSelector, 250);
})();
