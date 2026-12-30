
// =========================================
// Получаем элементы страницы
// =========================================

// Список навыков
const skillList = document.querySelector("dl.skill-list");

// Блок сортировки
const sortBtnsBlock = document.querySelector(".skills-sort");

// Кнопки сортировки
const sortButtons = sortBtnsBlock.querySelectorAll(".sort-btn");

// Сообщение о загрузке
const skillsLoading = document.querySelector(".skills-loading");

// Блок ошибки
const skillsError = document.querySelector(".skills-error");

// Кнопка повторной загрузки
const retryButton = document.querySelector(".retry-btn");

// Путь к JSON-файлу
const skillsUrl = "db/skills.json";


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
    // Получение данных с сервера
    // =====================================

    getData(url) {

        // Не допускаем повторного запроса
        // во время загрузки
        if (this.isLoading) {
            return;
        }

        this.isLoading = true;

        // Очищаем старые данные
        this.data = [];

        // Сбрасываем режим сортировки
        this.sortMode = null;

        // Очищаем список навыков
        skillList.innerHTML = "";

        // Показываем сообщение о загрузке
        skillsLoading.hidden = false;

        // Скрываем сообщение об ошибке
        skillsError.hidden = true;

        // Блокируем кнопку повторной загрузки
        retryButton.disabled = true;

        // Блокируем кнопки сортировки
        sortButtons.forEach((button) => {

            button.disabled = true;

            button.classList.remove("active");

        });

        // Выполняем GET-запрос
        return fetch(url)

            // Обрабатываем ответ сервера
            .then((response) => {

                // Проверяем успешность запроса
                if (!response.ok) {

                    throw new Error(
                        `Ошибка HTTP: ${response.status}`
                    );

                }

                // Преобразуем JSON в JavaScript
                return response.json();

            })

            // Работаем с полученными данными
            .then((data) => {

                // Проверяем, что получили массив
                if (!Array.isArray(data)) {

                    throw new Error(
                        "Полученные данные не являются массивом"
                    );

                }

                // Проверяем, что массив не пустой
                if (data.length === 0) {

                    throw new Error(
                        "Список навыков пуст"
                    );

                }

                // Проверяем структуру данных
                const isValid = data.every((skill) => {

                    return skill !== null &&
                        typeof skill === "object" &&
                        typeof skill.name === "string" &&
                        typeof skill.icon === "string" &&
                        typeof skill.level === "number" &&
                        skill.level >= 0 &&
                        skill.level <= 100;

                });

                if (!isValid) {

                    throw new Error(
                        "Некорректный формат данных навыков"
                    );

                }

                // Записываем полученные данные
                this.data = data;

                // Генерируем список навыков
                this.generateList(skillList);

                // Разблокируем кнопки сортировки
                sortButtons.forEach((button) => {

                    button.disabled = false;

                });

            })

            // Обрабатываем ошибки
            .catch((error) => {

                // Выводим ошибку в консоль
                console.error(
                    "Не удалось загрузить навыки:",
                    error.message
                );

                // Очищаем данные
                this.data = [];

                // Очищаем список
                skillList.innerHTML = "";

                // Показываем сообщение об ошибке
                skillsError.hidden = false;

                // Блокируем сортировку
                sortButtons.forEach((button) => {

                    button.disabled = true;

                });

            })

            // Выполняется после завершения запроса
            .finally(() => {

                // Скрываем сообщение о загрузке
                skillsLoading.hidden = true;

                // Разблокируем повторную загрузку
                retryButton.disabled = false;

                // Запрос завершён
                this.isLoading = false;

            });

    },


    // =====================================
    // Генерация списка навыков
    // =====================================

    generateList(parentElement) {

        // Очищаем список перед генерацией
        parentElement.innerHTML = "";

        this.data.forEach((skill) => {

            // Создаём название навыка
            const skillItem = document.createElement("dt");

            skillItem.classList.add("skill-item");

            skillItem.textContent = skill.name;

            // Добавляем иконку
            skillItem.style.backgroundImage =
                `url("img/${skill.icon}")`;

            // Создаём элемент уровня навыка
            const skillLevel = document.createElement("dd");

            skillLevel.classList.add("skill-level");

            // Создаём полоску прогресса
            const skillProgress = document.createElement("div");

            skillProgress.style.width = `${skill.level}%`;

            skillProgress.textContent = `${skill.level}%`;

            // Добавляем полоску внутрь dd
            skillLevel.append(skillProgress);

            // Добавляем элементы на страницу
            parentElement.append(skillItem, skillLevel);

        });

    },


    // =====================================
    // Универсальный метод сортировки
    // =====================================

    sortList(type, parentElement) {

        // Если данные отсутствуют,
        // сортировку не выполняем
        if (this.data.length === 0 || this.isLoading) {
            return;
        }

        // Если выбран новый тип сортировки
        if (this.sortMode !== type) {

            this.data.sort(getComparer(type));

            this.sortMode = type;

        } else {

            // Повторное нажатие на ту же кнопку
            this.data.reverse();

        }

        // Перерисовываем список
        this.generateList(parentElement);

    }

};


