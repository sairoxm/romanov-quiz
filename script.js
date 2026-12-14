let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }
}

function playHarpsichord(freq, delay = 0, duration = 0.7) {
    initAudio();
    const t = audioCtx.currentTime + delay;

    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc1.type = "sawtooth";
    osc2.type = "triangle";
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * 2, t);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2800, t);
    filter.frequency.exponentialRampToValueAtTime(350, t + duration);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + duration);
    osc2.stop(t + duration);
}

function playBell(freq, delay = 0, duration = 1.6) {
    initAudio();
    const t = audioCtx.currentTime + delay;
    const ratios = new Array(1, 2, 2.4, 3);

    ratios.forEach((ratio, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq * ratio, t);

        const vol = 0.12 / (idx + 1);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(vol, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration / (idx * 0.5 + 1));

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + duration);
    });
}

function playDrum(startFreq, endFreq, duration, vol = 0.2) {
    initAudio();
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);

    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + duration);
}

const sounds = {
    click: () => playDrum(150, 55, 0.07, 0.16),
    correct: () => {
        playHarpsichord(293.66, 0, 0.6);
        playHarpsichord(369.99, 0.09, 0.65);
        playHarpsichord(440.00, 0.18, 0.8);
    },
    wrong: () => {
        playDrum(110, 38, 0.45, 0.28);
    },
    levelClear: () => {
        playBell(440.00, 0, 1.4);
        playBell(554.37, 0.22, 1.6);
        playBell(659.25, 0.44, 1.9);
    },
    win: () => {
        playBell(293.66, 0, 2.0);
        playBell(440.00, 0.2, 1.8);
        playBell(587.33, 0.4, 2.0);
        playBell(739.99, 0.6, 2.4);
    }
};

