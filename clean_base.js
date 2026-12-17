(function(){
// Полностью очищаем все старые тестовые карточки из первичных файлов
Object.keys(db).forEach(sec => {
  Object.keys(db[sec].subs).forEach(sub => {
    db[sec].subs[sub].u = [];
  });
});
})();
