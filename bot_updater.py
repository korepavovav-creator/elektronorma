import urllib.request
import json
import os
import re
from datetime import datetime

GEMINI_KEY = os.environ.get("GEMINI_API_KEY", "")

KEYWORDS = [
    "электро", "энерг", "пожарн", "гост", "свод правил", "сп ",
    "ростехнадзор", "минэнерго", "минстрой", "теплиц", "котельн",
    "подстанц", "кабел", "освещен", "заземл", "молниезащит", "взрывозащит"
]

ROUTING = [
    (["теплиц", "парник", "растен"], "agro", "gh"),
    (["животновод", "птицефабр", "ферм"], "agro", "farm"),
    (["зерн", "элеватор", "мельниц"], "agro", "elev"),
    (["паркинг", "стоянк", "электромобил", "зарядн"], "civil", "park"),
    (["торгов", "общественн", "трц"], "civil", "mall"),
    (["высотн", "более 50", "свыше 50"], "civil", "jk_high"),
    (["жилых", "многоквартир", "жк"], "civil", "jk_std"),
    (["больниц", "медицин", "клиник"], "med", "hosp"),
    (["школ", "дошкольн", "образовательн"], "med", "school"),
    (["котельн", "теплоснабж", "газораспредел"], "energy", "boiler"),
    (["водоснабж", "канализац", "насосн"], "energy", "water"),
    (["нефт", "газ", "азс", "химич", "взрывозащит"], "oil", "azs"),
    (["склад", "логистич"], "prom", "sklad"),
    (["машиностро", "цех", "промышлен", "производств"], "prom", "mach"),
    (["цод", "обработки данных", "связ"], "it", "dc"),
    (["подстанц", "лэп", "сетев", "трансформатор"], "net", "tp"),
    (["шахт", "карьер", "металлург", "горн"], "mining", "metall"),
    (["строительн", "площадк", "кран"], "build", "site")
]

def route_doc(title):
    t = title.lower()
    for words, sec, sub in ROUTING:
        if any(w in t for w in words):
            return sec, sub
    return "civil", "jk_std"

def build_pitch(code, title):
    if GEMINI_KEY:
        prompt = (
            f"Ты главный инженер и эксперт B2B-продаж электрооборудования в РФ. Документ: {code} — '{title}'. "
            f"Верни ТОЛЬКО JSON без markdown с ключами: 'p' (суть изменения, 1 предл.), 'pain' (риск клиента, 1 предл.), "
            f"'prod' (какое электрооборудование продаем), 'talk' (фраза для звонка энергетику), 'eng' (инженерное решение для проекта)."
        )
        url = f"https://googleapis.com{GEMINI_KEY}"
        body = json.dumps({"contents": [{"parts": [{"text": prompt}]}]}).encode("utf-8")
        req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=20) as res:
                data = json.loads(res.read().decode("utf-8"))
                raw = data["candidates"][0]["content"]["parts"][0]["text"]
                return json.loads(re.sub(r"```json|```", "", raw).strip())
        except Exception:
            pass

    return {
        "p": f"Официальное опубликование: {title}.",
        "pain": "Риск замечаний экспертизы или предписания инспектора Ростехнадзора/МЧС при проверке.",
        "prod": "Сертифицированное электрощитовое оборудование, кабельная продукция и системы защиты под новые требования.",
        "talk": f"Здравствуйте! Вышел новый норматив {code}, затрагивающий ваши объекты. Подготовили подборку оборудования — удобно обсудить?",
        "eng": "Проверить применимость документа к стадии ПД/РД с учетом даты ГПЗУ и внести корректировки в спецификацию."
    }

def check_pravo_gov():
    today_str = datetime.now().strftime("%d.%m.%Y")
    url = "http://pravo.gov.ru"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    records = []

    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            for item in data.get("items", []):
                title = item.get("complexName") or item.get("name") or ""
                eo_num = item.get("eoNumber", "")
                raw_dt = item.get("publishDate", "")[:10]
                dt_ru = f"{raw_dt[8:10]}.{raw_dt[5:7]}.{raw_dt[0:4]}" if "-" in raw_dt else today_str

                if any(k in title.lower() for k in KEYWORDS):
                    sec, sub = route_doc(title)
                    code = f"Офиц. акт № {eo_num}"
                    info = build_pitch(code, title)
                    records.append({
                        "sec": sec,
                        "sub": sub,
                        "code": code,
                        "dt": dt_ru,
                        "h": title[:160] + ("..." if len(title) > 160 else ""),
                        "p": info["p"],
                        "pain": info["pain"],
                        "prod": info["prod"],
                        "talk": info["talk"],
                        "eng": info["eng"]
                    })
    except Exception as e:
        print("Ошибка опроса реестра:", e)
    return records

def save_all(records):
    file_path = "auto_updates.js"
    existing = []
    if os.path.exists(file_path):
        with open(file_path, "r", encoding="utf-8") as f:
            m = re.search(r"const autoUpdates = (\[.*?\]);", f.read(), re.S)
            if m:
                try:
                    existing = json.loads(m.group(1))
                except Exception:
                    existing = []

    known = {r["code"] for r in existing}
    added = 0
    for r in records:
        if r["code"] not in known:
            existing.insert(0, r)
            added += 1

    existing = existing[:120]

    js = (
        "const autoUpdates = " + json.dumps(existing, ensure_ascii=False, indent=2) + ";\n"
        "if (typeof salesDB !== 'undefined') {\n"
        "  autoUpdates.forEach(r => {\n"
        "    if (salesDB[r.sec] && salesDB[r.sec].subs[r.sub]) {\n"
        "      salesDB[r.sec].subs[r.sub].items.unshift({c:r.code, dt:r.dt, h:r.h, p:r.p, pain:r.pain, prod:r.prod, talk:r.talk});\n"
        "    }\n"
        "  });\n"
        "}\n"
        "if (typeof db !== 'undefined') {\n"
        "  autoUpdates.forEach(r => {\n"
        "    if (db[r.sec] && db[r.sec].subs[r.sub]) {\n"
        "      db[r.sec].subs[r.sub].u.unshift({c:r.code, dt:r.dt, h:r.h, p:r.p, s:[r.eng]});\n"
        "    }\n"
        "  });\n"
        "}\n"
    )
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(js)
    print(f"Обновлено! Новых актов: {added}")

if __name__ == "__main__":
    save_all(check_pravo_gov())
