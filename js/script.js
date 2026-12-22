const skillList = document.querySelector(".skill-list");
const sortButtonsContainer = document.querySelector(".skills-sort");
const sortButtons = sortButtonsContainer.querySelectorAll(".sort-btn");
const skillsLoading = document.querySelector(".skills-loading");
const skillsError = document.querySelector(".skills-error");
const retryButton = document.querySelector(".retry-btn");
const skillsDataUrl = "db/skills.json";

/* Загрузка, генерация и сортировка навыков */

const skills = {
    data: [],
    sortMode: null,
    isLoading: false,

    getData(url) {
        if (this.isLoading) {
            return;
        }

        this.isLoading = true;
        this.data = [];
        this.sortMode = null;

        skillList.innerHTML = "";
        skillsLoading.hidden = false;
        skillsError.hidden = true;
        retryButton.disabled = true;

        sortButtons.forEach((button) => {
            button.disabled = true;
            button.classList.remove("active");
        });

        return fetch(url)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(
                        `Ошибка HTTP: ${response.status}`
                    );
                }

                return response.json();
            })

            .then((data) => {
                if (!Array.isArray(data) || data.length === 0) {
                    throw new Error("Некорректный список навыков");
                }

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

                this.data = data;
                this.generateList(skillList);

                sortButtons.forEach((button) => {
                    button.disabled = false;
                });
            })

            .catch((error) => {
                console.error(
                    "Не удалось загрузить навыки:",
                    error.message
                );

                this.data = [];
                skillList.innerHTML = "";
                skillsError.hidden = false;

                sortButtons.forEach((button) => {
                    button.disabled = true;
                });
            })

            .finally(() => {
                skillsLoading.hidden = true;
                retryButton.disabled = false;
                this.isLoading = false;
            });
    },

    generateList(parentElement) {
        parentElement.innerHTML = "";

        this.data.forEach((skill) => {
            const skillItem = document.createElement("dt");

            skillItem.classList.add("skill-item");
            skillItem.textContent = skill.name;
            skillItem.style.backgroundImage =
                `url("img/${skill.icon}")`;

            const skillLevel = document.createElement("dd");

            skillLevel.classList.add("skill-level");

            const skillProgress = document.createElement("div");

            skillProgress.style.width = `${skill.level}%`;
            skillProgress.textContent = `${skill.level}%`;

            skillLevel.append(skillProgress);
            parentElement.append(skillItem, skillLevel);
        });
    },

    sortList(type, parentElement) {
        if (this.data.length === 0 || this.isLoading) {
            return;
        }

        if (this.sortMode !== type) {
            this.data.sort(getComparer(type));
            this.sortMode = type;

            if (type === "name") {
                console.log("Отсортировали данные по имени");
            } else {
                console.log("Отсортировали данные по уровню");
            }

        } else {
            this.data.reverse();

            console.log("Инвертировали порядок сортировки");
        }

        this.generateList(parentElement);
    }
};

function getComparer(property) {
    return function(firstSkill, secondSkill) {
        if (firstSkill[property] < secondSkill[property]) {
            return -1;
        }

        if (firstSkill[property] > secondSkill[property]) {
            return 1;
        }

        return 0;
    };
}

/* Обработчики событий сортировки */

sortButtonsContainer.addEventListener("click", (event) => {
    const target = event.target;

    if (
        target.nodeName !== "BUTTON" ||
        target.disabled ||
        skills.isLoading ||
        skills.data.length === 0
    ) {
        return;
    }

    switch (target.dataset.type) {
        case "name":
            skills.sortList("name", skillList);
            break;

        case "level":
            skills.sortList("level", skillList);
            break;

        default:
            console.log("Неизвестная кнопка");
            return;
    }

    sortButtons.forEach((button) => {
        button.classList.remove("active");
    });

    target.classList.add("active");
});

retryButton.addEventListener("click", () => {
    skills.getData(skillsDataUrl);
});

skills.getData(skillsDataUrl);

/* Переключение цветовой темы */

const themeCheckbox = document.querySelector(".switch-checkbox");

try {
    themeCheckbox.checked =
        localStorage.getItem("theme") === "light";
} catch (error) {
    themeCheckbox.checked = false;
}

function applyTheme() {
    document.body.classList.toggle(
        "dark-theme",
        !themeCheckbox.checked
    );
}

applyTheme();

themeCheckbox.addEventListener("change", () => {
    applyTheme();

    try {
        localStorage.setItem(
            "theme",
            themeCheckbox.checked ? "light" : "dark"
        );
    } catch (error) {
        console.warn(
            "Не удалось сохранить выбранную тему:",
            error.message
        );
    }
});