const gameData = new Array(
    {
        level: 1,
        character: "Михаил Фёдорович",
        image: "images/4.jpg",
        fact: "При избрании на царство в 1613 году Михаилу было всего 16 лет. Его правление положило конец Смутному времени и положило начало 300-летней династии Романовых.",
        questions: new Array(
            {
                text: "В каком году Земский собор избрал Михаила Фёдоровича Романова на русское царство?",
                options: new Array("1612", "1613", "1618", "1645"),
                correct: 1
            },
            {
                text: "Кем приходился Михаилу Фёдоровичу патриарх Филарет, фактически соправительствовавший с ним?",
                options: new Array("Дядей", "Старшим братом", "Отцом", "Дедом"),
                correct: 2
            },
            {
                text: "Какой мирный договор со Швецией был заключён в 1617 году, лишивший Россию выхода к Балтийскому морю?",
                options: new Array("Столбовский мир", "Деулинское перемирие", "Поляновский мир", "Андрусовское перемирие"),
                correct: 0
            },
            {
                text: "В каком монастыре находился Михаил Фёдорович, когда к нему прибыло посольство Земского собора?",
                options: new Array("В Троице-Сергиевом", "В Ипатьевском", "В Соловецком", "В Новодевичьем"),
                correct: 1
            },
            {
                text: "Какое перемирие с Речью Посполитой было подписано в 1618 году, закрепившее за Польшей Смоленск?",
                options: new Array("Деулинское", "Ям-Запольское", "Плюсское", "Кардисское"),
                correct: 0
            },
            {
                text: "По какому мирному договору 1634 года польский король Владислав IV официально отказался от претензий на русский престол?",
                options: new Array("Поляновский мир", "Столбовский мир", "Бахчисарайский мир", "Вечный мир"),
                correct: 0
            },
            {
                text: "За какой город велась война России с Речью Посполитой в 1632–1634 годах?",
                options: new Array("За Киев", "За Смоленск", "За Новгород", "За Псков"),
                correct: 1
            },
            {
                text: "Как назывались созданные при Михаиле Фёдоровиче воинские части, обученные по европейскому образцу?",
                options: new Array("Полки нового строя", "Стрелецкие приказы", "Гвардейские полки", "Рекрутские дивизии"),
                correct: 0
            },
            {
                text: "Какую крепость донские казаки удерживали с 1637 по 1642 год (событие известно как «Азовское сидение»)?",
                options: new Array("Азов", "Кинбурн", "Очаков", "Измаил"),
                correct: 0
            },
            {
                text: "Кто унаследовал российский престол после смерти Михаила Фёдоровича в 1645 году?",
                options: new Array("Алексей Михайлович", "Фёдор Алексеевич", "Иван V", "Пётр I"),
                correct: 0
            }
        )
    },
    {
        level: 2,
        character: "Пётр I",
        image: "images/1.jpg",
        fact: "Пётр I прорубил «окно в Европу», создал регулярный российский флот, реформировал армию, ввёл новый календарь и провозгласил Россию империей в 1721 году.",
        questions: new Array(
            {
                text: "В каком году был основан Санкт-Петербург?",
                options: new Array("1703", "1721", "1698", "1712"),
                correct: 0
            },
            {
                text: "Какой титул принял Пётр I после победы в Северной войне в 1721 году?",
                options: new Array("Царь всея Руси", "Император Всероссийский", "Великий князь", "Генералиссимус"),
                correct: 1
            },
            {
                text: "Как назывался закон, устанавливавший порядок продвижения на государственной и военной службе?",
                options: new Array("Соборное уложение", "Табель о рангах", "Жалованная грамота", "Указ о единонаследии"),
                correct: 1
            },
            {
                text: "В каком году произошло генеральное сражение Северной войны под Полтавой?",
                options: new Array("1700", "1709", "1714", "1721"),
                correct: 1
            },
            {
                text: "Какой новый высший государственный орган управления учредил Пётр I в 1711 году вместо Боярской думы?",
                options: new Array("Государственный совет", "Правительствующий сенат", "Верховный тайный совет", "Святейший синод"),
                correct: 1
            },
            {
                text: "Какой мирный договор завершил Северную войну в 1721 году?",
                options: new Array("Ништадтский мир", "Абоский мир", "Кардисский мир", "Прутский мир"),
                correct: 0
            },
            {
                text: "Какие новые центральные органы отраслевого управления заменили устаревшие приказы при Петре I?",
                options: new Array("Коллегии", "Министерства", "Земства", "Губернии"),
                correct: 0
            },
            {
                text: "Какой орган был создан Петром I в 1721 году для управления Русской православной церковью вместо патриарха?",
                options: new Array("Святейший Синод", "Монастырский приказ", "Тайная канцелярия", "Духовная коллегия"),
                correct: 0
            },
            {
                text: "Как называлась дипломатическая миссия Петра I в Западную Европу в 1697–1698 годах?",
                options: new Array("Великое посольство", "Северный союз", "Священная лига", "Азовский поход"),
                correct: 0
            },
            {
                text: "У какого мыса в 1714 году русский флот одержал первую в истории крупную морскую победу над шведами?",
                options: new Array("У мыса Гангут", "У острова Гренгам", "У острова Эзель", "У мыса Калиакрия"),
                correct: 0
            }
        )
    },
    {
        level: 3,
        character: "Екатерина II",
        image: "images/2.jpg",
        fact: "За 34 года правления Екатерины II население России выросло почти вдвое, к империи были присоединены Крым и Северное Причерноморье, а Эрмитаж стал одной из главных коллекций мира.",
        questions: new Array(
            {
                text: "Как в историографии называют политику, проводимую Екатериной II?",
                options: new Array("Смутное время", "Просвещённый абсолютизм", "Оттепель", "Контрреформы"),
                correct: 1
            },
            {
                text: "Какой документ был принят Екатериной II в 1785 году и закрепил привилегии дворянства?",
                options: new Array("Манифест о вольности дворянства", "Жалованная грамота дворянству", "Наказ Уложенной комиссии", "Указ о вольных хлебопашцах"),
                correct: 1
            },
            {
                text: "Какое крупное народное восстание произошло в годы правления Екатерины II (1773–1775)?",
                options: new Array("Восстание Степана Разина", "Восстание Емельяна Пугачёва", "Медный бунт", "Восстание Кондратия Булавина"),
                correct: 1
            },
            {
                text: "В каком году Крымский полуостров был включён в состав Российской империи?",
                options: new Array("1762", "1774", "1783", "1791"),
                correct: 2
            },
            {
                text: "Какое имя носила Екатерина II до принятия православия?",
                options: new Array("София Августа Фредерика", "Елизавета Петровна", "Анна Леопольдовна", "Марта Скавронская"),
                correct: 0
            },
            {
                text: "Как назывался философско-правовой трактат, написанный Екатериной II для депутатов Уложенной комиссии 1767 года?",
                options: new Array("«Наказ»", "«Дух законов»", "«Русская правда»", "«Соборное уложение»"),
                correct: 0
            },
            {
                text: "Какой мирный договор 1774 года завершил первую Русско-турецкую войну при Екатерине II?",
                options: new Array("Кючук-Кайнарджийский", "Ясский", "Бухарестский", "Адрианопольский"),
                correct: 0
            },
            {
                text: "Какое первое в России женское учебное заведение было основано по инициативе Екатерины II в 1764 году?",
                options: new Array("Смольный институт", "Царскосельский лицей", "Бестужевские курсы", "Александровский институт"),
                correct: 0
            },
            {
                text: "Какие первые бумажные деньги были введены в обращение в России при Екатерине II в 1769 году?",
                options: new Array("Ассигнации", "Кредитные билеты", "Червонцы", "Ефимки"),
                correct: 0
            },
            {
                text: "Какой мирный договор 1791 года закрепил за Россией Очаков и всё Северное Причерноморье до Днестра?",
                options: new Array("Ясский мир", "Ништадтский мир", "Тильзитский мир", "Парижский мир"),
                correct: 0
            }
        )
    },
    {
        level: 4,
        character: "Александр II",
        image: "images/3.jpg",
        fact: "Александр II вошёл в историю как Царь-Освободитель: помимо отмены крепостного права в 1861 году, он провёл земскую, судебную, образовательную и военную реформы.",
        questions: new Array(
            {
                text: "Какое прозвище получил Александр II в истории за свои реформы?",
                options: new Array("Миротворец", "Освободитель", "Палкин", "Благословенный"),
                correct: 1
            },
            {
                text: "В каком году Александр II подписал Манифест об отмене крепостного права?",
                options: new Array("1855", "1861", "1864", "1874"),
                correct: 1
            },
            {
                text: "Какая из перечисленных реформ НЕ проводилась в правление Александра II?",
                options: new Array("Земская реформа", "Судебная реформа", "Военная реформа", "Денежная реформа Витте"),
                correct: 3
            },
            {
                text: "Кто из выдающихся педагогов и поэтов был воспитателем цесаревича Александра Николаевича?",
                options: new Array("А. С. Пушкин", "В. А. Жуковский", "Н. М. Карамзин", "К. П. Победоносцев"),
                correct: 1
            },
            {
                text: "Какой мирный договор завершил Русско-турецкую войну 1877–1878 годов?",
                options: new Array("Парижский мир", "Сан-Стефанский мир", "Портсмутский мир", "Кючук-Кайнарджийский мир"),
                correct: 1
            },
            {
                text: "Какой новый судебный институт появился в России в результате Судебной реформы 1864 года?",
                options: new Array("Суд присяжных заседателей", "Военно-полевые суды", "Сенатские суды", "Земские начальники"),
                correct: 0
            },
            {
                text: "Кто из военных министров провёл при Александре II реформу 1874 года, введшую всеобщую воинскую повинность?",
                options: new Array("Д. А. Милютин", "М. Б. Барклай-де-Толли", "А. А. Аракчеев", "А. Н. Куропаткин"),
                correct: 0
            },
            {
                text: "Какую территорию Российская империя продала США в 1867 году при Александре II?",
                options: new Array("Аляску", "Курильские острова", "Южный Сахалин", "Форт-Росс"),
                correct: 0
            },
            {
                text: "Как назывались выборные органы местного самоуправления, созданные в ходе реформы 1864 года?",
                options: new Array("Земства", "Земские соборы", "Советы", "Волостные правления"),
                correct: 0
            },
            {
                text: "В каком году Александр II погиб в результате покушения организации «Народная воля»?",
                options: new Array("1879", "1881", "1883", "1894"),
                correct: 1
            }
        )
    },
    {
        level: 5,
        character: "Николай II",
        image: "images/5.jpg",
        fact: "В эпоху Николая II Россия переживала бурный промышленный подъём и «Серебряный век» культуры, но революционные потрясения 1917 года привели к падению монархии.",
        questions: new Array(
            {
                text: "В каком году был подписан Манифест «Об усовершенствовании государственного порядка», учредивший Государственную думу?",
                options: new Array("1894", "1905", "1914", "1917"),
                correct: 1
            },
            {
                text: "Кто из государственных деятелей в правление Николая II провёл масштабную аграрную реформу?",
                options: new Array("С. Ю. Витте", "П. А. Столыпин", "К. П. Победоносцев", "П. Н. Милюков"),
                correct: 1
            },
            {
                text: "В каком году Николай II отрёкся от престола?",
                options: new Array("1907", "1914", "1917", "1918"),
                correct: 2
            },
            {
                text: "В каком году началась Первая мировая война, в которую вступила Российская империя?",
                options: new Array("1904", "1911", "1914", "1916"),
                correct: 2
            },
            {
                text: "В каком году торжественно отмечалось 300-летие дома Романовых?",
                options: new Array("1905", "1911", "1913", "1916"),
                correct: 2
            },
            {
                text: "Кто из министров финансов провёл в 1897 году денежную реформу, введшую золотое обеспечение рубля?",
                options: new Array("С. Ю. Витте", "П. А. Столыпин", "В. Н. Коковцов", "И. Л. Горемыкин"),
                correct: 0
            },
            {
                text: "Какой мирный договор завершил Русско-японскую войну в 1905 году?",
                options: new Array("Портсмутский мир", "Симодский трактат", "Пекинский договор", "Брестский мир"),
                correct: 0
            },
            {
                text: "Какая трагедия произошла в мае 1896 года в Москве во время народных гуляний по случаю коронации Николая II?",
                options: new Array("Трагедия на Ходынском поле", "Кровавое воскресенье", "Ленский расстрел", "Декабрьское восстание"),
                correct: 0
            },
            {
                text: "Какое крупнейшее морское сражение Русско-японской войны произошло в мае 1905 года?",
                options: new Array("Цусимское сражение", "Синопское сражение", "Чесменское сражение", "Моонзундское сражение"),
                correct: 0
            },
            {
                text: "С какого события 9 января 1905 года началась Первая русская революция?",
                options: new Array("«Кровавое воскресенье»", "Восстание на броненосце «Потёмкин»", "Всероссийская октябрьская стачка", "Роспуск I Государственной думы"),
                correct: 0
            }
        )
    }
);
let unlockedLevel = parseInt(localStorage.getItem("historyQuizLevel")) || 1;
let mistakesCount = parseInt(localStorage.getItem("historyQuizMistakes")) || 0;
let currentLevelIndex = 0;
let currentQuestionIndex = 0;
let activeQuestions = new Array();
let confettiAnimationId = null;
let justUnlockedLevel = null;
let manualOrientation = null; // Хранит ручной выбор до перезагрузки страницы

