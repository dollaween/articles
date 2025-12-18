# Запросы на сервер из React

Эта тема кажется простой только на первый взгляд. На практике именно здесь чаще всего появляются баги, утечки состояния, странные гонки запросов и «мистические» ошибки, которые сложно отлаживать.

В этом материале мы **системно** разберём, как правильно работать с HTTP‑запросами в React‑приложении, какие проблемы возникают почти всегда и как их решать осознанно.

> Предполагается, что вы уже уверенно знаете React, хуки и JavaScript.

Во всех примерах будем использовать API:
```
https://jsonplaceholder.typicode.com/users
```

---

## 1. Почему запрос — это сайд‑эффект

React‑компонент **не должен** напрямую выполнять асинхронные действия во время рендера.

Запрос на сервер:
- обращается к внешнему миру
- занимает неопределённое время
- может завершиться ошибкой

Это классический **side effect**, а значит:

> 🔹 Любые HTTP‑запросы в React выполняются **внутри `useEffect`**.

Это фундаментальное правило, от которого дальше строится вся архитектура.

---

## 2. Самый минимальный рабочий пример

Начнём с предельно простого варианта — только получение данных.

```jsx
import { useEffect, useState } from 'react';

export function Users() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch('https://jsonplaceholder.typicode.com/users')
      .then((res) => res.json())
      .then((data) => setUsers(data));
  }, []);

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

Что здесь происходит:
- `useEffect` с пустым массивом зависимостей запускается **один раз после первого рендера**
- отправляется HTTP‑запрос
- после получения ответа данные сохраняются в state
- изменение state вызывает повторный рендер

Работает? Да.
Готово к реальному проекту? ❌ Нет.

---

## 3. Проблемы минимального примера

В этом коде скрыто сразу несколько архитектурных проблем:

1. ❌ Нет состояния загрузки (`loading`)
2. ❌ Нет обработки ошибок
3. ❌ Нет отмены запроса при размонтировании
4. ❌ `fetch` жёстко зашит в компонент
5. ❌ UI и побочные эффекты перемешаны
6. ❌ Возможны race condition

В реальном приложении **каждый** из этих пунктов обязательно выстрелит.

Дальше будем исправлять их по шагам.

---

## 4. Loading — обязательное состояние

Пользователь должен понимать, что приложение **что‑то делает**, а не «зависло».

Минимально корректный набор состояний:
- данные
- загрузка

```jsx
import { useEffect, useState } from 'react';

export function Users() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('https://jsonplaceholder.typicode.com/users')
      .then((res) => res.json())
      .then((data) => setUsers(data))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <p>Данные загружаются...</p>;
  }

  if (users.length === 0) {
    return <p>Пользователи не найдены</p>;
  }

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

Важно понимать:
- `loading` — это **не UI‑деталь**, а состояние бизнес‑логики
- почти любой запрос в UI требует `loading`

---

## 5. Обработка ошибок

`fetch` **не считает ошибкой** ответы со статусами `404` или `500`.

Поэтому проверка `res.ok` — обязательна.

```jsx
import { useEffect, useState } from 'react';

export function Users() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('https://jsonplaceholder.typicode.com/users')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Ошибка загрузки пользователей');
        }
        return res.json();
      })
      .then((data) => setUsers(data))
      .catch((err) => {
        setError(err.message || 'Неизвестная ошибка');
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <p>Данные загружаются...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

Теперь компонент:
- не падает
- сообщает пользователю, что именно пошло не так

---

## 6. Проблема размонтирования компонента

Асинхронный запрос может завершиться **после того**, как компонент уже удалён.

В этом случае React покажет предупреждение:
```
Warning: Can't perform a React state update on an unmounted component
```

Это не просто warning — это симптом неправильной логики.

### Решение: AbortController

```jsx
useEffect(() => {
  const controller = new AbortController();

  fetch('https://jsonplaceholder.typicode.com/users', {
    signal: controller.signal,
  })
    .then((res) => {
      if (!res.ok) throw new Error('Ошибка загрузки пользователей');
      return res.json();
    })
    .then(setUsers)
    .catch((err) => {
      if (err.name === 'AbortError') return;
      setError(err.message);
    })
    .finally(() => setIsLoading(false));

  return () => {
    controller.abort();
  };
}, []);
```

Теперь:
- запрос отменяется при unmount
- нет утечек
- нет гонок

---

## 7. Выносим запрос из компонента

Компонент **не должен знать**, как именно происходит запрос.

Почему:
- код нельзя переиспользовать
- сложно тестировать
- невозможно централизованно обрабатывать ошибки

### Выносим API‑функцию

```js
// api/getUsers.js
export function getUsers(signal) {
  return fetch('https://jsonplaceholder.typicode.com/users', { signal })
    .then((res) => {
      if (!res.ok) {
        throw new Error('Ошибка загрузки пользователей');
      }
      return res.json();
    });
}
```

---

## 8. Retry — повторный запрос

Ошибки бывают временными.
Пользователь должен иметь возможность **повторить попытку**.

```jsx
import { useEffect, useState } from 'react';
import { getUsers } from './api/getUsers';

export function Users() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setIsLoading(true);
    setError(null);

    getUsers(controller.signal)
      .then(setUsers)
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message);
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, [retryKey]);

  if (isLoading) return <p>Загрузка...</p>;

  if (error) {
    return (
      <div>
        <p>{error}</p>
        <button onClick={() => setRetryKey((k) => k + 1)}>
          Повторить
        </button>
      </div>
    );
  }

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

Ключевая идея:
- `retryKey` меняется → `useEffect` перезапускается
- предыдущий запрос отменяется

---

## 9. Итоговая модель мышления

При любом запросе из React‑компонента задавайте себе вопросы:

- Где loading?
- Где error?
- Что будет при unmount?
- Можно ли переиспользовать этот код?
- Что будет при повторном запросе?

Если на какой‑то вопрос нет ответа — архитектура неполная.

---

## 10. Что дальше

Этот подход — **база**.

Дальнейшие шаги развития темы:
- кастомные хуки (`useUsers`)
- централизованный API‑слой
- отмена предыдущих запросов при изменении параметров
- кеширование данных
- библиотеки (React Query / TanStack Query)

Но без понимания этой базы любые библиотеки превращаются в магию.

---

🔹 **Вывод:**
Запросы в React — это не просто `fetch`, а управляемая система состояний, эффектов и жизненного цикла.

