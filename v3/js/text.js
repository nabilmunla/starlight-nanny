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
'h2':['Нажимайте сразу на несколько вещей: Карина всё запомнит','Tap several things at once: Karina will remember them all'],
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
'open.3':['Карина завязывает фартук. «Ничего, — говорит она. — Бывало и хуже. Нет, не бывало».','Karina ties her apron. “I have seen worse,” she says. “No. I haven’t.”'],
'l.star':['Успеете за {t} — золотая звезда','Finish within {t} for a gold star'],
'l1.title':['Доброе утро, хаос','Good morning, chaos'], 'l1.sub':['Кухня и гостиная ждут','The kitchen and the living room are waiting'],
'mid2.1':['Из лагеря вернулся Тёма. Привёз чемодан, полный футболок, и ни одной чистой.','Theo is back from camp with a suitcase full of T-shirts. Not one of them is clean.'],
'l2.title':['Большая стирка','The big wash'], 'l2.sub':['Одежда лежит по всему дому','There are clothes all over the house'],
'mid3.1':['Сегодня ужинают все вместе. Соня уже накрыла на стол. Фломастерами.','Dinner is for everyone tonight. Sonya has already set the table. In felt-tip pen.'],
'l3.title':['Ужин на шестерых','Dinner for six'], 'l3.sub':['Всё и сразу. Глубокий вдох!','Everything at once. Deep breath!'],
'end.1':['Дом сияет. Все сыты. Кнопка спит.','The house shines. Everyone has eaten. Button is asleep.'],
'end.2':['Карина садится на чистый диван. Впервые за день его никто не занял.','Karina sits down on the clean sofa. For once, nobody got there first.'],
'ded.head':['Эта игра — для тебя','This game is for you'], 'ded.note':['Эта строчка появится в самом конце','This line appears at the very end'], 'ded.foot':['Тебе здесь всегда рады','You are always welcome here'],

'res.win':['Чисто!','Spotless!'], 'res.star':['Золотая звезда!','A gold star!'], 'res.fast':['Быстрее идеального на {n} с','{n} s faster than perfect'], 'res.near':['До звезды не хватило {n} с','{n} s short of the star'], 'res.far':['Звезда ждёт: {t}','The star is waiting: {t}'],
'res.best':['Лучшее время: {t}','Best time: {t}'], 'res.coins':['Монеты: +{n}','Coins: +{n}'], 'res.bonus':['Бонус за время: {n}','Time bonus: {n}'],
'over.title':['Время вышло','Time’s up'], 'over.1':['Ничего страшного. Диван подождёт: он привык.','Never mind. The sofa can wait: it is used to it.'], 'over.2':['Можно ещё раз или совсем без часов.','Try again, or play without the clock.'],

'shop.coins':['Монеты: {n}','Coins: {n}'], 'shop.have':['Куплено','Bought'], 'shop.few':['Не хватает {n}','{n} more needed'],
'shop.shoes':['Быстрые кеды','Quick sneakers'], 'shop.shoes.line':['Карина ходит на 20% быстрее','Karina walks 20% faster'],
'shop.mop':['Чудо-швабра','Wonder mop'], 'shop.mop.line':['Мыть и вытирать на 30% быстрее','Mopping and wiping 30% faster'],
'shop.wash':['Турбостирка','Turbo laundry'], 'shop.wash.line':['Стирка и сушка вдвое быстрее','Washing and drying twice as fast'],
'shop.coffee':['Большой кофейник','Big coffee pot'], 'shop.coffee.line':['Бодрости хватает на 20 секунд','The boost lasts 20 seconds'],

'name.dasha':['Карина','Karina'], 'name.mark':['Марк','Mark'], 'name.lina':['Лина','Lina'], 'name.theo':['Тёма','Theo'], 'name.sonya':['Соня','Sonya'], 'name.button':['Кнопка','Button'],