const levelScreen = document.getElementById("level-screen");
const gameScreen = document.getElementById("game-screen");
const levelClearScreen = document.getElementById("level-clear-screen");
const failScreen = document.getElementById("fail-screen");
const winScreen = document.getElementById("win-screen");
const levelsGrid = document.getElementById("levels-grid");

function showScreen(screen) {
    levelScreen.classList.remove("active");
    gameScreen.classList.remove("active");
    levelClearScreen.classList.remove("active");
    failScreen.classList.remove("active");
    winScreen.classList.remove("active");
    screen.classList.add("active");
}

function saveProgress() {
    localStorage.setItem("historyQuizLevel", unlockedLevel);
    localStorage.setItem("historyQuizMistakes", mistakesCount);
}

function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = copy.at(i);
        copy[i] = copy.at(j);
        copy[j] = temp;
    }
    return copy;
}

function renderLevels() {
    stopConfetti();
    levelsGrid.innerHTML = "";

        // Применяем автоматическую или зафиксированную компасом ориентацию
    applyOrientation();

    const compass = document.createElement("div");
    compass.classList.add("compass-rose");
    compass.textContent = "🧭";
    compass.title = "Нажмите, чтобы зафиксировать другой вид карты";
    compass.onclick = () => {
        sounds.click();
        const container = document.querySelector(".container");
        const isCurrentlyVertical = container.classList.contains("view-vertical");
        manualOrientation = isCurrentlyVertical ? "horizontal" : "vertical";
        renderLevels();
    };
    levelsGrid.appendChild(compass);



    const offsets = new Array("12%", "52%", "22%", "56%", "12%");
    const wrappers = new Array();

    for (let i = gameData.length - 1; i >= 0; i--) {
        const item = gameData.at(i);
        const wrapper = document.createElement("div");
        wrapper.classList.add("level-node-wrapper");
        wrapper.style.marginLeft = offsets.at(i % offsets.length);

        const btn = document.createElement("button");
        btn.classList.add("level-btn");
        btn.textContent = item.level;

        if (item.level < unlockedLevel) {
            btn.classList.add("completed");
        } else if (item.level === unlockedLevel) {
            btn.classList.add("current");
            if (justUnlockedLevel === item.level) {
                btn.classList.add("just-unlocked");
            }
        } else {
            btn.disabled = true;
        }

        btn.onclick = () => {
            sounds.click();
            startLevel(i);
        };

        const label = document.createElement("span");
        label.classList.add("level-label");
        label.textContent = item.character;

        wrapper.appendChild(btn);
        wrapper.appendChild(label);
        levelsGrid.appendChild(wrapper);
        wrappers.push(wrapper);
    }

    justUnlockedLevel = null;
    showScreen(levelScreen);
    drawMapPath(wrappers);
}

