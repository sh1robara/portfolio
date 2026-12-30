
// =========================================
// Получение элементов страницы
// =========================================

const skillList = document.querySelector("dl.skill-list");

const sortBtnsBlock = document.querySelector(".skills-sort");

const sortButtons =
    sortBtnsBlock.querySelectorAll(".sort-btn");

const skillsLoading =
    document.querySelector(".skills-loading");

const skillsError =
    document.querySelector(".skills-error");

const retryButton =
    document.querySelector(".retry-btn");

const skillsUrl = "db/skills.json";


// Режим проверки работы 2.4.1.
// Для просмотра сообщений сортировки
// откройте index.html?debug=sort.

const debugSort =
    new URLSearchParams(location.search).get("debug") === "sort";


// =========================================
// Объект навыков
// =========================================

const skills = {

    // Данные загружаются из JSON
    data: [],

    // Текущий режим сортировки
    sortMode: null,

    // Состояние загрузки
    isLoading: false,


    // =====================================
    // Генерация списка навыков
    // =====================================

    generateList(parentElement) {

        // Очищаем старый список
        parentElement.innerHTML = "";

        this.data.forEach((skill) => {

            // Создаём название навыка
            const skillItem = document.createElement("dt");

            skillItem.classList.add("skill-item");

            skillItem.textContent = skill.name;

            // Добавляем иконку
            skillItem.style.backgroundImage =
                `url("img/${skill.icon}")`;

            // Создаём внешнюю шкалу
            const skillLevel = document.createElement("dd");

            skillLevel.classList.add("skill-level");

            // Создаём заполнение шкалы
            const skillProgress = document.createElement("div");

            skillProgress.style.width = `${skill.level}%`;

            skillProgress.textContent = `${skill.level}%`;

            skillLevel.append(skillProgress);

            parentElement.append(skillItem, skillLevel);

        });

    },


    // =====================================
    // Работа 2.4.1. Сортировка
    // =====================================

    sortList(type, parentElement) {

        // Проверяем наличие данных
        if (this.isLoading || !this.data.length) {
            return;
        }

        // Если изменился режим сортировки
        if (this.sortMode !== type) {

            this.data.sort(getComparer(type));

            this.sortMode = type;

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

        // Повторно генерируем список
        this.generateList(parentElement);

    },


    // =====================================
    // Работа 2.7. AJAX
    // =====================================

    getData(url) {

        // Запрещаем повторный запрос
        // во время загрузки
        if (this.isLoading) {
            return;
        }

        this.isLoading = true;

        // Сбрасываем данные
        this.data = [];

        this.sortMode = null;

        skillList.innerHTML = "";

        // Показываем сообщение о загрузке
        skillsLoading.hidden = false;

        // Скрываем сообщение об ошибке
        skillsError.hidden = true;

        retryButton.disabled = true;

        // Блокируем кнопки сортировки
        sortButtons.forEach((button) => {

            button.disabled = true;

            button.classList.remove("active");

            button.setAttribute("aria-pressed", "false");

        });


        // Отправляем GET-запрос
        return fetch(url)

            // Проверяем ответ сервера
            .then((response) => {

                if (!response.ok) {

                    throw new Error(
                        `HTTP ${response.status}`
                    );

                }

                // Преобразуем JSON
                return response.json();

            })

            // Обрабатываем данные
            .then((data) => {

                // Проверяем корректность данных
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

                // Сохраняем полученные данные
                this.data = data;

                // Генерируем список
                this.generateList(skillList);

                // Разблокируем сортировку
                sortButtons.forEach((button) => {

                    button.disabled = false;

                });

            })

            // Обработка ошибки
            .catch((error) => {

                console.error(
                    "Не удалось загрузить навыки:",
                    error.message
                );

                this.data = [];

                skillList.innerHTML = "";

                // Показываем сообщение об ошибке
                skillsError.hidden = false;

                // Блокируем сортировку
                sortButtons.forEach((button) => {

                    button.disabled = true;

                });

            })

            // Завершение запроса
            .finally(() => {

                this.isLoading = false;

                skillsLoading.hidden = true;

                retryButton.disabled = false;

            });

    }

};


// =========================================
// Универсальная функция сравнения
// =========================================

function getComparer(prop) {

    return function (a, b) {

        if (a[prop] < b[prop]) {
            return -1;
        }

        if (a[prop] > b[prop]) {
            return 1;
        }

        return 0;

    };

}


// =========================================
// Работа 2.4.1. Делегирование событий
// =========================================

sortBtnsBlock.addEventListener("click", (e) => {

    const target = e.target;

    // Проверяем, что нажата кнопка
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

    // Выделяем активную кнопку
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
// Повторная загрузка навыков
// =========================================

retryButton.addEventListener("click", () => {

    skills.getData(skillsUrl);

});


// =========================================
// Работа 2.6.2. Переключение темы
// =========================================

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

    if (themeCheckbox.checked) {

        // Светлая тема
        document.body.classList.remove("dark-theme");

    } else {

        // Тёмная тема
        document.body.classList.add("dark-theme");

    }

}


// Устанавливаем тему при загрузке страницы
applyTheme();


// Отслеживаем изменение чекбокса
themeCheckbox.addEventListener("change", () => {

    applyTheme();

    // Сохраняем тему
    try {

        localStorage.setItem(
            "theme",
            themeCheckbox.checked ? "light" : "dark"
        );

    } catch (error) {

        // Смена темы работает и без localStorage

    }

});


// =========================================
// Бургер-меню и крестик
// =========================================

const burger = document.querySelector(".burger");

const mainNav = document.querySelector(".main-nav");

const mobileMedia =
    window.matchMedia("(max-width: 768px)");


// Функция изменения состояния меню
function setMenuOpen(isOpen) {

    // Меняем классы кнопки и меню
    burger.classList.toggle("active", isOpen);

    mainNav.classList.toggle("active", isOpen);

    // Обновляем атрибуты доступности
    burger.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    burger.setAttribute(
        "aria-label",
        isOpen ? "Закрыть меню" : "Открыть меню"
    );

}


// Функция закрытия меню
function closeMenu() {

    setMenuOpen(false);

}


// Открытие и закрытие меню при нажатии
burger.addEventListener("click", () => {

    const isOpen =
        burger.getAttribute("aria-expanded") === "true";

    setMenuOpen(!isOpen);

});


// Закрытие при выборе пункта меню
mainNav.querySelectorAll(".main-nav__item")
    .forEach((link) => {

        link.addEventListener("click", closeMenu);

    });


// Закрытие при нажатии вне меню
document.addEventListener("click", (e) => {

    if (
        !burger.contains(e.target) &&
        !mainNav.contains(e.target)
    ) {

        closeMenu();

    }

});


// Закрытие при нажатии Escape
document.addEventListener("keydown", (e) => {

    if (
        e.key === "Escape" &&
        burger.classList.contains("active")
    ) {

        closeMenu();

        burger.focus();

    }

});


// Закрытие меню при увеличении экрана
mobileMedia.addEventListener("change", (e) => {

    if (!e.matches) {

        closeMenu();

    }

});


// =========================================
// Первоначальная загрузка навыков
// =========================================

skills.getData(skillsUrl);
