
import { useState } from "react";

// Месяцы
const MONTHS_NOMINATIVE = [
  "Январь", "Февраль", "Март", "Апрель",
  "Май", "Июнь", "Июль", "Август",
  "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
];

const MONTHS_GENITIVE = [
  "января", "февраля", "марта", "апреля",
  "мая", "июня", "июля", "августа",
  "сентября", "октября", "ноября", "декабря"
];

const DAYS_OF_WEEK = [
  "воскресенье", "понедельник", "вторник",
  "среда", "четверг", "пятница", "суббота"
];

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

// Сегодняшняя дата
const TODAY = new Date();
TODAY.setHours(0, 0, 0, 0);

// Сравнение двух дат
function compareDates(date1, date2) {
  const first = new Date(
    date1.getFullYear(),
    date1.getMonth(),
    date1.getDate()
  );

  const second = new Date(
    date2.getFullYear(),
    date2.getMonth(),
    date2.getDate()
  );

  if (first < second) return -1;
  if (first > second) return 1;

  return 0;
}

// Проверка доступности даты
function isDateSelectable(day, month, year, today) {
  const date = new Date(year, month, day);

  return compareDates(date, today) >= 0;
}

// Построение календарной сетки
function buildCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let startDay = firstDay.getDay();

  // Начало недели — понедельник
  startDay = startDay === 0 ? 6 : startDay - 1;

  const totalCells = Math.ceil(
    (startDay + daysInMonth) / 7
  ) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(
      year,
      month,
      index - startDay + 1
    );

    return {
      date,
      day: date.getDate(),
      isCurrentMonth: date.getMonth() === month
    };
  });
}

// Форматирование выбранной даты
function formatSelectedDate(date) {
  if (!date) return "ВЫБЕРИТЕ ДАТУ И ВРЕМЯ";

  return (
    `${DAYS_OF_WEEK[date.getDay()]}, ` +
    `${date.getDate()} ` +
    `${MONTHS_GENITIVE[date.getMonth()]} ` +
    `${date.getFullYear()}`
  );
}

// Исходный список времени
function createSlotsForDate() {
  return [
    { time: "10:00", busy: false },
    { time: "11:00", busy: true },
    { time: "12:00", busy: false },
    { time: "13:00", busy: true },
    { time: "14:00", busy: false },
    { time: "15:00", busy: false },
    { time: "16:00", busy: false },
    { time: "17:00", busy: false }
  ];
}

// Шапка сайта
function Header() {
  return (
    <header className="header">
      <a href="#" className="logo">
        ROYAL BARBERS
      </a>

      <nav className="navigation">
        <a href="#">УСЛУГИ</a>
        <a href="#">МАСТЕРА</a>
        <a href="#">ОТЗЫВЫ</a>
        <a href="#">КОНТАКТЫ</a>
        <a href="#">ЗАПИСАТЬСЯ</a>
      </nav>
    </header>
  );
}

// Индикатор этапов записи
function Progress() {
  return (
    <section className="progress">
      <div className="progress-step completed">1</div>
      <div className="progress-line"></div>

      <div className="progress-step completed">2</div>
      <div className="progress-line"></div>

      <div className="progress-step active">3</div>
      <div className="progress-line"></div>

      <div className="progress-step">4</div>
      <div className="progress-line"></div>

      <div className="progress-step">5</div>
    </section>
  );
}

// Календарь
function Calendar({
  currentMonth,
  currentYear,
  selectedDay,
  onDayClick,
  onMonthChange
}) {
  const calendarDays = buildCalendarGrid(
    currentYear,
    currentMonth
  );

  return (
    <section className="calendar-card">
      <div className="calendar-header">
        <h2>
          {MONTHS_NOMINATIVE[currentMonth]} {currentYear}
        </h2>

        <div className="month-buttons">
          <button
            type="button"
            onClick={() => onMonthChange(-1)}
            aria-label="Предыдущий месяц"
          >
            ‹
          </button>

          <button
            type="button"
            onClick={() => onMonthChange(1)}
            aria-label="Следующий месяц"
          >
            ›
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {WEEKDAYS.map((day) => (
          <div className="weekday" key={day}>
            {day}
          </div>
        ))}

        {calendarDays.map((item, index) => {
          const selectable =
            item.isCurrentMonth &&
            isDateSelectable(
              item.day,
              currentMonth,
              currentYear,
              TODAY
            );

          const isSelected =
            item.isCurrentMonth &&
            selectedDay === item.day;

          const isToday =
            item.isCurrentMonth &&
            item.day === TODAY.getDate() &&
            currentMonth === TODAY.getMonth() &&
            currentYear === TODAY.getFullYear();

          const className = [
            "day",
            !item.isCurrentMonth && "muted",
            !selectable && "disabled",
            isSelected && "selected",
            isToday && "today"
          ].filter(Boolean).join(" ");

          return (
            <button
              type="button"
              key={index}
              className={className}
              disabled={!selectable}
              onClick={() => onDayClick(item.day)}
            >
              {item.day}
            </button>
          );
        })}
      </div>
    </section>
  );
}

