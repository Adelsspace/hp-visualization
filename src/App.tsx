import { useEffect, useMemo, useState } from "react";
import HouseChart from "./components/HouseChart";

type Character = {
  id?: string;
  name: string;
  house?: string | null;
  dateOfBirth?: string | null;
  yearOfBirth?: number | null;
  hogwartsStudent?: boolean;
};

const HOUSES = ["Gryffindor", "Slytherin", "Hufflepuff", "Ravenclaw"];
const NO_HOUSE_LABEL = "Без факультета";

function parseDateOfBirth(d?: string | null): Date | null {
  if (!d) return null;
  const digits = d
    .replace(/[^0-9]/g, " ")
    .trim()
    .split(/\s+/);
  if (digits.length === 1) {
    const y = Number(digits[0]);
    if (!isNaN(y)) return new Date(y, 0, 1);
  } else if (digits.length === 3) {
    const [a, b, c] = digits.map(Number);
    if (c > 31) {
      return new Date(c, a > 12 ? b - 1 : a - 1, a > 12 ? a - 1 : b - 1);
    } else {
      return new Date(c, b - 1, a);
    }
  }
  const parsed = Date.parse(d);
  return isNaN(parsed) ? null : new Date(parsed);
}

function getBestDob(c: Character): Date | null {
  const d = parseDateOfBirth(c.dateOfBirth ?? undefined);
  if (d) return d;
  if (c.yearOfBirth && !isNaN(c.yearOfBirth))
    return new Date(c.yearOfBirth, 0, 1);
  return null;
}

export default function App() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dataGeneratedAt, setDataGeneratedAt] = useState<Date | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch("https://hp-api.onrender.com/api/characters/students")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
      })
      .then((json) => {
        setCharacters(json);
      })
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const fromDate = from ? new Date(from) : null;
    const toDate = to ? new Date(to) : null;

    return characters.filter((c) => {
      if (!c.hogwartsStudent) return false;

      if (fromDate || toDate) {
        const dob = getBestDob(c);
        if (!dob) return false;
        if (fromDate && dob < fromDate) return false;
        if (toDate && dob > toDate) return false;
      }

      return true;
    });
  }, [characters, from, to]);

  const total = characters.length;
  const withHouse = characters.filter(
    (c) => !!c.house && HOUSES.includes(c.house!)
  ).length;
  const hogwartsTrue = characters.filter(
    (c) => c.hogwartsStudent === true
  ).length;
  const withDobOrYear = characters.filter((c) => getBestDob(c) !== null).length;

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    HOUSES.forEach((h) => map.set(h, 0));
    map.set(NO_HOUSE_LABEL, 0);

    filtered.forEach((c) => {
      const house =
        c.house && HOUSES.includes(c.house) ? c.house : NO_HOUSE_LABEL;
      map.set(house, (map.get(house) || 0) + 1);
    });

    return Array.from(map.keys()).map((h) => ({
      house: h,
      count: map.get(h) || 0,
    }));
  }, [filtered]);

  useEffect(() => {
    if (!characters.length) return;
    console.log({
      total,
      withHouse,
      hogwartsTrue,
      withDobOrYear,
      filteredCount: filtered.length,
    });
  }, [characters, filtered]);

  return (
    <div className="app">
      <header className="hero">
        <h1>Студенты по факультетам</h1>
        <p className="subtitle">
          Выберите диапазон дат рождения и нажмите <strong>Применить</strong>.
        </p>
      </header>

      <section className="controls">
        <label>
          С:
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </label>
        <label>
          По:
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </label>
        <button onClick={() => setDataGeneratedAt(new Date())}>
          Применить
        </button>
        <div className="info">
          <div>
            Загружено персонажей: <strong>{total}</strong>
          </div>
          <div>
            С указанным факультетом: <strong>{withHouse}</strong>
          </div>
          <div>
            Явно отмечены студентами: <strong>{hogwartsTrue}</strong>
          </div>
          <div>
            Есть дата рождения или год: <strong>{withDobOrYear}</strong>
          </div>
          <div>
            Студентов в диапазоне: <strong>{filtered.length}</strong>
          </div>
          {dataGeneratedAt && (
            <div>Последнее применение: {dataGeneratedAt.toLocaleString()}</div>
          )}
        </div>
      </section>

      <main>
        {loading && <div className="center">Загрузка персонажей…</div>}
        {error && <div className="center error">Ошибка: {error}</div>}
        {!loading && !error && (
          <>
            <HouseChart data={counts} />
            <section className="legend">
              <h3>Список студентов (отфильтрованные)</h3>
              <ul>
                {filtered.slice(0, 50).map((c, i) => (
                  <li key={c.id ?? i}>
                    <strong>{c.name}</strong> — {c.house ?? NO_HOUSE_LABEL} —{" "}
                    {c.dateOfBirth ?? c.yearOfBirth ?? "unknown"}
                  </li>
                ))}
                {filtered.length === 0 && (
                  <li>Нет студентов в выбранном диапазоне.</li>
                )}
              </ul>
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <small>Посмотрел(а) тестовое? Пришли ☀️ в ответ.</small>
      </footer>
    </div>
  );
}