/* not in DESIGN 11: the first hint when the glow is set to blue */
'h1.blue':['Синий контур — значит беспорядок. Нажмите на диван!','A blue outline means a mess. Tap the sofa!'],
/* two more refusals of the rules (why = cook, warm) */
'say.cook':['Ещё готовится','It is still cooking'], 'say.warm':['Бутылочка ещё греется','The bottle is still warming'], 'say.dress':['Сначала платье с вешалки','The dress from the rail first'], 'say.iron':['Сначала погладить платье','The dress needs ironing first'],
/* on the title, for somebody who comes back */
'news.1':['Новое: {n} уровней, наряды, карта домов','New: {n} levels, outfits, a house map'], 'news.star':['Новых звёзд: {n}. Время стало добрее','New stars: {n}. The times are kinder now'], 'news.house':['Новый дом открыт: {t}','A new house is open: {t}'],
/* on the way to another house */
'way.1':['Укладываем чемодан…','Packing the suitcase…'], 'way.2':['Всё влезло! С третьего раза.','Everything fits! At the third attempt.'], 'way.back':['Карина возвращается. Её уже ждут.','Karina is coming back. They are waiting for her.'], 'way.lost':['Чемодан застрял по дороге: слабая связь. Попробуем ещё раз?','The suitcase got stuck on the way: a weak connection. Try again?'],
/* the code: a tap instead of typing, and what happens to the game that is here */
'ui.paste':['Вставить','Paste'], 'move.now':['Сейчас здесь: пройдено {n}, звёзд {m}. Эта игра уступит место, но её можно будет вернуть','Here now: {n} levels, {m} stars. This game will make room, but you can bring it back']
});

