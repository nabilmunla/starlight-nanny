/* Interface words. Russian is the original; the game speaks to the player as «вы».
   ui.btn.* are buttons: 18 characters at most, checked by tests/text.js. */
(function(SN){'use strict';
SN.text({
'ui.name':['Звёздная няня','Starlight Nanny'],

/* ---------- buttons ---------- */
'ui.btn.play':['Играть','Play'],
'ui.btn.go':['Поехали','Let’s go'],
'ui.btn.next':['Дальше','Next'],
'ui.btn.resume':['Играть дальше','Keep playing'],
'ui.btn.help':['Подсказки','Tips'],
'ui.btn.leave':['Бросить день','Leave the day'],
'ui.btn.leave2':['Точно бросить?','Really leave?'],
'ui.btn.map':['Открытки','Postcards'],
'ui.btn.shop':['Магазин','Shop'],
'ui.btn.album':['Альбом','Album'],
'ui.btn.back':['Назад','Back'],
'ui.btn.first':['С первого дня','From the first day'],
'ui.btn.goon':['Дальше: день {n}','Go on: day {n}'],
'ui.btn.ok':['Хорошо','All right'],
'ui.btn.keep':['Запомнить','Keep it'],
'ui.btn.remember':['Вспомнить','Remember'],
'ui.btn.clockoff':['Выключить часы','Turn the clock off'],
'ui.btn.clockon':['Включить часы','Turn the clock on'],
'ui.btn.title':['На обложку','Title page'],
'ui.btn.move':['Перенести игру','Move your game'],
'ui.btn.havecode':['У меня есть код','I have a code'],
'ui.btn.copy':['Скопировать код','Copy the code'],
'ui.btn.copied':['Скопировано','Copied'],
'ui.btn.bring':['Перенести сюда','Bring it here'],
'ui.btn.replace':['Заменить','Replace it'],
'ui.btn.leaveit':['Оставить как есть','Leave it as it is'],
'ui.btn.undo':['Вернуть прежнюю','Undo the move'],
'ui.btn.undo2':['Точно вернуть?','Really undo it?'],
'ui.btn.getcode':['Взять код','Get the code'],
'ui.btn.notnow':['Не сейчас','Not now'],

/* ---------- how shall we play ---------- */
'ui.clock.title':['Как играем?','How shall we play?'],
'ui.clock.on':['С часами','With the clock'],
'ui.clock.on.line':['За скорость — золотая звезда.','A gold star for speed.'],
'ui.clock.off':['Без часов','Without the clock'],
'ui.clock.off.line':['Никто не торопит. Бельё подождёт, оно всегда ждёт.','Nobody is in a hurry. The laundry will wait. It always has.'],
'ui.clock.later':['Передумать можно в любой день.','You can change your mind any day.'],

/* ---------- somebody who played version 1 ---------- */
'ui.old.title':['С возвращением!','Welcome back!'],
'ui.old.text':['Дом подновили, а у истории появилось начало.','The house has been done up, and the story now has a beginning.'],
'ui.old.keep':['Монеты и всё купленное на месте.','Your coins and everything you bought are still here.'],

/* ---------- day card ---------- */
'ui.day':['День {n}','Day {n}'],
'ui.day.half':['Между делом','In between'],
'ui.new':['Новое','New'],
'ui.star.by':['Звезда: до {t}','Star: inside {t}'],
'ui.moon.by':['Луна: без спешки','Moon: no hurry'],

/* ---------- evening ---------- */
'ui.news.issue':['Вечерний выпуск','Evening edition'],
'ui.news.price':['Цена: одна сплетня','Price: one rumour'],
'ui.eve.time':['Управились за {t}','All done in {t}'],
'ui.eve.calm':['Управились без спешки','All done, no hurry'],
'ui.eve.star':['Золотая звезда!','A gold star!'],
'ui.eve.moon':['Серебряная луна!','A silver moon!'],
'ui.eve.find':['Находка: {x}','Found: {x}'],
'ui.eve.mask':['Разоблачение: {x}','Unmasked: {x}'],
'ui.eve.photo':['Новое фото в альбоме','A new photo in the album'],

/* ---------- Dasha’s room ---------- */
'ui.room.first':['Дашина комната. Пока пустовата, зато своя.','Dasha’s room. A little bare, but it’s her own.'],
'ui.room.post':['Пришла новая открытка!','A new postcard has come!'],
'ui.room.soon':['Дальше история ещё пишется.','The next part is still being written.'],

/* ---------- postcards ---------- */
'ui.map.title':['Открытки бабушке','Postcards to Granny'],
'ui.map.locked':['Ещё не отправлена','Not sent yet'],
'ui.map.hint':['Каждое окно — день. Нажмите на освещённое.','Every window is a day. Tap one with a light on.'],

/* ---------- shop ---------- */
'ui.shop.title':['Магазин','The Shop'],
'ui.shop.tools':['Для дела','For work'],
'ui.shop.home':['Для себя','For Dasha'],
'ui.shop.kerchiefs':['Косынки','Kerchiefs'],
'ui.shop.travels':['Ездит с вами','Travels with you'],
'ui.shop.have':['Уже дома','At home'],
'ui.shop.max':['Лучше некуда','The very best'],
'ui.shop.wear':['Надеть','Wear'],
'ui.shop.worn':['Надета','Wearing'],

/* ---------- album ---------- */
'ui.album.title':['Альбом','The Album'],
'ui.album.photos':['Фото','Photos'],
'ui.album.finds':['Находки','Finds'],
'ui.album.papers':['Газеты','Papers'],
'ui.album.masks':['Маски','Masks'],
'ui.album.nophoto':['Ещё проявляется','Still developing'],
'ui.album.nofind':['Ищите золотой отблеск.','Look for a golden glint.'],
'ui.album.nomask':['Ходит неузнанной','Still at large'],
'ui.album.nopaper':['Вечером принесут первую газету.','The first paper comes this evening.'],
'ui.album.set':['Нашлись все четыре. Есть что вспомнить.','All four found. There’s a story in that.'],
'ui.album.later':['Этот ключ подойдёт в самом конце.','This key fits at the very end.'],

/* ---------- pause and settings ---------- */
'ui.pause':['Пауза','Pause'],
'ui.pause.line':['Дом подождёт. Он вас уже видел.','The house will wait. It’s used to you.'],
'ui.set.title':['Настройки','Settings'],
'ui.set.music':['Музыка','Music'],
'ui.set.fx':['Звуки','Sounds'],
'ui.set.clock':['Часы','Clock'],
'ui.set.lang':['Язык','Language'],
'ui.set.radio':['Радио','Radio'],
'ui.lang':['Русский','English'],
'ui.on':['Вкл','On'],
'ui.off':['Выкл','Off'],
'ui.radio.auto':['По погоде','As it comes'],
'ui.radio.mansion':['Особняк','The mansion'],
'ui.radio.yacht':['Яхта','The yacht'],
'ui.radio.villa':['Вилла','The villa'],
'ui.radio.train':['Поезд','The train'],
'ui.radio.granny':['Бабушкин дом','Granny’s house'],
'ui.radio.winter':['Новый год','New Year'],
'ui.radio.night':['Колыбельная','The lullaby'],
'ui.help.title':['Подсказки','Tips'],

/* ---------- the game moves to another phone ---------- */
'ui.move.gift':['Дарите игру? Скопируйте код и отправьте его вместе со ссылкой: посвящение переедет вместе с ним. На том телефоне: «У меня есть код».','Giving the game away? Copy the code and send it with the link: the dedication travels with it. On the other phone: “I have a code”.'],
'ui.move.title':['Перенести игру','Move your game'],
'ui.move.text':['Чтобы играть дальше на другом телефоне, скопируйте этот код и вставьте его там.','To carry on playing on another phone, copy this code and paste it there.'],
'ui.move.icon':['Скопируйте код, откройте игру со значка и нажмите там «У меня есть код».','Copy the code, open the game from its icon and tap ‘I have a code’ there.'],
'ui.move.into':['Вставьте код с другого телефона, и игра продолжится с того же места.','Paste the code from your other phone and the game will carry on from the same place.'],
'ui.move.hand':['Код выделен. Нажмите на него и выберите «Скопировать».','The code is selected. Tap it and choose ‘Copy’.'],
'ui.move.code':['Код вашей игры','The code of your game'],
'ui.move.have':['Есть код с другого телефона?','Have a code from another phone?'],
'ui.move.place':['Вставьте код сюда','Paste the code here'],
'ui.move.empty':['Сначала вставьте код в эту строчку.','Paste the code into this line first.'],
'ui.move.bad':['Код не подошёл. Проверьте, что он скопирован целиком.','That code doesn’t fit. Please check that you copied all of it.'],
'ui.move.new':['Этот код из версии поновее. Закройте игру, откройте её снова и попробуйте ещё раз.','This code is from a newer version. Close the game, open it again and have another go.'],
'ui.move.same':['Это код этой же игры. Он пригодится на другом телефоне.','This is the code of this very game. It’s meant for your other phone.'],
'ui.bring.title':['Заменить игру?','Replace the game?'],
'ui.bring.from':['Приедет с кодом','Coming with the code'],
'ui.bring.here':['Сейчас здесь','Here now'],
'ui.bring.days':['Пройдено дней: {n}','Days finished: {n}'],
'ui.bring.coins':['Монет: {n}','Coins: {n}'],
'ui.bring.text':['Нынешняя игра не пропадёт. Её можно один раз вернуть: «Настройки», «Перенести игру».','The game you have now won’t be lost. You can bring it back once: Settings, Move your game.'],
'ui.moved.title':['С новосельем!','Welcome to your new home!'],
'ui.moved.text':['Всё доехало: дни, монеты и покупки. Ни одной вазы не разбили.','Everything arrived: days, coins and shopping. Not one vase broken.'],
'ui.undone.title':['Всё на месте','Back where it was'],
'ui.undone.text':['Прежняя игра вернулась, будто никуда и не уезжала.','Your old game is back, as if it had never been away.'],

/* ---------- an icon on the Home Screen, or at least a real browser. {b}: its name ---------- */
'ui.home.title':['Няня всегда под рукой','A nanny close at hand'],
'ui.home.why':['{b} может забыть игру, если не заходить неделю, а значок на экране «Домой» не забудет.','{b} may forget a game you haven’t opened for a week. An icon on your Home Screen won’t.'],
'ui.home.share':['Нажмите «Поделиться». Не видно? Загляните под три точки.','Tap ‘Share’. Can’t see it? Look under the three dots.'],
'ui.home.add':['Выберите: На экран «Домой».','Choose ‘Add to Home Screen’.'],
'ui.home.code':['Игра со значка начнётся с начала, поэтому возьмите с собой код.','The game in the icon starts from the beginning, so take your code along.'],
'ui.app':['Откройте игру в {b}: там у неё память лучше.','Open the game in {b}: it has a better memory there.'],

/* ---------- the card behind the moon ---------- */
'ui.ded.title':['Для кого эта игра?','Who is this game for?'],
'ui.ded.text':['Одна строчка. Она появится в самом конце.','One line. It turns up at the very end.'],
'ui.ded.place':['Напишите здесь','Write it here'],

/* ---------- an ordinary Tuesday ---------- */
'ui.tue.where':['Где сегодня вторник?','Where is it Tuesday today?'],
'ui.tue.mods':['В этот вторник','This Tuesday'],
'ui.tue.best':['Рекорд: {n}','Best: {n}'],

/* ---------- reasons that only some days need ---------- */
'say.nothungry':['Коко пока не голодна.','Coco isn’t hungry yet.'],
'say.many':['Десять дел. Больше не запомню.','Ten jobs. I can’t remember more.'],
'say.linebusy':['На верёвке нет места.','No room on the line.'],
'say.linefirst':['Мокрое. Сначала на верёвку.','Still wet. The line first.'],
'say.thaw':['Замёрзло. Пусть оттает.','Frozen stiff. Let it thaw.'],
'say.nowash':['Стирать пока нечего.','Nothing to wash yet.'],

/* ---------- other ---------- */
'ui.goal.done':['Есть! {x}','Done! {x}'],
'ui.goal.is':['Маленькая цель: {x}','Today’s small goal: {x}'],
'ui.turn':['Поверните телефон. Дом высокий.','Turn your phone round. It’s a tall house.'],
'ui.oops':['Что-то упало. Не в доме, в игре. Начните день ещё раз.','Something fell over. Not in the house, in the game. Please start the day again.'],
'ui.aria.game':['Дом','The house'],
'ui.aria.pause':['Пауза','Pause'],
'ui.aria.off':['Убрать из списка','Take off the list'],
'ui.aria.moon':['Луна','The moon'],
'ui.aria.sound':['Звук','Sound']
});

/* Typesetting, for every word loaded so far (this is the last text file), in the page only. No line ends with a lonely
   «в» or «я», none begins with a dash or «же», «кто-то» stays whole and the last line of a paragraph has two words.
   Telegrams are cut into strips by their spaces: not touched. */
const NB='\u00A0',SHORT=/(^|[\s\u00A0(«])(в|во|к|ко|с|со|о|об|у|и|а|на|не|ни|но|по|от|до|из|за|я|мы|ты|вы|он) /gi;
const set=s=>{s=s.replace(/([а-яё])-([а-яё])/gi,'$1-\u2060$2');if(s.split(' ').length<3)return s;s=s.replace(SHORT,'$1$2'+NB).replace(SHORT,'$1$2'+NB).replace(/ (—|же |бы )/g,NB+'$1');
  const i=s.lastIndexOf(' '),end=s.slice(i+1),before=s.slice(s.lastIndexOf(' ',i-1)+1,i);return s.split(' ').length>2&&!end.includes(NB)&&end.length<=11&&(before+end).length<=20?s.slice(0,i)+NB+end:s};
SN.typeset=()=>{for(const k in SN.dict){const v=SN.dict[k];for(const r of Array.isArray(v[0])?v:[v])if(r[0]!=='telegram')for(let i=r.length>2?1:0,n=i+2;i<n;i++)r[i]=set(r[i])}};   // main.js calls it once; the rules and the text tests want the words as written
})(globalThis.SN=globalThis.SN||{});
