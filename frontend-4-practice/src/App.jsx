import { useEffect, useRef, useState } from "react";
import { fetchToday, fetchSlots } from "./api";

// Названия месяцев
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

const WEEKDAYS = [
  "ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"
];

const DAYS_OF_WEEK = [
  "воскресенье", "понедельник", "вторник",
  "среда", "четверг", "пятница", "суббота"
];

// Сравнение двух дат
function compareDates(first, second) {
  const firstValue = new Date(
    first.year, first.month, first.day
  ).getTime();

  const secondValue = new Date(
    second.year, second.month, second.day
  ).getTime();

  return firstValue - secondValue;
}

// Проверка, что дата не раньше сегодняшней
function isDateSelectable(date, today) {
  return compareDates(date, today) >= 0;
}

// Формирование даты в формате для отображения
function formatSelectedDate(date) {
  if (!date) return "Дата не выбрана";

  const jsDate = new Date(
    date.year, date.month, date.day
  );

  return (
    `${DAYS_OF_WEEK[jsDate.getDay()]}, ` +
    `${date.day} ${MONTHS_GENITIVE[date.month]} ${date.year}`
  );
}

// Формирование календарной сетки
function buildCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Неделя начинается с понедельника
  const offset = (firstDay.getDay() + 6) % 7;

  const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(year, month, index - offset + 1);

    return {
      date,
      day: date.getDate(),
      month: date.getMonth(),
      year: date.getFullYear(),
      inCurrentMonth: date.getMonth() === month
    };
  });
}

// Шапка страницы
function Header() {
  return (
    <header className="header">
      <div className="header-logo">ROYAL BARBERS</div>
      <div className="header-subtitle">BARBERSHOP</div>
    </header>
  );
}

// Индикатор этапов
function Progress() {
  const steps = [
    "Услуга",
    "Барбер",
    "Дата и время",
    "Контакты",
    "Готово"
  ];

  return (
    <div className="progress">
      {steps.map((step, index) => (
        <div
          className={`progress-step ${index === 2 ? "active" : ""}`}
          key={step}
        >
          <div className="progress-number">{index + 1}</div>
          <span>{step}</span>
        </div>
      ))}
    </div>
  );
}

// Календарь
function Calendar({
  today,
  viewDate,
  selectedDate,
  onDayClick,
  onMonthChange
}) {
  const calendarDays = buildCalendarGrid(
    viewDate.year,
    viewDate.month
  );

  const isPreviousDisabled =
    viewDate.year === today.year &&
    viewDate.month === today.month;

  return (
    <section className="calendar-card">
      <div className="card-title">ВЫБЕРИТЕ ДАТУ</div>

      <div className="calendar-navigation">
        <button
          className="month-arrow"
          type="button"
          disabled={isPreviousDisabled}
          onClick={() => onMonthChange(-1)}
        >
          &#8249;
        </button>

        <div className="month-title">
          {MONTHS_NOMINATIVE[viewDate.month]} {viewDate.year}
        </div>

        <button
          className="month-arrow"
          type="button"
          onClick={() => onMonthChange(1)}
        >
          &#8250;
        </button>
      </div>

      <div className="calendar-grid">
        {WEEKDAYS.map((day) => (
          <div className="weekday" key={day}>
            {day}
          </div>
        ))}

        {calendarDays.map((item) => {
          const date = {
            day: item.day,
            month: item.month,
            year: item.year
          };

          const isToday = compareDates(date, today) === 0;

          const isSelected =
            selectedDate &&
            compareDates(date, selectedDate) === 0;

          const isDisabled =
            !item.inCurrentMonth ||
            !isDateSelectable(date, today);

          const className = [
            "day",
            !item.inCurrentMonth ? "muted" : "",
            isDisabled ? "disabled" : "",
            isToday ? "today" : "",
            isSelected ? "selected" : ""
          ].filter(Boolean).join(" ");

          return (
            <button
              type="button"
              key={`${item.year}-${item.month}-${item.day}`}
              className={className}
              disabled={isDisabled}
              onClick={() => onDayClick(date)}
            >
              {item.day}
            </button>
          );
        })}
      </div>

      <div className="calendar-legend">
        <span><i className="legend-today"></i> Сегодня</span>
        <span><i className="legend-selected"></i> Выбрано</span>
      </div>
    </section>
  );
}

