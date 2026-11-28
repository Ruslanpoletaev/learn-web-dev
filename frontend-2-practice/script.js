
const calendarGrid = document.querySelector(".calendar-grid");
const monthTitle = document.querySelector(".calendar-header h2");
const monthButtons = document.querySelectorAll(".month-buttons button");
const timeSlots = document.querySelectorAll(".time-slot");
const selectedInfo = document.querySelector(".selected-info strong");
const continueButton = document.querySelector(".continue-button");
const errorButton = document.querySelector(".error-button");

const today = new Date();
today.setHours(0, 0, 0, 0);

let currentMonth = today.getMonth();
let currentYear = today.getFullYear();

let selectedDate = new Date(today);
let selectedTime = document.querySelector(".time-slot.chosen")?.textContent.trim() || null;

const monthNames = [
    "Январь", "Февраль", "Март", "Апрель",
    "Май", "Июнь", "Июль", "Август",
    "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
];

const monthNamesGenitive = [
    "января", "февраля", "марта", "апреля",
    "мая", "июня", "июля", "августа",
    "сентября", "октября", "ноября", "декабря"
];

function isSameDate(date1, date2) {
    return date1.getFullYear() === date2.getFullYear() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getDate() === date2.getDate();
}

function formatDate(date) {
    if (!date) return "ВЫБЕРИТЕ ДАТУ";

    return `${date.getDate()} ${monthNamesGenitive[date.getMonth()]} ${date.getFullYear()}`;
}

function updateSelectedInfo() {
    if (!selectedDate) {
        selectedInfo.textContent = "ВЫБЕРИТЕ ДАТУ И ВРЕМЯ";
    } else if (!selectedTime) {
        selectedInfo.textContent = `${formatDate(selectedDate)} · ВЫБЕРИТЕ ВРЕМЯ`;
    } else {
        selectedInfo.textContent =
            `${formatDate(selectedDate)} · ${selectedTime}`;
    }

    continueButton.disabled = !selectedDate || !selectedTime;
}

function renderCalendar() {
    monthTitle.textContent = `${monthNames[currentMonth]} ${currentYear}`;

    calendarGrid.querySelectorAll(".day").forEach(day => day.remove());

    const firstDay = new Date(currentYear, currentMonth, 1);
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    let startDay = firstDay.getDay();
    startDay = startDay === 0 ? 6 : startDay - 1;

    const totalCells = Math.ceil((startDay + daysInMonth) / 7) * 7;

    for (let i = 0; i < totalCells; i++) {
        const dayNumber = i - startDay + 1;
        const dayElement = document.createElement("div");

        dayElement.classList.add("day");

        let date;

        if (dayNumber < 1) {
            date = new Date(currentYear, currentMonth, dayNumber);
            dayElement.textContent = date.getDate();
            dayElement.classList.add("muted", "disabled");
        } else if (dayNumber > daysInMonth) {
            date = new Date(currentYear, currentMonth, dayNumber);
            dayElement.textContent = date.getDate();
            dayElement.classList.add("muted", "disabled");
        } else {
            date = new Date(currentYear, currentMonth, dayNumber);
            dayElement.textContent = dayNumber;

            if (date < today) {
                dayElement.classList.add("disabled");
            } else {
                dayElement.addEventListener("click", () => {
                    selectedDate = new Date(date);
                    selectedTime = null;

                    timeSlots.forEach(slot => slot.classList.remove("chosen"));

                    renderCalendar();
                    updateSelectedInfo();
                });
            }

            if (isSameDate(date, today)) {
                dayElement.classList.add("today");
            }

            if (selectedDate && isSameDate(date, selectedDate)) {
                dayElement.classList.add("selected");
            }
        }

        calendarGrid.appendChild(dayElement);
    }
}

function changeMonth(direction) {
    currentMonth += direction;

    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }

    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }

    selectedDate = null;
    selectedTime = null;

    timeSlots.forEach(slot => slot.classList.remove("chosen"));

    renderCalendar();
    updateSelectedInfo();
}

monthButtons[0].addEventListener("click", () => changeMonth(-1));
monthButtons[1].addEventListener("click", () => changeMonth(1));

timeSlots.forEach(slot => {
    if (slot.classList.contains("busy")) {
        slot.disabled = true;
        return;
    }

    slot.addEventListener("click", () => {
        if (!selectedDate) {
            alert("Сначала выберите дату");
            return;
        }

        timeSlots.forEach(item => item.classList.remove("chosen"));

        slot.classList.add("chosen");
        selectedTime = slot.textContent.trim();

        updateSelectedInfo();
    });
});

continueButton.addEventListener("click", () => {
    if (!selectedDate || !selectedTime) return;

    alert(
        `Вы выбрали запись:\n${formatDate(selectedDate)}\nВремя: ${selectedTime}`
    );
});

errorButton.addEventListener("click", () => {
    alert("Это тестовая кнопка ошибки.");
});

renderCalendar();
updateSelectedInfo();
