/* Names, chapters, days, scenes, memories, credits. Russian is the original.

   Shapes (see SN.lines in core.js):
     day.<id>.title | new | heart     [ru,en]
     day.<id>.open                    [[who,ru,en,face],...]   the fourth item is the speaker's face on the day card
     scene.<id>.<panel>               [[who,ru,en],...]        a wordless panel has NO key; it is listed in SN.words.silent
     mem.<id>.<panel>                 the same, three panels each
   Besides people, 'who' may be: letter (Dasha writes to Granny), telegram, note, tv, moustache, tree. */
(function(SN){'use strict';
const W=SN.words=SN.words||{};

/* ---------- who is who ---------- */
SN.text({
'name.dasha':['Даша','Dasha'],
'name.gloria':['Глория','Gloria'],
'name.rex':['Рекс','Rex'],
'name.max':['Макс','Max'],
'name.ruby':['Руби','Ruby'],
'name.coco':['Коко','Coco'],
'name.tim':['Тимофей','Tim'],
'name.violetta':['Виолетта','Violetta'],
'name.zoya':['Бабушка Зоя','Granny Zoya'],
'name.captain':['Капитан Капитонов','Captain Kapitonov'],
'name.raisa':['Раиса Львовна','Raisa Lvovna'],
'name.cameraman':['Оператор','Cameraman'],
'name.editor':['Редактор журнала','Magazine editor'],
'name.guest1':['Почтальон Гена','Gena the postman'],
'name.guest2':['Тётя Валя','Aunt Valya'],
'name.guest3':['Дед Матвей','Old Matvey'],
'name.guest4':['Учительница пения','The singing teacher'],
'name.guest5':['Баянист Лёша','Lyosha the accordionist'],
'name.guest6':['Шахматист','The chess player'],
'name.guest7':['Дама с кактусом','The lady with the cactus'],
'name.biscuit':['Бисквит','Biscuit'],
'name.baron':['Барон','The Baron'],
'name.baroness':['Баронесса','The Baroness'],
'name.oscar':['Оскар','Oscar'],
'name.bosun':['Боцман','Bosun'],
'name.hen1':['Клеопатра','Cleopatra'],
'name.hen2':['Мадам','Madame'],
'name.hen3':['Тётя Люся','Aunt Lucy'],
'name.hen4':['Снегурочка','Snow Maiden'],
'name.hen5':['Просто Курица','Just a Hen'],
'name.robot':['Гладь','Quiet'],
'name.arkasha':['Аркаша','Arkasha'],
'name.peace':['Тишь','Peace'],
'name.letter':['Письмо бабушке','Letter to Granny'],
'name.telegram':['Телеграмма','Telegram'],
'name.note':['Записка','Note'],
'name.tv':['Телевизор','Television'],
'name.paper':['Вечерняя вспышка','The Daily Flashbulb'],
'name.moustache':['Усы','The moustaches'],
'name.tree':['Дерево','The tree']
});

/* ---------- chapters: title, season, the line on the back of the postcard ---------- */
SN.text({
'chapter.1.title':['Особняк','The Mansion'],
'chapter.1.when':['Весна','Spring'],
'chapter.1.card':['Мальчик развит не по годам. Уже знает, где я прячу печенье.','The boy is very advanced for his age. He already knows where I hide the biscuits.'],
'chapter.2.title':['Яхта «Глория III»','The Yacht ‘Gloria III’'],
'chapter.2.when':['Лето','Summer'],
'chapter.2.card':['Стирки было немного. Гора, но невысокая.','There wasn’t much washing. A mountain, but a low one.'],
'chapter.3.title':['Вилла Вуаль','Villa Veil'],
'chapter.3.when':['Сентябрь','September'],
'chapter.3.card':['Живу хорошо. Пол такой чистый, что по утрам здороваюсь с собой.','I’m living very well. The floor is so clean that I say good morning to myself in it.'],
'chapter.4.title':['Ночной поезд','The Night Train'],
'chapter.4.when':['Октябрь','October'],
'chapter.4.card':['Еду. Со мной несколько человек с усами. Объясню на месте.','I’m on my way. There are some people with moustaches. I’ll explain when I get there.'],
'chapter.5.title':['Бабушкин дом','Granny’s House'],
'chapter.5.when':['Ноябрь','November'],
'chapter.5.card':['Из окна видно гору с двумя вершинами. Бабушка говорит, одной было бы скучно.','You can see a mountain with two peaks from the window. Granny says one would have been lonely.'],
'chapter.6.title':['Новый год','New Year'],
'chapter.6.when':['Декабрь','December'],
'chapter.6.card':['Ёлка стоит. Пока.','The tree is up. For now.']
});

/* ---------- days ---------- */
SN.text({
/* chapter 1 */
'day.d1.title':['Новенькая','The New One'],
'day.d1.open':[
  ['gloria','Проходите, Глаша! Прошлая няня ушла через окно. А у нас такая хорошая дверь.','Come in, Glasha! The last nanny left by the window. And we have such a nice door.','joy'],
  ['dasha','Даша.','Dasha.','flat'],
  ['max','Окно — это не я.','The window wasn’t me.','sly']],
'day.d1.new':['Первые дела','First jobs'],
'day.d1.heart':['Четыре дела подряд','Four jobs in a row'],

'day.d2.title':['Сорок платьев','Forty Dresses'],
'day.d2.open':[['gloria','Вчера мерила платья. Сорок штук, и всё не то. Пойду в первом.','I tried on dresses yesterday. Forty of them, all wrong. I’m wearing the first one.','smile']],
'day.d2.new':['Стирка','Laundry'],
'day.d2.heart':['Унести четыре вещи за раз','Carry four things at once'],

'day.d3.title':['Громкость папина','Her Father’s Volume'],
'day.d3.open':[
  ['gloria','Это Коко. Глаза мои, громкость папина.','This is Coco. My eyes, her father’s volume.','love'],
  ['max','Её слышно в космосе. Я проверял.','You can hear her in space. I’ve checked.','smile']],
'day.d3.new':['Коко','Coco'],
'day.d3.heart':['Коко не плачет дольше 20 секунд','No crying over 20 seconds'],

'day.d4.title':['Снято!','Cut!'],
'day.d4.open':[
  ['gloria','Мой муж режиссёр. Он даже тостеру кричит «Снято!».','My husband is a director. He shouts ‘Cut!’ at the toaster.','flat'],
  ['rex','Тостер переигрывал.','The toaster was overacting.','angry']],
'day.d4.new':['Рекс, кофе и мусор','Rex, coffee and rubbish'],
'day.d4.heart':['Рекс дважды вытер ноги','Rex wipes his feet twice'],

'day.d5.title':['Творческие разногласия','Creative Differences'],
'day.d5.open':[
  ['gloria','Повар уволился. Пишет, что у них с Максом творческие разногласия.','The cook has resigned. He cites creative differences with Max.','o'],
  ['max','Суп должен был взлететь.','The soup was meant to take off.','flat']],
'day.d5.new':['Обед и ужин','Lunch and dinner'],
'day.d5.heart':['Ничего не сгорело','Nothing burns'],

'day.d6.title':['Мужчина в кустах','The Man in the Hedge'],
'day.d6.open':[['gloria','В кустах мужчина. Не пугайтесь, Наташа, это сезонное.','There’s a man in the hedge. Don’t be alarmed, Natasha. It’s seasonal.','smile']],
'day.d6.new':['Фотографы и шланг','Photographers and a hose'],
'day.d6.heart':['Ни одного снимка','Not a single photograph'],

'day.d7.title':['Жалоба №1','Complaint No. 1'],
'day.d7.open':[
  ['gloria','Руби вернулась из балетного лагеря. Нам доплатили, чтобы мы забрали её пораньше.','Ruby is back from ballet camp. They paid us to collect her early.','smile'],
  ['ruby','Я не обиделась. Я всё записала.','I’m not angry with them. I’m in correspondence with them.','sly']],
'day.d7.new':['Скука и истерики','Boredom and tantrums'],
'day.d7.heart':['Ни одной истерики','No tantrums'],

'day.d8.title':['Пёс остался, кот пришёл','The Dog Stayed, the Cat Came'],
'day.d8.open':[
  ['gloria','Собаку мы взяли для обложки. Журнал уехал, собака осталась.','We got the dog for a magazine cover. The magazine left. The dog didn’t.','flat'],
  ['baron','Меня здесь не ценят. Остаюсь.','I am not appreciated here. I shall stay.','flat']],
'day.d8.new':['Пёс, кот и ваза','A dog, a cat and a vase'],
'day.d8.heart':['Ваза цела','The vase survives'],

'day.d8h.title':['Ночь Барона','The Baron’s Night'],
'day.d8h.open':[['baron','Все спят. Всё стоит не там.','Everyone is asleep. Everything is in the wrong place.','sly']],
'day.d8h.new':['Вы кот','You are the cat'],
'day.d8h.heart':['Сбросить все десять','Push off all ten'],

'day.d9.title':['Подозрительная пальма','A Suspicious Palm'],
'day.d9.open':[
  ['gloria','К нам едет журнал. Пыль с моих наград убрать. Награды оставить.','A magazine is coming. The dust on my awards must go. Not the awards.','smile'],
  ['gloria','А это Оскар. Единственный Оскар в доме. Мы это не обсуждаем.','And this is Oscar. The only Oscar in this house. We don’t discuss it.','flat'],
  ['oscar','Не обсуждаем! Не обсуждаем!','Don’t discuss it! Don’t discuss it!','joy']],
'day.d9.new':['Пыль, попугай и журнал','Dust, a parrot, a magazine'],
'day.d9.heart':['Разоблачить пальму','Unmask the palm'],

'day.d10.title':['Золотая комета','The Golden Comet'],
'day.d10.open':[
  ['gloria','Сегодня «Золотая комета». Я совершенно спокойна. С утра репетирую.','The Golden Comet is tonight. I’m perfectly calm. I’ve been rehearsing it all day.','smile'],
  ['rex','Все ведут себя естественно! Няня ведёт себя незаметно!','Everybody act natural! Nanny, act invisible!','joy']],
'day.d10.new':['Прямой эфир','Live on air'],
'day.d10.heart':['Пять дел в прямом эфире','Five jobs on air'],

/* chapter 2 */
'day.d11.title':['Порт приписки: порт','Home Port: the Port'],
'day.d11.open':[['captain','Кто сказал «стоим»? Мы готовимся к отплытию. Тридцатый год.','Who said ‘moored’? We are preparing to sail. This is our thirtieth year.','smile']],
'day.d11.new':['Качка','The swell'],
'day.d11.heart':['Три сияющие комнаты','Three shining rooms'],

'day.d12.title':['Макароны по-капитански','Macaroni à la Captain'],
'day.d12.open':[['captain','Это Боцман. Глаз у него один, зато всегда на вашей тарелке.','That’s Bosun. He only has the one eye, but it’s on your lunch.','flat']],
'day.d12.new':['Обед на палубе','Lunch on deck'],
'day.d12.heart':['Боцман остался голодным','Bosun goes hungry'],

'day.d13.title':['Сушим вёсла','Hanging Out to Dry'],
'day.d13.open':[
  ['captain','Дождя сегодня не обещаю.','I’m not promising any rain today.','smile'],
  ['gloria','Вчера вы тоже не обещали. Я вымокла до нитки.','You didn’t promise any yesterday. I was soaked.','angry']],
'day.d13.new':['Верёвка и погода','A line and the weather'],
'day.d13.heart':['Ничего не намокло дважды','Nothing gets wet twice'],

'day.d14.title':['Лишние руки','Spare Hands'],
'day.d14.open':[['letter','Яхта большая, рук на ней много. Почти все держат лимонад.','It’s a big yacht with plenty of hands. Most of them are holding lemonade.','flat']],
'day.d14.new':['Помощники','Helpers'],
'day.d14.heart':['Четыре раза попросить помощи','Ask for help four times'],

'day.d15.title':['Бунт на корабле','Mutiny'],
'day.d15.open':[
  ['max','Это захват корабля. Капитан не против.','This is a mutiny. The Captain doesn’t mind.','joy'],
  ['captain','Мне дали бутерброд.','I was given a sandwich.','chew']],
'day.d15.new':['Прятки','Hide and seek'],
'day.d15.heart':['Найти всех с первого раза','Find everyone first time'],

'day.d16.title':['Никто не забыл','Nobody Forgot'],
'day.d16.open':[['max','Сегодня самый обычный день. Никто ничего не сказал. Я просто сообщаю.','It’s a perfectly ordinary day. Nobody has said anything. I just thought I’d mention it.','sad']],
'day.d16.new':['Торт и гирлянды','A cake and garlands'],
'day.d16.heart':['Макс подсмотрел не больше раза','Max peeks once at most'],

'day.d17.title':['Полный вперёд','Full Ahead'],
'day.d17.open':[['captain','Шторм — это когда море против. Я стараюсь не спорить.','A storm is the sea disagreeing. I try not to argue.','o']],
'day.d17.new':['Шторм и фонари','A storm and lanterns'],
'day.d17.heart':['Четыре фонаря за 30 секунд','Four lanterns in 30 seconds'],

'day.d18.title':['Первое слово','The First Word'],
'day.d18.open':[
  ['gloria','Коко вот-вот заговорит. Я уже всем рассказала, что она скажет «мама».','Coco is about to talk. I’ve already told everyone her first word was ‘Mama’.','love'],
  ['rex','А я поставил на «мотор».','I’ve got money on ‘action’.','sly']],
'day.d18.new':['Общий снимок','A group photograph'],
'day.d18.heart':['Двенадцать дел подряд','Twelve jobs in a row'],

/* chapter 3 */
'day.d19.title':['Тишь да Гладь','Peace and Quiet'],
'day.d19.open':[
  ['violetta','Правил у меня три: тихо, чисто и тихо.','I have three rules. Quiet, clean, and quiet.','flat'],
  ['violetta','Чувствуйте себя как дома. Но не слишком.','Make yourself at home. Within reason.','smile']],
'day.d19.new':['Уют','Cosiness'],
'day.d19.heart':['Гладь съела не больше одной вещи','Quiet eats one thing at most'],

'day.d20.title':['Обнаружен уют','Cosiness Detected'],
'day.d20.open':[
  ['peace','Обнаружен уют. Устранить?','Cosiness detected. Remove?','flat'],
  ['violetta','Не обращайте внимания. Мне она велит не шуршать.','Take no notice. It’s always asking me not to rustle.','flat']],
'day.d20.new':['Дом с характером','A house with opinions'],
'day.d20.heart':['Тишь ничего не поправила','Peace corrects nothing'],

'day.d20h.title':['Глория справится','Gloria Can Manage'],
'day.d20h.open':[
  ['gloria','Зачем нам няня? Я играла мать в шести фильмах.','Why would we need a nanny? I’ve played a mother in six films.','joy'],
  ['rex','В четырёх тебя похитили ещё до титров.','In four of them you were kidnapped before the titles.','flat']],
'day.d20h.new':['Вы Глория','You are Gloria'],

'day.d21.title':['Случайно мимо','Just Passing'],
'day.d21.open':[
  ['ruby','Мы случайно шли мимо. Через забор.','We just happened to be passing. Over the fence.','sly'],
  ['max','Забор уже был такой.','The fence was like that already.','smile']],
'day.d21.new':['Тайные гости','Secret visitors'],
'day.d21.heart':['Детей никто не заметил','Nobody sees the children'],

'day.d22.title':['Первый блин','The First Pancake'],
'day.d22.open':[['violetta','Я всё прочла о блинах. Они круглые. Дальше источники расходятся.','I’ve read up on pancakes. They are round. After that the sources disagree.','sly']],
'day.d22.new':['Блины','Pancakes'],
'day.d22.heart':['Три золотых блина','Three golden pancakes'],

'day.d23.title':['Короткое замыкание','Short Circuit'],
'day.d23.open':[['peace','Обнаружен смех. Источник не найден. Гашу свет.','Laughter detected. Source unknown. Turning off the lights.','flat']],
'day.d23.new':['Дом бунтует','The house rebels'],
'day.d23.heart':['Все пробки с первой попытки','Every fuse first try'],

'day.d24.title':['Дерево номер два','Tree Number Two'],
'day.d24.open':[
  ['violetta','Я позвала гостей. Это те, кто приходит и трогает вещи?','I’ve invited guests. Those are the people who come in and touch things?','o'],
  ['dasha','Они самые.','That’s them.','smile'],
  ['violetta','Пусть трогают.','Let them.','smile']],
'day.d24.new':['Новоселье','Housewarming'],
'day.d24.heart':['Сияет каждая комната','Every room shines'],

/* chapter 4 */
'day.d25.title':['Место у окна','A Window Seat'],
'day.d25.open':[
  ['raisa','Чай после отправления. Сахар после чая. Вопросы после прибытия.','Tea after departure. Sugar after tea. Questions after arrival.','flat'],
  ['letter','Взяла место у окна. Посидела минуту, смотрю: люди едут без чая.','I got a window seat. I’d been in it a minute when I noticed people travelling without tea.','smile']],
'day.d25.new':['Чай и станции','Tea and stations'],
'day.d25.heart':['Шесть стаканов вовремя','Six glasses on time'],

'day.d26.title':['Инкогнито','Incognito'],
'day.d26.open':[['raisa','Полвагона в усах. По документам усы одни, и те у кота.','Half the carriage has a moustache. On paper there is one, and it’s the cat’s.','flat']],
'day.d26.new':['Пропавшие усы','Lost moustaches'],
'day.d26.heart':['Все усы на месте','Every moustache back in place'],

'day.d27.title':['Тихий вагон','The Quiet Carriage'],
'day.d27.open':[['raisa','После десяти в вагоне тишина. Храпеть можно, но без выражения.','After ten there is silence. You may snore, but without expression.','flat']],
'day.d27.new':['Тишина','Silence'],
'day.d27.heart':['Никто не проснулся','Nobody wakes'],

'day.d28.title':['Стоянка две минуты','A Two-Minute Stop'],
'day.d28.open':[['raisa','В прошлом году один вышел тут за пирожком. Теперь он тут мэр.','Last year a man got off here for a pie. He’s the mayor now.','flat']],
'day.d28.new':['Дела на станции','Errands at the station'],
'day.d28.heart':['Все дела за две стоянки','Every errand in two stops'],

'day.d29.title':['Чайник тоже мама','The Kettle Is Mama Too'],
'day.d29.open':[
  ['raisa','Следующая станция утром. Кому не спится, кипяток в конце вагона.','Next station in the morning. If you can’t sleep, hot water’s at the end of the carriage.','flat'],
  ['raisa','Спрашивать, почему не спится, не положено.','Asking why you can’t is not permitted.','sly']],
'day.d29.new':['Ночной разговор','A talk at night'],
'day.d29.heart':['Доиграть колыбельную','Finish the lullaby'],

/* chapter 5 */
'day.d30.title':['Яблок много','Too Many Apples'],
'day.d30.open':[
  ['zoya','Сорок вёдер. Кислые я не считала.','Forty buckets. I haven’t counted the sour ones.','flat'],
  ['rex','Какая натура! Какая фактура!','What a location! What character!','joy'],
  ['zoya','Это сарай.','That’s the shed.','flat']],
'day.d30.new':['Яблоки и варенье','Apples and jam'],
'day.d30.heart':['Пенка не убежала','No jam boils over'],

'day.d31.title':['Куры тоже люди','Hens Are People Too'],
'day.d31.open':[
  ['zoya','Клеопатра, Мадам, Тётя Люся, Снегурочка и Просто Курица.','Cleopatra, Madame, Aunt Lucy, Snow Maiden and Just a Hen.','smile'],
  ['max','А почему Просто Курица?','Why ‘Just a Hen’?','o'],
  ['zoya','А ты на неё посмотри.','Well, look at her.','flat']],
'day.d31.new':['Куры и яйца','Hens and eggs'],
'day.d31.heart':['Все куры дома за минуту','All the hens home in a minute'],

'day.d32.title':['Бабушкина стирка','Wash Day the Old Way'],
'day.d32.open':[['gloria','Я сыграла прачку в трёх фильмах. Оказывается, неправильно.','I’ve played a washerwoman in three films. It turns out I did it wrong.','o']],
'day.d32.new':['Колодец и корыто','The well and the washtub'],
'day.d32.heart':['Унести шесть вещей за раз','Carry six things at once'],

'day.d33.title':['Соседи просто так','Neighbours, Just Because'],
'day.d33.open':[
  ['zoya','Пять соседей, и всем вдруг нужна соль. А соль у всех есть.','Five neighbours, all suddenly out of salt. They’ve all got salt.','sly'],
  ['gloria','Это из-за меня?','Is it because of me?','love'],
  ['zoya','Из-за варенья.','It’s because of the jam.','flat']],
'day.d33.new':['Гости и парадные чашки','Guests and the good cups'],
'day.d33.heart':['Каждый гость посплетничал','Every guest leaves some gossip'],

'day.d34.title':['Пельмени, полный состав','Dumplings, Full Cast'],
'day.d34.open':[['zoya','За этим столом все равны. Кроме тех, у кого дырявые.','Everyone is equal at this table. Except the ones whose dumplings leak.','smile']],
'day.d34.new':['Большой стол','The big table'],
'day.d34.heart':['Шестьдесят пельменей','Sixty dumplings'],

'day.d35.title':['Сельский клуб','The Village Hall'],
'day.d35.open':[
  ['ruby','Я сегодня танцую снег. Я не волнуюсь. Снег не волнуется.','I’m dancing the snow tonight. I’m not nervous. Snow doesn’t get nervous.','flat'],
  ['violetta','А я играю дерево. Роль мне знакома.','And I’m playing a tree. I know the part.','sly']],
'day.d35.new':['Пропавшие костюмы','Missing costumes'],
'day.d35.heart':['Найти всё без подсказки','Find it all without a hint'],

'day.d36.title':['Первый снег','First Snow'],
'day.d36.open':[['zoya','У вас в сумках ещё есть место. Непорядок.','There’s still room in those bags. That won’t do.','flat']],
'day.d36.new':['Печка и сборы','The stove and the packing'],
'day.d36.heart':['Печка не погасла','The fire never goes out'],

/* chapter 6 */
'day.d37.title':['Ёлка падает дважды','The Tree Falls Twice'],
'day.d37.open':[
  ['gloria','Аркаша!','Arkasha!','smile'],
  ['dasha','Вы меня или пылесос?','Me or the vacuum cleaner?','flat'],
  ['gloria','Кто свободен.','Whoever’s free.','joy']],
'day.d37.new':['Ёлка','The tree'],
'day.d37.heart':['Ёлка упала не больше раза','The tree falls once at most'],

'day.d38.title':['Тринадцать банок','Thirteen Jars'],
'day.d38.open':[['zoya','Дом хороший. Только сесть негде: одни диваны.','Nice house. Nowhere to sit, though. Nothing but sofas.','flat']],
'day.d38.new':['Бабушкина проверка','Granny’s inspection'],
'day.d38.heart':['Четыре сияющие комнаты','Four shining rooms'],

'day.d39.title':['Без пяти двенадцать','Five to Midnight'],
'day.d39.open':[
  ['rex','У нас всё готово! Осталось приготовить.','Everything’s ready! We only have to cook it.','joy'],
  ['zoya','Звали двенадцать человек. Готовим на тридцать.','We’ve invited twelve. We’re cooking for thirty.','smile']],
'day.d39.new':['Новогодняя ночь','New Year’s Eve'],
'day.d39.heart':['Успеть до полуночи','Ready before midnight'],

'day.d40.title':['Тихий час','Quiet Hour'],
'day.d40.open':[
  ['max','Она села на минутку.','She only sat down for a minute.','o'],
  ['ruby','Девять часов назад. Не будить, я собрала подписи.','Nine hours ago. Nobody wakes her. I’ve collected signatures.','flat']],
'day.d40.new':['Вы все остальные','You are everybody else'],
'day.d40.heart':['Сегодня в подарок','This one’s on the house'],

/* after the end */
'day.endless.title':['Обычный вторник','An Ordinary Tuesday'],
'day.endless.open':[
  ['dasha','А что теперь?','So what now?','smile'],
  ['ruby','Вторник.','Tuesday.','flat']]
});

/* ---------- scenes ---------- */
SN.text({
/* 1. the mansion */
'scene.s01.1':[['letter','Дорогая бабушка! Я устроилась няней к кинозвезде.','Dear Granny, I’ve found a post as nanny to a film star.']],
'scene.s01.2':[['letter','Дом приличный, люди спокойные.','A respectable house. Very calm people.']],
'scene.s01.3':[['letter','Взяли сразу. Фамилию не спросили. Дверь за мной заперли на два оборота.','They took me at once. Didn’t ask my surname. Locked the door behind me. Twice.']],
'scene.s01.4':[['letter','Я ненадолго, до лета. Чемодан разбирать не стала.','It’s not for long, only until summer. I haven’t unpacked.']],
'scene.s01.5':[['telegram','ЧЕМОДАН РАЗБЕРИ ТЧК ПОМНЁТСЯ ТЧК ЗОЯ','UNPACK STOP THINGS CREASE STOP ZOYA']],

'scene.s02.1':[['gloria','Спи, моя радость! Мама на пять минут!','Night-night, my treasure! Mummy’s only got five minutes!']],
'scene.s02.2':[['letter','Малышка засыпает сразу. Есть один секрет, но он не мой.','The baby goes straight to sleep. There’s a trick to it, but it isn’t mine to tell.']],

'scene.s03.1':[['letter','У нас в кустах фотограф. Весь день поливала его из шланга. Вечером вынесла полотенце.','We have a photographer in the hedge. I hosed him down all day. In the evening I took him a towel.']],
'scene.s03.2':[['note','Спасибо. Вода сегодня была мягче. Т. Кустов','Thank you. The water was softer today. T. Hedgerow']],
'scene.s03.3':[['letter','Его фамилия Кустов. Человек нашёл своё место.','His name is Hedgerow. Some people do find their place.']],

'scene.s04.1':[['tv','«Золотую комету» получает… Виолетта Вуаль!','And the Golden Comet goes to… Violetta Veil!']],
'scene.s04.2':[['violetta','Хочу поблагодарить себя. Без меня меня бы здесь не было.','I’d like to thank myself. Without me I wouldn’t be here.']],
'scene.s04.3':[['gloria','Я месяц репетировала, как красиво проиграю. Вышло очень искренне.','I’d been rehearsing my gracious loser for a month. She came out very sincere.']],
'scene.s04.4':[
  ['gloria','Спасибо, Глаша.','Thank you, Glasha.'],
  ['dasha','Даша.','Dasha.'],
  ['gloria','Да-да.','Yes, yes.']],

/* 2. the yacht */
'scene.s05.1':[['letter','Бабушка, мы в кругосветном плавании. Пока обогнули причал.','Granny, we’re sailing round the world. So far we’ve been round the pier.']],
'scene.s05.2':[['captain','Глубины я не боюсь, я её уважаю. Издалека.','I’m not afraid of deep water, I respect it. From a distance.']],
'scene.s05.3':[['rex','«Глория Первая» утонула. «Глория Вторая» утонула красиво!','Gloria the First sank. Gloria the Second sank beautifully!']],

'scene.s06.1':[
  ['ruby','Почему она не попросит помочь?','Why doesn’t she ask for help?'],
  ['max','Взрослые не умеют.','Grown-ups don’t know how.']],
'scene.s06.2':[['dasha','Поможете?','Would you help me?']],
'scene.s06.3':[['ruby','Где расписаться?!','Where do I sign?!']],

'scene.s07.1':[
  ['gloria','Я думала, ты помнишь.','I thought you’d remembered.'],
  ['rex','А я думал, ты.','I thought you had.']],
'scene.s07.3':[
  ['max','Я загадал, чтобы завтра было как сегодня.','I wished for tomorrow to be the same as today.'],
  ['ruby','Вслух нельзя. Теперь не считается.','You can’t say it out loud. Now it doesn’t count.']],

'scene.s08.1':[['baron','Канат был невкусный. Пришлось доесть.','The rope was inedible. It had to be finished.']],
'scene.s08.2':[['captain','Капитонов. Капитан. Тридцать лет ждал, пока меня кто-нибудь отвяжет.','Kapitonov. Captain. Thirty years I’ve waited for somebody to untie me.']],
'scene.s08.3':[['tim','Я не мокну. Я привык.','I don’t get wet. I’m used to it.']],
'scene.s08.4':[
  ['dasha','А вы вообще кого снимаете?','What do you actually photograph?'],
  ['tim','Вообще птиц. За птиц не платят.','Birds, actually. Nobody pays for birds.']],

'scene.s09.1':[
  ['gloria','Скажи: ма-ма!','Say: ma-ma!'],
  ['rex','Скажи: мо-тор!','Say: ac-tion!']],
'scene.s09.2':[['coco','Мама.','Mama.']],
'scene.s09.3':[['oscar','Снято!','Cut!']],
'scene.s09.4':[
  ['gloria','Вы, наверное, устали. Мы справимся. Мы же семья.','You must be tired. We’ll manage. We’re a family, after all.'],
  ['dasha','Конечно, справитесь.','Of course you’ll manage.']],
'scene.s09.6':[['letter','Собралась быстро. Чемодан я так и не разобрала.','Packing took no time. I never did unpack.']],

/* 3. the villa */
'scene.s10.1':[['violetta','Едемте ко мне. У меня тихо.','Come and work for me. It’s quiet at mine.']],
'scene.s10.2':[
  ['dasha','А кого нянчить?','And who do I look after?'],
  ['violetta','Меня. Начинайте.','Me. You may begin.']],
'scene.s10.3':[
  ['violetta','Тут никто не кричит, не бегает и не проливает.','Nobody here shouts, or runs, or spills.'],
  ['dasha','А что они делают?','What do they do?'],
  ['violetta','Сочетаются.','They match.']],
'scene.s10.4':[['letter','Комната белая, кровать белая. Чемодан не разбираю: он тут один цветной.','A white room with a white bed. I haven’t unpacked. The suitcase is the only thing in colour.']],

'scene.s11.1':[['dasha','Спокойной ночи.','Good night.']],
'scene.s11.2':[['robot','Принято.','Acknowledged.']],

'scene.s12.1':[['rex','Почитай ей сценарий. Я под него всегда засыпаю.','Read her the script. It always works on me.']],
'scene.s12.2':[['gloria','Она что-то ищет. Я не знаю что.','She’s looking for something. I don’t know what.']],

'scene.s13.1':[
  ['violetta','Я сижу на полу.','I am sitting on the floor.'],
  ['dasha','И как?','And how is it?'],
  ['violetta','Ниже, чем я думала.','Lower than I expected.']],
'scene.s13.2':[['violetta','У меня четырнадцать комнат и ни одной крошки. Вы понимаете, как это одиноко?','Fourteen rooms and not one crumb. Do you understand how lonely that is?']],
'scene.s13.3':[['violetta','Оставьте.','Leave it.']],

'scene.s14.1':[
  ['dasha','Принцесса — это вы?','Is that you, the princess?'],
  ['violetta','Принцесса — это Глория. Я сзади. Дерево номер два.','The princess is Gloria. I’m behind her. Tree Number Two.']],
'scene.s14.2':[['violetta','Нас спросили, кто кем хочет быть. Я сказала: кем угодно, лишь бы рядом.','They asked what we wanted to be. I said: anything, so long as I’m next to her.']],
'scene.s14.3':[['violetta','Потом она стала звездой. А я так и осталась где-то рядом.','Then she became a star. And I’ve stayed somewhere nearby ever since.']],
'scene.s14.4':[['telegram','ПРИЕЗЖАЙ ТЧК ЯБЛОК МНОГО ТЧК ЗОЯ','COME STOP TOO MANY APPLES STOP ZOYA']],
'scene.s14.5':[['dasha','Бабушка никогда не просит. Значит, всё серьёзно.','Granny never asks. So it’s serious.']],

/* 4. the train */
'scene.s15.1':[['raisa','Билет. Паспорт. Улыбку уберите, в документе её нет.','Ticket. Passport. Put the smile away, it isn’t in the document.']],
'scene.s15.2':[['letter','В купе я одна. Еду в полной тишине.','I have the compartment to myself. Not a sound.']],

'scene.s16.1':[['moustache','Мы вас не знаем.','We have never met you.']],
'scene.s16.2':[['rex','Мы едем… изучать яблоки.','We are travelling to… study apples.']],
'scene.s16.3':[
  ['dasha','А это кто?','And who’s this?'],
  ['max','Это наш дедушка.','That’s our grandfather.']],

'scene.s17.1':[['rex','Снято!','Cut!']],
'scene.s17.2':[
  ['rex','Я крикнул «Снято!», а поезд поехал.','I shouted ‘Cut!’ and the train just left.'],
  ['raisa','У вас кино. А у меня расписание.','You have your pictures. I have a timetable.']],

'scene.s18.1':[['gloria','Она назвала вас мамой.','She called you Mama.']],
'scene.s18.2':[['dasha','Она всех так зовёт. Вчера назвала мамой чайник.','She calls everyone that. Yesterday she called the kettle Mama.']],
'scene.s18.3':[
  ['gloria','И что чайник?','What did the kettle do?'],
  ['dasha','Закипел.','Boiled over.']],
'scene.s18.4':[['gloria','Я тоже.','So did I.']],
'scene.s18.5':[['gloria','Я прихожу на пять минут, целую и пахну духами. Вот и вся мама.','I come in for five minutes, I kiss her and I smell of perfume. That’s all the mother there is.']],
'scene.s18.6':[['dasha','Она без вашего шарфа не засыпает. Я каждый вечер кладу его ей под щёку. С марта.','She won’t sleep without your scarf. I put it under her cheek every night. Since March.']],
'scene.s18.7':[['gloria','…Так вот где мой шарф.','…So that’s where it went.']],

/* 5. Granny */
'scene.s19.1':[['zoya','Я же написала: яблок много. Что непонятного?','I wrote: too many apples. Which part was unclear?']],
'scene.s19.2':[
  ['zoya','Эти с тобой?','Are these with you?'],
  ['dasha','Первый раз вижу.','Never seen them before.']],
'scene.s19.3':[['zoya','Разувайтесь.','Shoes off.']],
'scene.s19.4':[['letter','Сорок лет зубной врач. В селе с ней до сих пор здороваются, не разжимая губ.','Forty years the village dentist. People still greet her without opening their mouths.']],

'scene.s20.1':[
  ['zoya','Откройте рот.','Open wide.'],
  ['tim','А-а-а.','Aaah.']],
'scene.s20.2':[['zoya','Кустов? Фамилия хозяйственная. Оставайся.','Hedgerow, is it? Sensible name. You can stay.']],
'scene.s20.3':[
  ['tim','У вас солома в волосах. Не убирайте.','There’s straw in your hair. Please leave it.'],
  ['hen5','Ко.','Cluck.']],

'scene.s21.1':[
  ['zoya','Парадные чашки для гостей.','The good cups are for guests.'],
  ['gloria','А мы кто?','And what are we?']],
'scene.s21.2':[['zoya','А вы свои. Вам в кружках.','You’re family. You get mugs.']],

'scene.s22.1':[
  ['violetta','Ты тогда забыла слова.','You forgot your lines that day.'],
  ['gloria','А ты подсказала.','And you whispered them.']],
'scene.s22.2':[
  ['violetta','Дереву не положено говорить.','Trees aren’t supposed to talk.'],
  ['gloria','Я никому не сказала, что это была ты.','I never told anyone it was you.']],
'scene.s22.3':[
  ['violetta','Я знаю. Я ждала.','I know. I waited.'],
  ['gloria','Двадцать лет?','Twenty years?']],
'scene.s22.4':[['violetta','Я дерево. Мы терпеливые.','I’m a tree. We’re patient.']],

'scene.s23.1':[['ruby','И тогда… И тогда…','And then… And then…']],
'scene.s23.2':[['tree','…и тогда выпал снег.','…and then the snow came.']],
'scene.s23.4':[['note','Премьера через час! Ты где?','Premiere in one hour! Where are you?']],
'scene.s23.5':[['ruby','Мама помнит двести страниц наизусть. Твоё имя она тоже помнит. Просто няни всегда уходят.','Mum knows two hundred pages by heart. She knows your name too. It’s just that nannies always leave.']],

'scene.s24.1':[['zoya','Четыре года. Пять. Шесть, на цыпочках. Жульничала.','Four years old. Five. Six, on tiptoe. She cheated.']],
'scene.s24.2':[['zoya','Глория, на каблуках не считается.','Gloria, heels don’t count.']],
'scene.s24.3':[
  ['dasha','Может, мне остаться? Ты же тут одна.','Maybe I should stay. You’re alone here.'],
  ['zoya','Дом — это не где пироги. Дом — это где без тебя не садятся за стол.','Home isn’t where the pies are. Home is where they won’t sit down to eat without you.']],
'scene.s24.4':[
  ['gloria','Поехали с нами. На Новый год. Пожалуйста… Паша.','Come with us. For New Year. Please… Pasha.'],
  ['dasha','До старого Нового года. Не больше.','Just until the tree comes down. Not a day longer.']],
'scene.s24.5':[['zoya','Банки одни не доедут.','The jars can’t travel alone.']],

/* 6. New Year */
'scene.s25.2':[['dasha','У меня свет горит. Забыли выключить?','My light’s on. Did somebody forget it?']],
'scene.s25.3':[['max','Мы не выключали. Ты сказала «до лета». Не сказала, до какого.','We never turned it off. You said ‘until summer’. You didn’t say which one.']],

'scene.s26.1':[['tv','Лучший голос года… Оскар Глиммер, попугай!','Best voice of the year… Oscar Glimmer, a parrot!']],
'scene.s26.2':[['rex','Он сорвал мне все дубли. Оказалось, это и был фильм.','He ruined every single take. It turned out that was the film.']],
'scene.s26.3':[['ruby','Моё желание в трёх экземплярах.','I’ve made my wish in triplicate.']],
'scene.s26.4':[
  ['tim','Это я снимать не буду.','I’m not going to photograph this.'],
  ['oscar','Снято!','Cut!']],
'scene.s26.6':[['dasha','Расписали всю неделю, и меня в списке нет. Молодцы.','They’ve planned the whole week, and I’m not on the list. Good for them.']],
'scene.s26.7':[['dasha','Я на минутку.','I’ll just sit down for a minute.']],

'scene.s27.1':[['dasha','Кто всё это убрал?','Who cleaned all this?']],
'scene.s27.2':[['max','Это я.','It was me.']],
'scene.s27.3':[['ruby','Жалоба №100. Няня уходит. Требую отменить.','Complaint No. 100. The nanny is leaving. I demand that this be cancelled.']],
'scene.s27.4':[
  ['dasha','Вы же теперь всё умеете сами.','But you can all manage by yourselves now.'],
  ['ruby','Умеем. Проверено.','We can. It’s been tested.']],
'scene.s27.5':[
  ['max','Так что ты тут больше не для уборки.','So you’re not here for the cleaning any more.'],
  ['dasha','А для чего?','What am I here for?'],
  ['max','Ну ты чего. Ты же наша.','Don’t be silly. You’re ours.']],
'scene.s27.6':[
  ['dasha','Барон?!','The Baron?!'],
  ['zoya','Баронесса.','The Baroness.']],
'scene.s27.7':[['zoya','Чемодан занят. Говорила же: разбирай сразу.','The suitcase is taken. I did say: unpack.']],
'scene.s27.8':[['gloria','Даша. Чай. Пока горячий.','Dasha. Tea. While it’s hot.']],
'scene.s27.10':[
  ['letter','Дорогая бабушка!','Dear Granny,'],
  ['zoya','Я рядом стою.','I’m standing right here.'],
  ['letter','Чемодан я разобрала.','I’ve unpacked.']],

/* the album opens after s27: one line by Tim, then short credits, one per sliding photograph */
'credits.tim':['Вы всё время были с краю. Я просто передвинул рамку.','You were always at the edge of the picture. I just moved the frame.'],
'credits.1':['Режиссёр: Рекс Глиммер. Ноги вытирал сам','Director: Rex Glimmer. Wiped his own feet'],
'credits.2':['Свет: Тимофей Кустов','Light: Tim Hedgerow'],
'credits.3':['Звук: Коко','Sound: Coco'],
'credits.4':['Физика: Макс','Physics: Max'],
'credits.5':['Делопроизводство: Руби','Paperwork: Ruby'],
'credits.6':['Дерево: Виолетта Вуаль','Tree: Violetta Veil'],
'credits.7':['Зубы: бабушка Зоя','Teeth: Granny Zoya'],
'credits.8':['Море: Капитан Капитонов. Под присмотром','Sea: Captain Kapitonov. Supervised'],
'credits.9':['Расписание: Раиса Львовна','Timetable: Raisa Lvovna'],
'credits.10':['Подбор носков: Баронесса','Socks: the Baroness'],
'credits.11':['Локоть: Глория Глиммер','Elbow: Gloria Glimmer'],
'credits.12':['В главной роли: Даша','Starring: Dasha']
});

/* ---------- memories ---------- */
SN.text({
'mem.m1.title':['Одна секунда','One Second'],
'mem.m1.1':[['gloria','Он крикнул «Снято!», а я ещё не начинала.','He shouted ‘Cut!’ and I hadn’t started yet.']],
'mem.m1.2':[['rex','Она так смеялась, что роль ей не дали. Там была трагедия.','She laughed so much that she lost the part. It was a tragedy.']],
'mem.m1.3':[['rex','Плёнка у меня в столе. Пятнадцать лет. Там одна секунда.','The film’s in my desk. Fifteen years now. It’s one second long.']],

'mem.m2.title':['Морской бой','Naval Service'],
'mem.m2.1':[['captain','В шесть лет я командовал крейсером. Крейсер был из газеты.','At six I had command of a cruiser. It was made of newspaper.']],
'mem.m2.2':[['captain','Потом кто-то выдернул пробку.','Then somebody pulled out the plug.']],
'mem.m2.3':[['captain','Пробку ношу с собой. Вдруг и море начнёт уходить.','I carry the plug with me. In case the sea starts to go as well.']],

'mem.m3.title':['Вид с дерева','The Tree’s Side of It'],
'mem.m3.1':[['violetta','Дерево номер один стояло ближе. Я с ним весь год не разговаривала.','Tree Number One stood closer to her. I didn’t speak to him all year.']],
'mem.m3.2':[['violetta','Она забыла слова. Стало так тихо, что было слышно мои листья.','She forgot her lines. It went so quiet you could hear my leaves.']],
'mem.m3.3':[['violetta','Розы бросали ей. Две попали в дерево.','The roses were for her. Two of them hit the tree.']],

'mem.m4.title':['Первый снимок','The First Picture'],
'mem.m4.1':[['tim','Мама уезжала на неделю. Мне дали фотоаппарат, чтобы я не ревел.','My mother was going away for a week. They gave me a camera to stop me howling.']],
'mem.m4.2':[['tim','Мне сказали: главное, чтобы никто не шевелился.','I was told the main thing was for nobody to move.']],
'mem.m4.3':[['tim','Лучший мой снимок. Смазан, потому что она махала.','My best picture. It’s blurred because she was waving.']],

'mem.m5.title':['Лампа','The Lamp'],
'mem.m5.1':[['dasha','Из школы я шла через поле. Зимой в четыре уже ночь.','I used to walk home from school across the field. In winter it’s night by four.']],
'mem.m5.2':[['dasha','Страшно не было. Наше окно видно от самой речки.','I wasn’t scared. You can see our window all the way from the river.']],
'mem.m5.3':[['zoya','Пока все не дома, лампа горит. Такое правило. И валенки отряхни.','The lamp stays on till everyone’s home. That’s the rule. And knock the snow off those boots.']],

/* open this one only after the finale: it gives the Baroness away */
'mem.m6.title':['Дело о носках','The Matter of the Socks'],
'mem.m6.1':[['baroness','Носки я брала по одному. Парами пусть люди ходят.','I took the socks one at a time. Pairs are for people.']],
'mem.m6.2':[['baroness','Чемодан с марта стоял и ждал неизвестно чего. Мне было известно.','That suitcase had been waiting since March. Nobody knew what for. I did.']],
'mem.m6.3':[['baroness','Все говорили «он». Я не поправляла. Титул-то почти верный.','Everyone said ‘he’. I let it pass. They had the title nearly right.']]
});

/* ---------- small tables for the players of all this ---------- */
/* number of panels per scene */
W.panels={s01:5,s02:2,s03:3,s04:5,s05:3,s06:3,s07:3,s08:4,s09:6,s10:4,s11:2,s12:2,s13:3,s14:5,s15:3,s16:3,s17:2,
  s18:7,s19:4,s20:3,s21:2,s22:4,s23:5,s24:5,s25:3,s26:7,s27:10};
/* panels that must stay without a word */
W.silent=['s04.5','s07.2','s09.5','s15.3','s23.3','s25.1','s26.5','s27.9'];
})(globalThis.SN=globalThis.SN||{});