function drawMapPath(wrappers) {
    if (wrappers.length < 2) return;
    const gridRect = levelsGrid.getBoundingClientRect();
    for (let i = 0; i < wrappers.length - 1; i++) {
        const btn1 = wrappers.at(i).querySelector(".level-btn").getBoundingClientRect();
        const btn2 = wrappers.at(i + 1).querySelector(".level-btn").getBoundingClientRect();
        const x1 = btn1.left - gridRect.left + btn1.width / 2;
        const y1 = btn1.top - gridRect.top + btn1.height / 2;
        const x2 = btn2.left - gridRect.left + btn2.width / 2;
        const y2 = btn2.top - gridRect.top + btn2.height / 2;
        const length = Math.hypot(x2 - x1, y2 - y1);
        const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);
        const line = document.createElement("div");
        line.style.position = "absolute";
        line.style.left = `${x1}px`;
        line.style.top = `${y1}px`;
        line.style.width = `${length}px`;
        line.style.height = "0px";
        line.style.borderTop = "5px dashed #8c6239";
        line.style.transformOrigin = "0 50%";
        line.style.transform = `rotate(${angle}deg)`;
        line.style.zIndex = "1";
        line.style.pointerEvents = "none";
        levelsGrid.appendChild(line);
    }
}

function startLevel(index) {
    currentLevelIndex = index;
    currentQuestionIndex = 0;

    const allLevelQuestions = gameData.at(index).questions;
    activeQuestions = shuffleArray(allLevelQuestions).slice(0, 3);

    loadQuestion();
    showScreen(gameScreen);
}

