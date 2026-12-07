-- Horizon — PostgreSQL schema
-- Frontend (localStorage) mantiqining backend uchun umumlashtirilgani.

CREATE EXTENSION IF NOT EXISTS pgcrypto;  -- gen_random_uuid() uchun (PG 13+ da shart emas)

-- ---------------------------------------------------------------
-- Foydalanuvchilar
-- Hozir frontendda login yo'q. Sayt ko'p foydalanuvchili bo'lsa kerak
-- bo'ladi, shuning uchun hamma jadval user_id bilan bog'langan.
-- ---------------------------------------------------------------
CREATE TABLE users (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email         varchar(255) NOT NULL UNIQUE,
    password_hash text         NOT NULL,
    created_at    timestamptz  NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------
-- Rejalar (Rejalar sahifasi)
-- Frontend: startYear + startMonth + months
-- Backend:  start_date (oyning 1-kuni) + months, end_date ni backend hisoblaydi
--           (start_date + months oy - 1 kun). end_date "bu kun qaysi rejaga
--           tushadi" so'rovini tezlashtirish uchun saqlanadi.
-- ---------------------------------------------------------------
CREATE TABLE plans (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    uuid         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name       varchar(60)  NOT NULL,
    start_date date         NOT NULL,
    months     smallint     NOT NULL,
    end_date   date         NOT NULL,
    created_at timestamptz  NOT NULL DEFAULT now(),
    updated_at timestamptz  NOT NULL DEFAULT now(),

    CONSTRAINT plans_start_is_first_day CHECK (EXTRACT(DAY FROM start_date) = 1),
    CONSTRAINT plans_months_range       CHECK (months BETWEEN 1 AND 24),
    CONSTRAINT plans_end_after_start    CHECK (end_date >= start_date)
);

CREATE INDEX plans_user_range_idx ON plans (user_id, start_date, end_date);

-- ---------------------------------------------------------------
-- Umumiy to-do (reja ichidagi "har kuni qilinadigan ishlar")
-- Reja muddatidagi har bir kunda default chiqadi.
-- ---------------------------------------------------------------
CREATE TABLE plan_routines (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id     uuid         NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
    title       varchar(200) NOT NULL,
    remind_time time,                       -- ixtiyoriy (NULL = vaqtsiz)
    created_at  timestamptz  NOT NULL DEFAULT now()
);

CREATE INDEX plan_routines_plan_idx ON plan_routines (plan_id);

-- ---------------------------------------------------------------
-- Umumiy to-do ning kunlik bajarilishi
-- Qator bor = o'sha kuni bajarilgan. Belgini olib tashlasangiz qator o'chadi.
-- ---------------------------------------------------------------
CREATE TABLE routine_completions (
    routine_id   uuid        NOT NULL REFERENCES plan_routines(id) ON DELETE CASCADE,
    day          date        NOT NULL,
    completed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (routine_id, day)
);

-- ---------------------------------------------------------------
-- Notes: har bir kun uchun bitta umumiy matn (Save bosilganda yoziladi)
-- ---------------------------------------------------------------
CREATE TABLE day_notes (
    user_id    uuid        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day        date        NOT NULL,
    content    text        NOT NULL DEFAULT '',
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, day)
);

-- ---------------------------------------------------------------
-- To-do: foydalanuvchi o'sha kunga o'zi qo'shgan vazifalar
-- ---------------------------------------------------------------
CREATE TABLE todos (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     uuid         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day         date         NOT NULL,
    title       varchar(200) NOT NULL,
    remind_time time,                       -- ixtiyoriy
    is_done     boolean      NOT NULL DEFAULT false,
    created_at  timestamptz  NOT NULL DEFAULT now()
);

CREATE INDEX todos_user_day_idx ON todos (user_id, day);

-- ===============================================================
-- Namuna so'rov: kun sahifasidagi umumiy to-do lar (tepada chiqadigan)
-- :uid — foydalanuvchi, :day — ochilgan kun
-- ===============================================================
-- SELECT r.id, r.title, r.remind_time, p.name AS plan_name,
--        (c.routine_id IS NOT NULL) AS is_done
-- FROM plan_routines r
-- JOIN plans p ON p.id = r.plan_id
-- LEFT JOIN routine_completions c ON c.routine_id = r.id AND c.day = :day
-- WHERE p.user_id = :uid
--   AND :day BETWEEN p.start_date AND p.end_date
-- ORDER BY r.remind_time NULLS LAST, r.created_at;

-- Namuna so'rov: shu kunning o'z to-do lari (vaqtlilar birinchi)
-- SELECT id, title, remind_time, is_done
-- FROM todos
-- WHERE user_id = :uid AND day = :day
-- ORDER BY remind_time NULLS LAST, created_at;
