import './App.css';
import { useEffect, useMemo, useState } from 'react';

const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatLabel = (dateKey) => {
  const date = new Date(dateKey);
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const previewText = (tasksForDate) => {
  if (!tasksForDate || tasksForDate.length === 0) return null;
  const firstTask = tasksForDate[0];
  return firstTask.length > 28 ? `${firstTask.slice(0, 28)}...` : firstTask;
};

function App() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(formatDateKey(new Date()));
  const [tasks, setTasks] = useState({});
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('calendarTasks');
    if (saved) {
      setTasks(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('calendarTasks', JSON.stringify(tasks));
  }, [tasks]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const monthName = currentMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthDays = useMemo(() => {
    const days = [];
    for (let i = 1; i <= daysInMonth; i += 1) {
      days.push({
        date: new Date(year, month, i),
        key: formatDateKey(new Date(year, month, i)),
      });
    }
    return days;
  }, [year, month, daysInMonth]);

  const taskList = tasks[selectedDate] || [];

  const addTask = () => {
    const trimmed = newTask.trim();
    if (!trimmed) return;
    setTasks((prev) => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), trimmed],
    }));
    setNewTask('');
  };

  const removeTask = (index) => {
    setTasks((prev) => {
      const updated = [...(prev[selectedDate] || [])];
      updated.splice(index, 1);
      return {
        ...prev,
        [selectedDate]: updated,
      };
    });
  };

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const selectDate = (dateKey) => {
    setSelectedDate(dateKey);
  };

  return (
    <div className="App calendar-app">
      <header className="calendar-header">
        <h1>Calendar Planner</h1>
        <p>Open any day to add tasks or things to do.</p>
      </header>

      <section className="calendar-controls">
        <button className="nav-button" onClick={goToPreviousMonth}>
          ← Prev
        </button>
        <div className="month-label">{monthName}</div>
        <button className="nav-button" onClick={goToNextMonth}>
          Next →
        </button>
      </section>

      <section className="calendar-grid-wrapper">
        <div className="day-names">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="day-name">
              {day}
            </div>
          ))}
        </div>

        <div className="calendar-grid">
          {Array.from({ length: firstDayIndex }).map((_, index) => (
            <div key={`blank-${index}`} className="day-cell empty" />
          ))}

          {monthDays.map(({ date, key }) => {
            const isSelected = key === selectedDate;
            const count = tasks[key]?.length || 0;
            const preview = previewText(tasks[key]);
            return (
              <button
                type="button"
                key={key}
                className={`day-cell date-cell ${isSelected ? 'selected' : ''}`}
                onClick={() => selectDate(key)}
              >
                <span className="date-number">{date.getDate()}</span>
                {count > 0 && <span className="task-count">{count}</span>}
                {preview && <span className="task-preview">{preview}</span>}
              </button>
            );
          })}
        </div>
      </section>

      <section className="all-dates-list">
        <h2>All dates this month</h2>
        <div className="dates-pill-list">
          {monthDays.map(({ key, date }) => (
            <button
              type="button"
              key={key}
              className={`date-pill ${key === selectedDate ? 'active' : ''}`}
              onClick={() => selectDate(key)}
            >
              {date.getDate()}
            </button>
          ))}
        </div>
      </section>

      <section className="task-panel">
        <div className="task-panel-header">
          <h2>{formatLabel(selectedDate)}</h2>
          <div className="task-summary">
            {taskList.length === 0 ? 'No tasks yet' : `${taskList.length} task${taskList.length === 1 ? '' : 's'}`}
          </div>
        </div>

        <div className="task-input-row">
          <input
            type="text"
            value={newTask}
            placeholder="Add a task for this day"
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') addTask();
            }}
          />
          <button type="button" onClick={addTask} className="add-task-button">
            Add
          </button>
        </div>

        <div className="task-list">
          {taskList.map((task, index) => (
            <div key={`${task}-${index}`} className="task-item">
              <span>{task}</span>
              <button type="button" className="delete-task" onClick={() => removeTask(index)}>
                ×
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default App;
