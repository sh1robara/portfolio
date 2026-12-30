
// =========================================
// Получение элементов страницы
// =========================================

// Получаем список навыков
const skillList = document.querySelector("dl.skill-list");

// Получаем блок кнопок сортировки
const sortBtnsBlock = document.querySelector(".skills-sort");

// Получаем кнопки сортировки
const sortButtons = sortBtnsBlock.querySelectorAll(".sort-btn");

// Сообщение о загрузке
const skillsLoading = document.querySelector(".skills-loading");

// Сообщение об ошибке
const skillsError = document.querySelector(".skills-error");

// Кнопка повторной загрузки
const retryButton = document.querySelector(".retry-btn");

// Путь к JSON-файлу
const skillsUrl = "db/skills.json";


// Режим проверки сортировки для работы 2.4.1.
// Для включения откройте index.html?debug=sort.
// В обычном режиме лишних console.log нет (работа 2.7).

const debugSort =
    new URLSearchParams(location.search).get("debug") === "sort";


// =========================================
// Объект навыков
// =========================================

const skills = {

    // Данные загружаются из JSON-файла
    data: [],

    // Текущий режим сортировки
    sortMode: null,

    // Состояние загрузки
    isLoading: false,


    // =====================================
    // Генерация списка навыков
    // =====================================

    generateList(parentElement) {

        // Очищаем предыдущий список
        parentElement.innerHTML = "";

        // Перебираем массив навыков
        this.data.forEach((skill) => {

            // Создаём название навыка
            const skillItem = document.createElement("dt");

            skillItem.classList.add("skill-item");

            skillItem.textContent = skill.name;

            // Добавляем иконку
            skillItem.style.backgroundImage =
                `url("img/${skill.icon}")`;

            // Создаём шкалу навыка
            const skillLevel = document.createElement("dd");

            skillLevel.classList.add("skill-level");

            // Создаём внутреннюю полоску
            const skillProgress = document.createElement("div");

            // Устанавливаем уровень навыка
            skillProgress.style.width = `${skill.level}%`;

            skillProgress.textContent = `${skill.level}%`;

            // Добавляем полоску внутрь шкалы
            skillLevel.append(skillProgress);

            // Добавляем элементы в список
            parentElement.append(skillItem, skillLevel);

        });

    },


    // =====================================
    // Работа 2.4.1. Сортировка навыков
    // =====================================

    sortList(type, parentElement) {

        // Проверяем наличие данных
        if (this.isLoading || !this.data.length) {
            return;
        }

        // Если выбран другой режим сортировки
        if (this.sortMode !== type) {

            // Сортируем массив
            this.data.sort(getComparer(type));

            // Запоминаем режим сортировки
            this.sortMode = type;

            // Сообщения для проверки работы 2.4.1
            if (debugSort) {

                console.log(
                    type === "name"
                        ? "отсортировали данные по имени"
                        : "отсортировали данные по уровню"
                );

            }

        } else {

            // При повторном нажатии
            // изменяем порядок сортировки
            this.data.reverse();

            if (debugSort) {

                console.log(
                    "инвертировали порядок сортировки"
                );

            }

        }

        // Генерируем список заново
        this.generateList(parentElement);

    },


    // =====================================
    // Работа 2.7. Получение данных с сервера
    // =====================================

    getData(url) {

        // Запрещаем повторный запрос во время загрузки
        if (this.isLoading) {
            return;
        }

        this.isLoading = true;

        // Очищаем старые данные
        this.data = [];

        // Сбрасываем сортировку
        this.sortMode = null;

        // Очищаем список
        skillList.innerHTML = "";

        // Показываем загрузку
        skillsLoading.hidden = false;

        // Скрываем ошибку
        skillsError.hidden = true;

        // Блокируем повторную загрузку
        retryButton.disabled = true;

        // Блокируем кнопки сортировки
        sortButtons.forEach((button) => {

            button.disabled = true;

            button.classList.remove("active");

            button.setAttribute("aria-pressed", "false");

        });


        // Выполняем GET-запрос
        return fetch(url)

            // Обрабатываем ответ сервера
            .then((response) => {

                // Проверяем успешность запроса
                if (!response.ok) {

                    throw new Error(
                        `HTTP ${response.status}`
                    );

                }

                // Преобразуем JSON в JavaScript
                return response.json();

            })

            // Обрабатываем полученные данные
            .then((data) => {

                // Проверяем структуру полученных данных
                const valid =
                    Array.isArray(data) &&
                    data.length > 0 &&
                    data.every((skill) =>
                        skill &&
                        typeof skill.name === "string" &&
                        typeof skill.icon === "string" &&
                        typeof skill.level === "number" &&
                        Number.isFinite(skill.level) &&
                        skill.level >= 0 &&
                        skill.level <= 100
                    );

                if (!valid) {

                    throw new Error(
                        "Некорректный формат данных навыков"
                    );

                }

                // Записываем полученные данные
                this.data = data;

                // Генерируем список навыков
                this.generateList(skillList);

                // Разблокируем сортировку
                sortButtons.forEach((button) => {

                    button.disabled = false;

                });

            })

            // Обработка ошибок загрузки
            .catch((error) => {

                console.error(
                    "Не удалось загрузить навыки:",
                    error.message
                );

                // Очищаем данные и список
                this.data = [];

                skillList.innerHTML = "";

                // Показываем ошибку
                skillsError.hidden = false;

                // Блокируем сортировку
                sortButtons.forEach((button) => {

                    button.disabled = true;

                });

            })

            // Выполняется после завершения запроса
            .finally(() => {

                this.isLoading = false;

                // Скрываем сообщение о загрузке
                skillsLoading.hidden = true;

                // Разблокируем повторную загрузку
                retryButton.disabled = false;

            });

    }

};