// =========================================
// Функция сравнения объектов
// =========================================

function getComparer(prop) {

    return function(a, b) {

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
// Обработка нажатий на кнопки сортировки
// =========================================

sortBtnsBlock.addEventListener("click", (e) => {

    const target = e.target;

    // Проверяем, что нажата кнопка
    if (
        target.nodeName === "BUTTON" &&
        !target.disabled &&
        skills.data.length > 0 &&
        !skills.isLoading
    ) {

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

        // Убираем выделение со всех кнопок
        sortButtons.forEach((button) => {

            button.classList.remove("active");

        });

        // Выделяем выбранную кнопку
        target.classList.add("active");

    }

});


// =========================================
// Повторная загрузка данных
// =========================================

retryButton.addEventListener("click", () => {

    skills.getData(skillsUrl);

});


// =========================================
// Первоначальная загрузка данных
// =========================================

skills.getData(skillsUrl);


// =========================================
// Переключение светлой и тёмной темы
// =========================================

// Получаем чекбокс со страницы
const themeCheckbox = document.querySelector(".switch-checkbox");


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


// Обработчик события изменения чекбокса
themeCheckbox.addEventListener("change", () => {

    // Переключаем тему
    applyTheme();

    // Сохраняем выбранную тему
    try {

        localStorage.setItem(
            "theme",
            themeCheckbox.checked ? "light" : "dark"
        );

    } catch (error) {

        // Переключение работает даже в том случае,
        // если localStorage недоступен

    }

});


// =========================================
// Бургер-меню и крестик
// =========================================

// Получаем кнопку бургера
const burger = document.querySelector(".burger");

// Получаем главное меню
const mainNav = document.querySelector(".main-nav");

// Получаем все ссылки меню
const navLinks = mainNav.querySelectorAll(".main-nav__item");


// =========================================
// Функция закрытия меню
// =========================================

function closeMenu() {

    // Убираем класс active у бургера
    burger.classList.remove("active");

    // Убираем класс active у меню
    mainNav.classList.remove("active");

    // Обновляем состояние кнопки
    burger.setAttribute("aria-expanded", "false");

    // Изменяем название кнопки
    burger.setAttribute("aria-label", "Открыть меню");

}


// =========================================
// Открытие и закрытие меню
// =========================================

burger.addEventListener("click", () => {

    // Добавляем или удаляем класс active
    const isOpen = burger.classList.toggle("active");

    // Открываем или закрываем меню
    mainNav.classList.toggle("active", isOpen);

    // Обновляем состояние кнопки
    burger.setAttribute("aria-expanded", String(isOpen));

    // Изменяем название кнопки
    if (isOpen) {

        burger.setAttribute("aria-label", "Закрыть меню");

    } else {

        burger.setAttribute("aria-label", "Открыть меню");

    }

});


// =========================================
// Закрытие меню при выборе пункта
// =========================================

navLinks.forEach((link) => {

    link.addEventListener("click", () => {

        closeMenu();

    });

});


// =========================================
// Закрытие меню при нажатии вне него
// =========================================

document.addEventListener("click", (event) => {

    if (
        !mainNav.contains(event.target) &&
        !burger.contains(event.target)
    ) {

        closeMenu();

    }

});


// =========================================
// Закрытие меню при нажатии Escape
// =========================================

document.addEventListener("keydown", (event) => {

    if (
        event.key === "Escape" &&
        burger.classList.contains("active")
    ) {

        closeMenu();

        burger.focus();

    }

});


// =========================================
// Закрытие меню при увеличении экрана
// =========================================

window.addEventListener("resize", () => {

    if (window.innerWidth > 768) {

        closeMenu();

    }

});