function loadQuestion() {
    const levelObj = gameData.at(currentLevelIndex);
    const questionObj = activeQuestions.at(currentQuestionIndex);

    document.getElementById("level-indicator").textContent = `Уровень ${levelObj.level}`;
    document.getElementById("question-counter").textContent = `Вопрос ${currentQuestionIndex + 1} из ${activeQuestions.length}`;
    document.getElementById("character-img").src = levelObj.image;
    document.getElementById("character-name").textContent = levelObj.character;
    document.getElementById("question-text").textContent = questionObj.text;

    const answersContainer = document.getElementById("answers-container");
    answersContainer.innerHTML = "";

    const mixedOptions = questionObj.options.map((text, idx) => ({
        text: text,
        isCorrect: idx === questionObj.correct
    }));
    const shuffledOptions = shuffleArray(mixedOptions);

    shuffledOptions.forEach((optObj) => {
        const btn = document.createElement("button");
        btn.classList.add("answer-btn");
        btn.textContent = optObj.text;
        btn.onclick = () => checkAnswer(optObj.isCorrect, btn);
        answersContainer.appendChild(btn);
    });
}

function checkAnswer(isCorrect, clickedBtn) {
    const levelObj = gameData.at(currentLevelIndex);

    const allButtons = document.querySelectorAll(".answer-btn");
    allButtons.forEach(btn => btn.disabled = true);

    if (isCorrect) {
        sounds.correct();
        clickedBtn.classList.add("correct-choice");

        setTimeout(() => {
            currentQuestionIndex++;
            if (currentQuestionIndex < activeQuestions.length) {
                loadQuestion();
            } else {
                if (levelObj.level === unlockedLevel) {
                    unlockedLevel++;
                    justUnlockedLevel = unlockedLevel;
                    saveProgress();
                }
                showLevelClearScreen(levelObj);
            }
        }, 700);
    } else {
        sounds.wrong();
        clickedBtn.classList.add("wrong-choice");
        mistakesCount++;
        saveProgress();

        setTimeout(() => {
            showScreen(failScreen);
        }, 850);
    }
}