// =========================================
// Работа 2.4.1. Универсальная функция сравнения
// =========================================

function getComparer(prop) {

    return function (a, b) {

        // Если первое значение меньше второго
        if (a[prop] < b[prop]) {
            return -1;
        }

        // Если первое значение больше второго
        if (a[prop] > b[prop]) {
            return 1;
        }

        // Если значения равны
        return 0;

    };

}


// =========================================
// Работа 2.4.1. Делегирование событий
// =========================================

// Назначаем один обработчик на весь блок сортировки
sortBtnsBlock.addEventListener("click", (e) => {

    const target = e.target;

    // Проверяем, что нажата именно кнопка
    if (
        target.nodeName !== "BUTTON" ||
        target.disabled ||
        skills.isLoading ||
        !skills.data.length
    ) {
        return;
    }

    // Определяем тип сортировки
    switch (target.dataset.type) {

        case "name":

            skills.sortList("name", skillList);

            break;

        case "level":

            skills.sortList("level", skillList);

            break;

        default:

            return;

    }

    // Выделяем активную кнопку сортировки
    sortButtons.forEach((button) => {

        const active = button === target;

        button.classList.toggle("active", active);

        button.setAttribute(
            "aria-pressed",
            String(active)
        );

    });

});


// =========================================
// Работа 2.7. Повторная загрузка данных
// =========================================

retryButton.addEventListener("click", () => {

    skills.getData(skillsUrl);

});


// =========================================
// Работа 2.6.2. Переключение темы
// =========================================

// Получаем чекбокс
const themeCheckbox =
    document.querySelector(".switch-checkbox");


// Восстанавливаем сохранённую тему
try {

    themeCheckbox.checked =
        localStorage.getItem("theme") === "light";

} catch (error) {

    themeCheckbox.checked = false;

}


// Функция переключения темы
function applyTheme() {

    // Проверяем состояние чекбокса
    if (themeCheckbox.checked) {

        // Включаем светлую тему
        document.body.classList.remove("dark-theme");

    } else {

        // Включаем тёмную тему
        document.body.classList.add("dark-theme");

    }

}


// Устанавливаем тему при загрузке страницы
applyTheme();


// Отслеживаем изменение чекбокса
themeCheckbox.addEventListener("change", () => {

    applyTheme();

    // Сохраняем выбранную тему
    try {

        localStorage.setItem(
            "theme",
            themeCheckbox.checked ? "light" : "dark"
        );

    } catch (error) {

        // Переключение работает даже при
        // недоступном localStorage

    }

});


// =========================================
// Бургер-меню и крестик
// =========================================

// Получаем кнопку бургера
const burger = document.querySelector(".burger");

// Получаем главное меню
const mainNav = document.querySelector(".main-nav");

// Определяем ширину мобильного экрана
const mobileMedia = window.matchMedia("(max-width: 768px)");


// =========================================
// Функция изменения состояния меню
// =========================================

function setMenuOpen(isOpen) {

    // Добавляем или удаляем класс active
    burger.classList.toggle("active", isOpen);

    mainNav.classList.toggle("active", isOpen);

    // Обновляем состояние кнопки
    burger.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    // Обновляем название кнопки
    burger.setAttribute(
        "aria-label",
        isOpen ? "Закрыть меню" : "Открыть меню"
    );

}


// Функция закрытия меню
function closeMenu() {

    setMenuOpen(false);

}


// =========================================
// Открытие и закрытие меню при нажатии
// =========================================

burger.addEventListener("click", () => {

    // Проверяем текущее состояние меню
    const isOpen =
        burger.getAttribute("aria-expanded") === "true";

    // Изменяем состояние на противоположное
    setMenuOpen(!isOpen);

});


// =========================================
// Закрытие меню при выборе пункта
// =========================================

mainNav.querySelectorAll(".main-nav__item")
    .forEach((link) => {

        link.addEventListener("click", closeMenu);

    });


// =========================================
// Закрытие меню при нажатии вне него
// =========================================

document.addEventListener("click", (e) => {

    if (
        !burger.contains(e.target) &&
        !mainNav.contains(e.target)
    ) {

        closeMenu();

    }

});


// =========================================
// Закрытие меню при нажатии Escape
// =========================================

document.addEventListener("keydown", (e) => {

    if (
        e.key === "Escape" &&
        burger.classList.contains("active")
    ) {

        closeMenu();

        burger.focus();

    }

});


// =========================================
// Закрытие меню при увеличении экрана
// =========================================

mobileMedia.addEventListener("change", (e) => {

    if (!e.matches) {

        closeMenu();

    }

});


// =========================================
// Первоначальная загрузка данных
// =========================================

// Загружаем навыки с сервера после настройки
// всех обработчиков событий

skills.getData(skillsUrl);
