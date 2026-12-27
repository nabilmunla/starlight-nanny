/* All words, [ru, en]: DESIGN 11 as it is (tests/text.js compares them). */
(function(SN){'use strict';
SN.text({
'ui.name':['Звёздная няня','Starlight Nanny'], 'ui.villa':['Вилла «Мимоза»','Villa Mimosa'],
'ui.play':['Играть','Play'], 'ui.next':['Дальше','Next'], 'ui.again':['Ещё раз','Once more'], 'ui.skip':['Пропустить','Skip'],
'ui.menu':['Меню','Menu'], 'ui.resume':['Продолжить','Resume'], 'ui.restart':['Начать уровень заново','Restart the level'], 'ui.levels':['Уровни','Levels'],
'ui.level':['Уровень {n}','Level {n}'], 'ui.shop':['Магазин','Shop'], 'ui.settings':['Настройки','Settings'], 'ui.done':['Готово','Done'], 'ui.back':['Назад','Back'], 'ui.home':['На главную','Title screen'],
'ui.sounds':['Звуки','Sounds'], 'ui.music':['Музыка','Music'], 'ui.on':['вкл.','on'], 'ui.off':['выкл.','off'],
'ui.easy':['Без спешки','No rush'], 'ui.easy.note':['Время не заканчивается, а семья шалит реже','Time never runs out and the family misbehaves more slowly'],
'ui.glow':['Цвет контура','Glow colour'], 'ui.glow.red':['красный','red'], 'ui.glow.blue':['синий','blue'],
'ui.old':['Прежняя игра','The earlier game'], 'ui.lang':['English','Русский'], 'ui.clear':['Очистить очередь','Clear the queue'], 'ui.loading':['Расставляем мебель…','Arranging the furniture…'],
'ui.aria.game':['Дом. Нажимайте на беспорядок','The house. Tap the messes'], 'ui.lost':['Игра загрузилась не вся: слабая связь','Part of the game did not arrive: the connection is weak'],

'hud.time':['Время','Time'], 'hud.perfect':['Идеально','Perfect'], 'hud.score':['Счёт','Score'], 'hud.mess':['Беспорядок','Messes'],
'hud.chaos':['Ой-ой','Uh-oh'], 'hud.order':['Красота','Lovely'],

'fx.bonus':['−{n} с','−{n} s'], 'fx.penalty':['+{n} с','+{n} s'], 'fx.chain':['Цепочка!','Chain!'], 'fx.all':['Всё подчистую!','All gone!'],
'fx.catch':['Ага, попались!','Caught in the act!'], 'fx.peace':['Мир!','Peace!'], 'fx.fold':['Всё собрано! Пора стирать','All picked up! Time to wash'],
'fx.coffee':['Кофе! Полный вперёд!','Coffee! Full speed!'], 'fx.yum':['Вкуснота!','Yum!'], 'fx.crisp':['С корочкой!','Extra crispy!'], 'fx.fixed':['Больше не капает!','No more drips!'],
'fx.ready':['Готово!','Ready!'], 'fx.mess':['Ой…','Oops…'], 'fx.clean':['Чистота!','All clean!'], 'fx.sorry':['Я нечаянно!','I didn’t mean to!'],

'say.hands':['Руки заняты!','My hands are full!'], 'say.hands.wash':['Сначала бельё!','Laundry first!'], 'say.hands.meal':['Сначала ужин!','Dinner first!'], 'say.hands.bottle':['Сначала бутылочка!','Bottle first!'], 'say.clothes':['На полу ещё осталась одежда','There are still clothes on the floor'], 'say.run':['Ещё крутится','It is still running'],
'say.bottle':['Сначала нужна тёплая бутылочка','A warm bottle first'], 'say.food':['Сначала продукты из холодильника','Food from the fridge first'], 'say.coffee':['Кофе ещё варится','The coffee is still brewing'],

'h1':['Красный контур — значит беспорядок. Нажмите на диван!','A red outline means a mess. Tap the sofa!'],
'h2':['Нажимайте сразу на несколько вещей: Даша всё запомнит','Tap several things at once: Dasha will remember them all'],
'h3':['Три одинаковых дела подряд — это цепочка: минус 5 секунд!','Three jobs of a kind in a row make a chain: 5 seconds off!'],
'h4':['Облако пыли! Нажмите на него, пока пыль не осела','A dust cloud! Tap it before the dust settles'],
'h5':['Соберите с пола всю одежду','Pick up all the clothes'],
'h6':['Жёлтый контур — следующий шаг: стиральная машина, сушилка, комод','Yellow shows the next step: washer, dryer, dresser'],
'h7':['Малышка Кнопка зовёт! Кружок показывает, сколько она подождёт','Baby Button is calling! The ring shows how long she will wait'],
'h8':['Кофе сварился: с ним всё получается быстрее','The coffee is ready: everything goes faster with it'],
'h9':['Ужин: холодильник, плита, стол. Пока все едят, никто не мусорит','Dinner: fridge, stove, table. While they eat, nobody makes a mess'],
'h10':['Ссора! Помирите их, пока не полетели игрушки','A quarrel! Make peace before the toys start flying'],
'h11':['Кран течёт! Почините его, и лужи кончатся','The tap is leaking! Fix it and the puddles will stop'],

'open.1':['Вилла «Мимоза». До моря — две минуты. До порядка — немного дальше.','Villa Mimosa. Two minutes to the sea. Rather more to a tidy room.'],
'open.2':['Марк и Лина весь вечер прибирались. Стало вот так.','Mark and Lina spent all evening tidying up. This is the result.'],
'open.3':['Даша завязывает фартук. «Ничего, — говорит она. — Бывало и хуже. Нет, не бывало».','Dasha ties her apron. “I have seen worse,” she says. “No. I haven’t.”'],
'l.star':['Успеете за {t} — золотая звезда','Finish within {t} for a gold star'],
'l1.title':['Доброе утро, хаос','Good morning, chaos'], 'l1.sub':['Кухня и гостиная ждут','The kitchen and the living room are waiting'],
'mid2.1':['Из лагеря вернулся Тёма. Привёз чемодан, полный футболок, и ни одной чистой.','Theo is back from camp with a suitcase full of T-shirts. Not one of them is clean.'],
'l2.title':['Большая стирка','The big wash'], 'l2.sub':['Одежда лежит по всему дому','There are clothes all over the house'],
'mid3.1':['Сегодня ужинают все вместе. Соня уже накрыла на стол. Фломастерами.','Dinner is for everyone tonight. Sonya has already set the table. In felt-tip pen.'],
'l3.title':['Ужин на шестерых','Dinner for six'], 'l3.sub':['Всё и сразу. Глубокий вдох!','Everything at once. Deep breath!'],
'end.1':['Дом сияет. Все сыты. Кнопка спит.','The house shines. Everyone has eaten. Button is asleep.'],
'end.2':['Даша садится на чистый диван. Впервые за день его никто не занял.','Dasha sits down on the clean sofa. For once, nobody got there first.'],
'ded.head':['Эта игра — для тебя','This game is for you'], 'ded.note':['Эта строчка появится в самом конце','This line appears at the very end'], 'ded.foot':['Тебе здесь всегда рады','You are always welcome here'],

'res.win':['Чисто!','Spotless!'], 'res.star':['Золотая звезда!','A gold star!'], 'res.fast':['Быстрее идеального на {n} с','{n} s faster than perfect'], 'res.near':['До звезды не хватило {n} с','{n} s short of the star'], 'res.far':['Звезда ждёт: {t}','The star is waiting: {t}'],
'res.best':['Лучшее время: {t}','Best time: {t}'], 'res.coins':['Монеты: +{n}','Coins: +{n}'], 'res.bonus':['Бонус за время: {n}','Time bonus: {n}'],
'over.title':['Время вышло','Time’s up'], 'over.1':['Ничего страшного. Диван подождёт: он привык.','Never mind. The sofa can wait: it is used to it.'], 'over.2':['Можно ещё раз или совсем без часов.','Try again, or play without the clock.'],

'shop.coins':['Монеты: {n}','Coins: {n}'], 'shop.have':['Куплено','Bought'], 'shop.few':['Не хватает {n}','{n} more needed'],
'shop.shoes':['Быстрые кеды','Quick sneakers'], 'shop.shoes.line':['Даша ходит на 20% быстрее','Dasha walks 20% faster'],
'shop.mop':['Чудо-швабра','Wonder mop'], 'shop.mop.line':['Мыть и вытирать на 30% быстрее','Mopping and wiping 30% faster'],
'shop.wash':['Турбостирка','Turbo laundry'], 'shop.wash.line':['Стирка и сушка вдвое быстрее','Washing and drying twice as fast'],
'shop.coffee':['Большой кофейник','Big coffee pot'], 'shop.coffee.line':['Бодрости хватает на 20 секунд','The boost lasts 20 seconds'],

'name.dasha':['Даша','Dasha'], 'name.mark':['Марк','Mark'], 'name.lina':['Лина','Lina'], 'name.theo':['Тёма','Theo'], 'name.sonya':['Соня','Sonya'], 'name.button':['Кнопка','Button'],

/* not in DESIGN 11: the first hint when the glow is set to blue */
'h1.blue':['Синий контур — значит беспорядок. Нажмите на диван!','A blue outline means a mess. Tap the sofa!'],
/* two more refusals of the rules (why = cook, warm) */
'say.cook':['Ещё готовится','It is still cooking'], 'say.warm':['Бутылочка ещё греется','The bottle is still warming']
});
})(globalThis.SN=globalThis.SN||{});