/* DESIGN 11.2: levels 4 to 10, the houses, the shop, the code */
SN.text({
'ui.map':['Карта домов','The houses'], 'ui.house':['Дом {n}','House {n}'], 'ui.soon':['скоро','coming soon'], 'ui.stars':['{n} из {m}','{n} of {m}'], 'ui.look':['Наряд','Outfit'], 'ui.wear':['Надеть','Wear'], 'ui.worn':['Надето','Wearing'],
'ui.step':['Ступень {n}','Step {n}'], 'ui.gift':['Подарок на память','A parting gift'], 'ui.pack':['Собрать чемодан','Pack the suitcase'], 'ui.go':['Едем!','Off we go!'], 'ui.goto':['Сюда','Go here'],
'ui.move':['Перенести игру','Move your game'], 'ui.move.have':['У меня есть код','I have a code'], 'ui.copy':['Скопировать','Copy'], 'ui.copied':['Скопировано','Copied'], 'ui.bring':['Перенести сюда','Bring it here'], 'ui.undo':['Вернуть прежнюю','Undo'],
'move.1':['Этот код — вся ваша игра. Отправьте его себе и вставьте на новом телефоне.','This code is your whole game. Send it to yourself and paste it on the new phone.'],
'move.2':['Есть код с другого телефона? Вставьте его сюда.','Do you have a code from another phone? Paste it here.'],
'move.there':['В этой игре: пройдено {n}, звёзд {m}','In this game: {n} levels, {m} stars'], 'move.done':['Готово! Игра переехала','Done! Your game has moved in'],
'move.bad':['Код не подошёл. Проверьте, весь ли он','That code does not work. Is all of it there?'], 'move.empty':['Сначала вставьте код','Paste the code first'], 'move.old':['Это код от прежней игры','This code belongs to the earlier game'], 'move.new':['Код новее игры. Обновите страницу','A newer code than the game. Reload the page'], 'move.same':['Эта игра уже здесь','This game is here already'],

'h2.villa':['Вилла «Мимоза»','Villa Mimosa'], 'h2.penthouse':['Пентхаус «Седьмое небо»','Cloud Nine Penthouse'], 'h2.chalet':['Шале «Снегирь»','Bullfinch Lodge'], 'h2.court':['Гранатовый двор','Pomegranate Court'], 'h2.steamer':['Пароход «Тихий ход»','The Slow Ahead'],
'place.villa':['у тёплого моря','by a warm sea'], 'place.penthouse':['сороковой этаж','fortieth floor'], 'place.chalet':['высоко в горах','high in the mountains'], 'place.court':['за высокой стеной','behind a high wall'], 'place.steamer':['на большой реке','on a wide river'],

'l4.title':['Песок повсюду','Sand everywhere'], 'l4.sub':['Пылесос Карина достанет сама','Karina will fetch the vacuum herself'],
's4':['Семья ходила на пляж. Судя по ковру, пляж пошёл их провожать.','The family went to the beach. Judging by the rug, the beach walked them home.'],
'l5.title':['Знакомьтесь: Бублик','Meet Bagel'], 'l5.sub':['Просится гулять? Откройте ему дверь','If he asks to go out, open the door'],
's5':['Тёма просил ещё одну рыбку. Марк просил тишины. В итоге у них собака.','Theo asked for one more fish. Mark asked for some quiet. So now they have a dog.'],
'l6.title':['Прятки','Hide and seek'], 'l6.sub':['Где хихикает мебель, там кто-то сидит','If the furniture giggles, someone is in it'],
's6':['Дети играют в прятки третий час. Кто ищет, договориться забыли.','The children have been playing hide and seek for three hours. They forgot to decide who seeks.'],
'l7.title':['Улыбочку!','Say cheese!'], 'l7.sub':['Фотограф у окна? Закройте жалюзи!','A photographer at the window? Blinds down!'],
's7':['Лина ведёт утреннее шоу «Всегда порядок». В кустах уже ждёт фотограф.','Lina hosts a morning show called “Always Tidy”. A photographer is waiting in the bushes.'],
'l8.title':['Тёма помогает','Theo helps out'], 'l8.sub':['Он убирает сам. Медленно, но гордо','He tidies by himself. Slowly, but proudly'],
's8':['Тёме за помощь обещали велосипед. Соня считает, что это нечестно. Громко считает.','Theo was promised a bicycle for helping. Sonya thinks this is unfair. She thinks it loudly.'],
'l9.title':['Дождливый день','A rainy day'], 'l9.sub':['Бублик погулял. Теперь гуляет по дому','Bagel has had his walk. Now he walks indoors'],
's9':['Дождь идёт второй день. Крыша решила, что ей тоже можно.','It has been raining for two days. The roof has decided to join in.'],
'l10.title':['Кнопке один год!','Button turns one!'], 'l10.sub':['Ужин, торт и звонки в дверь','Dinner, cake and a ringing doorbell'],
's10':['Кнопке сегодня год. Торт на двадцать человек, свечка одна, именинница спит.','Button is one today. A cake for twenty, a single candle, and the birthday girl is asleep.'],
'c1.1':['Дом сияет. Торта нет. Свечку задула Соня. Три раза.','The house shines. The cake is gone. Sonya blew out the candle. Three times.'],
'c1.2':['Карина собирает чемодан. В нём один зелёный носок. Второго нигде нет.','Karina packs her suitcase. There is one green sock in it. The other one is nowhere.'],
'soon.1':['Продолжение следует','To be continued'], 'soon.2':['В новом доме уже ждут Карину. И на всякий случай прячут вазы.','They are waiting for Karina at the next house. And hiding the vases, just in case.'],

'h-sand':['Песок убирают пылесосом. Несколько куч подряд — это цепочка','Sand goes into the vacuum. Several spots in a row make a chain'],
'h-dog':['Бублик ждёт у двери! Выпустите его, пока не поздно','Bagel is waiting at the door! Let him out before it is too late'],
'h-seek':['Кто-то хихикает. Нажмите и найдите!','Somebody is giggling. Tap and find them!'],
'h-photo':['Фотограф! Закройте окно, пока он не снял этот беспорядок','A photographer! Close the window before he snaps this mess'],
'h-tantrum':['Соня обиделась. Обнимите её, пока не полетели игрушки','Sonya is upset. Give her a hug before the toys start flying'],
'h-roof':['С потолка капает! Подставьте ведро','The ceiling is dripping! Put a bucket under it'],
'h-bell':['Звонят в дверь! Откройте, пока курьер не ушёл','The doorbell! Open up before the courier leaves'],
'h-cake':['После ужина торт: он ждёт в холодильнике','Cake after dinner: it is waiting in the fridge'],
'h-help':['Тёма убирает сам. Ему можно не мешать','Theo is tidying by himself. Just let him'],

'fx.photo':['Никаких фото!','No photos!'], 'fx.flash':['Щёлк!','Click!'], 'fx.found':['Вот ты где!','There you are!'], 'fx.calm':['Ну-ну, всё хорошо','There, there'], 'fx.walk':['Гулять!','Walkies!'], 'fx.bell':['Открываю!','Coming!'], 'fx.cake':['Торт!','Cake!'], 'fx.help':['Я сам!','I did it!'], 'fx.thanks':['Спасибо!','Thank you!'], 'fx.bucket':['Кап в ведро!','Got it!'],

'shop.shoes.2':['Ещё быстрее: 30%','Even faster: 30%'], 'shop.shoes.3':['Как ветер: 40%','Like the wind: 40%'], 'shop.mop.2':['Мыть и вытирать на 40% быстрее','Mopping and wiping 40% faster'], 'shop.mop.3':['Мыть и вытирать вдвое быстрее','Mopping and wiping twice as fast'],
'shop.wash.2':['Машинам хватает трёх секунд','The machines need three seconds'], 'shop.coffee.2':['Бодрости хватает на 30 секунд','The boost lasts 30 seconds'],
'shop.vac':['Тихий пылесос','Quiet vacuum'], 'shop.vac.line':['Пылесосить на 30% быстрее','Vacuuming 30% faster'], 'shop.vac.2':['Пылесосить на 45% быстрее','Vacuuming 45% faster'],
'shop.hands':['Ловкие перчатки','Nimble gloves'], 'shop.hands.line':['Кровати, пыль, цветы: на 20% быстрее','Beds, dust and plants 20% faster'], 'shop.hands.2':['Кровати, пыль, цветы: на 30% быстрее','Beds, dust and plants 30% faster'], 'shop.hands.3':['Кровати, пыль, цветы: на 40% быстрее','Beds, dust and plants 40% faster'],
'shop.cook':['Волшебная плита','Magic stove'], 'shop.cook.line':['Ужин готов за 6 секунд','Dinner is ready in 6 seconds'], 'shop.warm':['Быстрый чайник','Quick kettle'], 'shop.warm.line':['Бутылочки и чай греются мигом','Bottles and tea warm up at once'], 'shop.bag':['Мешок побольше','Bigger bag'], 'shop.bag.line':['Входит 16 вещей, а не 8','Holds 16 things, not 8'],

'shop.cart':['Тележка','Trolley'], 'shop.cart.line':['Карина несёт пять посылок, а не три','She carries five parcels, not three'],
'shop.lamp':['Яркий фонарь','Bright lantern'], 'shop.lamp.line':['В тумане видно дальше','See further in the fog'],
'wear.white':['Белый фартук','White apron'], 'wear.mimosa':['Фартук с мимозами','Mimosa apron'], 'wear.stars':['Звёздный фартук','Starry apron'], 'wear.knit':['Вязаный фартук','Knitted apron'], 'wear.garnet':['Гранатовый фартук','Pomegranate apron'], 'wear.sailor':['Морской фартук','Sailor apron'],
'band.yellow':['Жёлтый ободок','Yellow band'], 'band.sky':['Небесный ободок','Sky band'], 'band.dots':['Ободок в горошек','Polka-dot band'], 'band.leaf':['Изумрудный ободок','Emerald band'], 'band.pearl':['Жемчужный ободок','Pearl band'], 'band.gold':['Золотой ободок','Golden band'], 'band.anchor':['Ободок с якорем','Anchor band'],
'wear.need':['Подарок за дом {n}','A gift from house {n}'], 'band.need':['Нужно звёзд: {n}','Stars needed: {n}'], 'wear.new':['Новый ободок!','A new hairband!'],

'name.bagel':['Бублик','Bagel'], 'name.photo':['Фотограф','The photographer'], 'name.courier':['Курьер','The courier']
});
})(globalThis.SN=globalThis.SN||{});