// Слоты времени
function TimeSlots({
  selectedDate,
  selectedTime,
  slots,
  loading,
  error,
  onTimeClick
}) {
  return (
    <section className="time-card">
      <div className="card-title">ВЫБЕРИТЕ ВРЕМЯ</div>

      {!selectedDate && (
        <div className="slots-message">
          Сначала выберите дату
        </div>
      )}

      {selectedDate && loading && (
        <div className="slots-message">
          Загрузка слотов…
        </div>
      )}

      {selectedDate && error && (
        <div className="error-message">
          Ошибка загрузки слотов: {error}
        </div>
      )}

      {selectedDate && !loading && !error && (
        <div className="time-grid">
          {slots.map((slot) => (
            <button
              type="button"
              key={slot.time}
              className={[
                "time-slot",
                !slot.available ? "busy" : "",
                selectedTime === slot.time ? "chosen" : ""
              ].filter(Boolean).join(" ")}
              disabled={!slot.available}
              onClick={() => onTimeClick(slot.time)}
            >
              {slot.time}
            </button>
          ))}

          {slots.length === 0 && (
            <div className="slots-message">
              Нет доступного времени
            </div>
          )}
        </div>
      )}

      <div className="time-legend">
        <span><i className="legend-free"></i> Свободно</span>
        <span><i className="legend-busy"></i> Занято</span>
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
  return (
    <footer className="footer">
      <div className="selected-info">
        <div className="selected-label">ВАША ЗАПИСЬ</div>

        <div className="selected-value">
          {selectedDate
            ? formatSelectedDate(selectedDate)
            : "Дата не выбрана"}
        </div>

        <div className="selected-time">
          {selectedTime || "Время не выбрано"}
        </div>
      </div>

      <div className="footer-buttons">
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
      </div>
    </footer>
  );
}

// Корневой компонент
function App() {
  // Данные о сегодняшней дате
  const [today, setToday] = useState(null);
  const [todayLoading, setTodayLoading] = useState(true);
  const [todayError, setTodayError] = useState(null);

  // Состояние календаря
  const [viewDate, setViewDate] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  // Состояние загрузки слотов
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState(null);

  // Номер последнего запроса слотов
  const requestId = useRef(0);

  // 1. Получаем сегодняшнюю дату с сервера
  useEffect(() => {
    let active = true;

    async function loadToday() {
      try {
        setTodayLoading(true);
        setTodayError(null);

        const data = await fetchToday();

        if (!active) return;

        setToday(data);

        setViewDate({
          month: data.month,
          year: data.year
        });

        // После установки даты загрузку слотов выполнит
        // следующий useEffect.
        setSelectedDate({
          day: data.day,
          month: data.month,
          year: data.year
        });
      } catch (error) {
        if (!active) return;
        setTodayError(error.message);
      } finally {
        if (active) {
          setTodayLoading(false);
        }
      }
    }

    loadToday();

    return () => {
      active = false;
    };
  }, []);

  // 2. Получаем слоты при первой загрузке и смене даты
  useEffect(() => {
    if (!selectedDate) return;

    let active = true;
    const currentRequestId = ++requestId.current;

    async function loadSlots() {
      try {
        setSlotsLoading(true);
        setSlotsError(null);
        setSlots([]);
        setSelectedTime(null);

        const data = await fetchSlots(selectedDate);

        // Игнорируем устаревшие ответы
        if (!active || currentRequestId !== requestId.current) {
          return;
        }

        // Проверяем, что сервер вернул слоты именно для выбранной даты
        if (
          data.date.day !== selectedDate.day ||
          data.date.month !== selectedDate.month ||
          data.date.year !== selectedDate.year
        ) {
          setSlotsError("Получены данные для другой даты");
          return;
        }

        setSlots(data.slots);
      } catch (error) {
        if (!active || currentRequestId !== requestId.current) {
          return;
        }

        setSlotsError(error.message);
      } finally {
        if (active && currentRequestId === requestId.current) {
          setSlotsLoading(false);
        }
      }
    }

    loadSlots();

    return () => {
      active = false;
    };
  }, [selectedDate]);

  // Переключение месяца
  function handleMonthChange(direction) {
    setViewDate((current) => {
      const newDate = new Date(
        current.year,
        current.month + direction,
        1
      );

      return {
        month: newDate.getMonth(),
        year: newDate.getFullYear()
      };
    });

    setSelectedDate(null);
    setSelectedTime(null);
    setSlots([]);
    setSlotsError(null);
  }

  // Выбор дня
  function handleDayClick(date) {
    setSelectedDate(date);
    setSelectedTime(null);
  }

  // Выбор времени
  function handleTimeClick(time) {
    setSelectedTime(time);
  }

  // Продолжение записи
  function handleContinue() {
    if (!selectedDate || !selectedTime) return;

    alert(
      `Вы выбрали:\n${formatSelectedDate(selectedDate)}\nВремя: ${selectedTime}`
    );
  }

  // Проверка ошибки
  function handleError() {
    alert("Проверка обработки ошибки");
  }

  // Пока загружается сегодняшняя дата
  if (todayLoading) {
    return (
      <div className="loading-page">
        <div className="loading-text">Загрузка…</div>
      </div>
    );
  }

  // Если не удалось получить сегодняшнюю дату
  if (todayError) {
    return (
      <div className="loading-page">
        <div className="error-message">
          Не удалось загрузить календарь: {todayError}
        </div>
      </div>
    );
  }

  // Основная страница
  return (
    <div className="page">
      <Header />
      <Progress />

      <main className="main">
        <div className="heading">
          <h1>ВЫБЕРИТЕ ДАТУ И ВРЕМЯ</h1>
          <p>Выберите удобное время для посещения</p>
        </div>

        <div className="booking-content">
          <Calendar
            today={today}
            viewDate={viewDate}
            selectedDate={selectedDate}
            onDayClick={handleDayClick}
            onMonthChange={handleMonthChange}
          />

          <TimeSlots
            selectedDate={selectedDate}
            selectedTime={selectedTime}
            slots={slots}
            loading={slotsLoading}
            error={slotsError}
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
    </div>
  );
}

export default App;