const autoUpdates = [];
if (typeof salesDB !== 'undefined') {
  autoUpdates.forEach(r => {
    if (salesDB[r.sec] && salesDB[r.sec].subs[r.sub]) {
      salesDB[r.sec].subs[r.sub].items.unshift({c:r.code, dt:r.dt, h:r.h, p:r.p, pain:r.pain, prod:r.prod, talk:r.talk});
    }
  });
}
if (typeof db !== 'undefined') {
  autoUpdates.forEach(r => {
    if (db[r.sec] && db[r.sec].subs[r.sub]) {
      db[r.sec].subs[r.sub].u.unshift({c:r.code, dt:r.dt, h:r.h, p:r.p, s:[r.eng]});
    }
  });
}
