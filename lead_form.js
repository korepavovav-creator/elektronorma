(function(){
const PHONE_DISPLAY = "8 (000) 000-00-00";
const EMAIL_DISPLAY = "0000@u-energo.ru";
const REAL_TG_PHONE = "+79992279997";
const REAL_EMAIL = "akorepanov@u-energo.ru";

function start() {
  const nav = document.querySelector('.nav-tabs');
  if (!nav || document.getElementById('leadBtnMain')) return;

  const btn = document.createElement('button');
  btn.id = 'leadBtnMain';
  btn.className = 'tab-btn';
  btn.style.background = '#059669';
  btn.textContent = '📩 Запрос в техподдержку';
  btn.onclick = () => {
    const b = document.getElementById('objBadge');
    document.getElementById('lObj').value = b ? b.textContent.split('•')[0].trim() : 'Объект';
    document.getElementById('leadStatus').style.display = 'none';
    document.getElementById('leadModal').style.display = 'flex';
  };
  nav.appendChild(btn);

  const m = document.createElement('div');
  m.id = 'leadModal';
  m.style.cssText = 'display:none;position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(15,23,42,0.75);z-index:9999;align-items:center;justify-content:center;padding:15px;box-sizing:border-box;';
  
  m.innerHTML = '<div style="background:#fff;max-width:460px;width:100%;border-radius:12px;padding:22px;font-family:Segoe UI,Arial,sans-serif;box-shadow:0 10px 25px rgba(0,0,0,0.2);">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
      '<strong style="font-size:18px;color:#0f172a;">🛠 Запрос в инженерную техподдержку</strong>' +
      '<button onclick="document.getElementById(\'leadModal\').style.display=\'none\'" style="border:none;background:none;font-size:18px;cursor:pointer;color:#64748b;">✖</button>' +
    '</div>' +
    '<div style="background:#f0fdf4;border:1px solid #bbf7d0;padding:8px 12px;border-radius:6px;font-size:13px;color:#166534;margin-bottom:12px;">' +
      'Дежурный инженер: <strong>' + PHONE_DISPLAY + '</strong> • <strong>' + EMAIL_DISPLAY + '</strong>' +
    '</div>' +
    '<label style="display:block;font-size:12px;font-weight:bold;margin-bottom:4px;">Ваш объект / отрасль:</label>' +
    '<input id="lObj" style="width:100%;padding:8px;margin-bottom:8px;border:1px solid #cbd5e1;border-radius:6px;box-sizing:border-box;">' +
    '<label style="display:block;font-size:12px;font-weight:bold;margin-bottom:4px;">Суть вопроса или перечень оборудования:</label>' +
    '<textarea id="lTask" rows="3" placeholder="Опишите ваш вопрос по нормативу или задачу на подбор..." style="width:100%;padding:8px;margin-bottom:8px;border:1px solid #cbd5e1;border-radius:6px;box-sizing:border-box;font-family:inherit;"></textarea>' +
    '<label style="display:block;font-size:12px;font-weight:bold;margin-bottom:4px;">Ваши контакты (Имя, Телефон, Email):</label>' +
    '<input id="lContact" placeholder="Иван, +7 (000) 000-00-00" style="width:100%;padding:8px;margin-bottom:12px;border:1px solid #cbd5e1;border-radius:6px;box-sizing:border-box;">' +
    '<div id="leadStatus" style="display:none;padding:10px;border-radius:6px;font-size:13px;margin-bottom:10px;font-weight:bold;"></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '<button id="sendTgBtn" style="flex:1;background:#2563eb;color:#fff;border:none;padding:11px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:13.5px;">✈️ Отправить в Telegram</button>' +
      '<button id="sendMailBtn" style="flex:1;background:#0f172a;color:#fff;border:none;padding:11px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:13.5px;">✉️ Отправить на почту</button>' +
    '</div>' +
  '</div>';
  
  document.body.appendChild(m);

  function getFormData() {
    const obj = document.getElementById('lObj').value.trim();
    const task = document.getElementById('lTask').value.trim();
    const contact = document.getElementById('lContact').value.trim();
    if (!task || !contact) {
      alert('Пожалуйста, заполните суть вопроса и ваши контакты!');
      return null;
    }
    return { obj, task, contact };
  }

  document.getElementById('sendTgBtn').onclick = () => {
    const d = getFormData();
    if (!d) return;
    const text = 'Запрос в техподдержку ЭлектроНорма:\nОбъект: ' + d.obj + '\nЗадача: ' + d.task + '\nКонтакты: ' + d.contact;
    const url = 'https://' + 't.me/' + REAL_TG_PHONE + String.fromCharCode(63) + 'text=' + encodeURIComponent(text);
    window.open(url, '_blank');
    m.style.display = 'none';
  };

  document.getElementById('sendMailBtn').onclick = () => {
    const d = getFormData();
    if (!d) return;
    const subj = 'Запрос в техподдержку ЭлектроНорма: ' + d.obj;
    const body = 'Объект: ' + d.obj + '\nЗадача: ' + d.task + '\nКонтакты клиента: ' + d.contact;
    const mailUrl = 'mailto:' + REAL_EMAIL + String.fromCharCode(63) + 'subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
    window.location.href = mailUrl;
    m.style.display = 'none';
  };
}
setTimeout(start, 200);
})();