function showLevelClearScreen(levelObj) {
    sounds.levelClear();
    document.getElementById("clear-character-name").textContent = levelObj.character;
    document.getElementById("clear-fact-text").textContent = levelObj.fact;

    const nextBtn = document.getElementById("next-level-map-btn");
    if (unlockedLevel > gameData.length) {
        nextBtn.textContent = "Получить Жалованную грамоту";
    } else {
        nextBtn.textContent = "Продолжить путь по карте";
    }

    showScreen(levelClearScreen);
    startGoldConfetti(35);
}

function showWinScreen() {
    sounds.win();
    document.getElementById("final-mistakes").textContent = mistakesCount;

    let rank = "Знаток истории";
    if (mistakesCount === 0) {
        rank = "Великий Император знаний";
    } else if (mistakesCount <= 2) {
        rank = "Советник Империи";
    }
    document.getElementById("final-rank").textContent = rank;

    showScreen(winScreen);
    startGoldConfetti(100);
}

document.getElementById("next-level-map-btn").onclick = () => {
    sounds.click();
    if (unlockedLevel > gameData.length) {
        showWinScreen();
    } else {
        renderLevels();
    }
};

document.getElementById("back-to-map-btn").onclick = () => {
    sounds.click();
    renderLevels();
};

document.getElementById("restart-game-btn").onclick = () => {
    sounds.click();
    unlockedLevel = 1;
    mistakesCount = 0;
    saveProgress();
    renderLevels();
};

function startGoldConfetti(count = 90) {
    stopConfetti();
    const canvas = document.getElementById("confetti-canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = new Array();
    const colors = new Array("#f5df9d", "#c99a45", "#e6b85c", "#8b1e1e", "#fbf3df");

    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            w: Math.random() * 10 + 5,
            h: Math.random() * 6 + 4,
            color: colors.at(Math.floor(Math.random() * colors.length)),
            speedY: Math.random() * 3 + 1.5,
            speedX: Math.random() * 2 - 1,
            angle: Math.random() * 360
        });
    }

    function update() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.y += p.speedY;
            p.x += p.speedX;
            p.angle += 2;
            if (p.y > canvas.height) p.y = -10;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle * Math.PI / 180);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        });
        confettiAnimationId = requestAnimationFrame(update);
    }
    update();
}

function stopConfetti() {
    if (confettiAnimationId) {
        cancelAnimationFrame(confettiAnimationId);
        confettiAnimationId = null;
    }
    const canvas = document.getElementById("confetti-canvas");
    if (canvas) {
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}

function applyOrientation() {
    const container = document.querySelector(".container");
    if (manualOrientation === "vertical") {
        container.classList.add("view-vertical");
    } else if (manualOrientation === "horizontal") {
        container.classList.remove("view-vertical");
    } else {
        if (window.innerHeight > window.innerWidth) {
            container.classList.add("view-vertical");
        } else {
            container.classList.remove("view-vertical");
        }
    }
}

function handleScreenChange() {
    applyOrientation();
    if (levelScreen.classList.contains("active")) {
        renderLevels();
    }
}

window.addEventListener("resize", handleScreenChange);

// Специально для Яндекс Браузера и Safari: ловим сам факт поворота экрана с небольшой паузой
window.addEventListener("orientationchange", () => {
    setTimeout(handleScreenChange, 150);
});

renderLevels();