// Выбор времени
function TimeSlots({
  slots,
  selectedTime,
  onTimeClick
}) {
  return (
    <section className="time-card">
      <h2>Доступное время</h2>

      <div className="time-grid">
        {slots.map((slot) => (
          <button
            type="button"
            key={slot.time}
            disabled={slot.busy}
            className={[
              "time-slot",
              slot.busy && "busy",
              selectedTime === slot.time && "chosen"
            ].filter(Boolean).join(" ")}
            onClick={() => onTimeClick(slot.time)}
          >
            {slot.time}

            {slot.busy && <span>Занято</span>}
          </button>
        ))}
      </div>
    </section>
  );
}

// Нижняя панель
function Footer({
  selectedDate,
  selectedTime,
  onContinue,
  onError
}) {
  let info = "ВЫБЕРИТЕ ДАТУ И ВРЕМЯ";

  if (selectedDate && !selectedTime) {
    info = `${formatSelectedDate(selectedDate)} · ВЫБЕРИТЕ ВРЕМЯ`;
  }

  if (selectedDate && selectedTime) {
    info = `${formatSelectedDate(selectedDate)} · ${selectedTime}`;
  }

  return (
    <footer className="footer">
      <div className="selected-info">
        <span>ВЫБРАННОЕ ВРЕМЯ</span>
        <strong>{info}</strong>
      </div>

      <button
        type="button"
        className="error-button"
        onClick={onError}
      >
        ОШИБКА
      </button>

      <button
        type="button"
        className="continue-button"
        disabled={!selectedDate || !selectedTime}
        onClick={onContinue}
      >
        ПРОДОЛЖИТЬ
      </button>
    </footer>
  );
}

// Главный компонент приложения
function App() {
  const [currentMonth, setCurrentMonth] = useState(
    TODAY.getMonth()
  );

  const [currentYear, setCurrentYear] = useState(
    TODAY.getFullYear()
  );

  const [selectedDay, setSelectedDay] = useState(
    TODAY.getDate()
  );

  const [selectedTime, setSelectedTime] = useState("14:00");

  const [slots, setSlots] = useState(
    () => createSlotsForDate()
  );

  const selectedDate = selectedDay
    ? new Date(currentYear, currentMonth, selectedDay)
    : null;

  // Выбор даты
  function handleDayClick(day) {
    setSelectedDay(day);
    setSelectedTime(null);
    setSlots(createSlotsForDate());
  }

  // Переключение месяца
  function handleMonthChange(direction) {
    let newMonth = currentMonth + direction;
    let newYear = currentYear;

    if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    }

    if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    }

    setCurrentMonth(newMonth);
    setCurrentYear(newYear);

    setSelectedDay(null);
    setSelectedTime(null);
    setSlots([]);
  }

  // Выбор времени
  function handleTimeClick(time) {
    if (!selectedDate) {
      alert("Сначала выберите дату");
      return;
    }

    setSelectedTime(time);
  }

  // Продолжение записи
  function handleContinue() {
    if (!selectedDate || !selectedTime) return;

    alert(
      `Вы выбрали запись:\n${formatSelectedDate(selectedDate)}\nВремя: ${selectedTime}`
    );
  }

  // Тестовая кнопка ошибки
  function handleError() {
    alert("Это тестовая кнопка ошибки.");
  }

  return (
    <>
      <Header />

      <Progress />

      <main className="main">
        <div className="heading">
          <span className="heading-decoration"></span>
          <h1>ВЫБОР ДАТЫ И ВРЕМЕНИ</h1>
        </div>

        <p className="subtitle">
          ВЫБЕРИТЕ УДОБНУЮ ДАТУ И ВРЕМЯ ДЛЯ ПОСЕЩЕНИЯ БАРБЕРШОПА
        </p>

        <div className="booking-content">
          <Calendar
            currentMonth={currentMonth}
            currentYear={currentYear}
            selectedDay={selectedDay}
            onDayClick={handleDayClick}
            onMonthChange={handleMonthChange}
          />

          <TimeSlots
            slots={slots}
            selectedTime={selectedTime}
            onTimeClick={handleTimeClick}
          />
        </div>
      </main>

      <Footer
        selectedDate={selectedDate}
        selectedTime={selectedTime}
        onContinue={handleContinue}
        onError={handleError}
      />
    </>
  );
}

export default App;
