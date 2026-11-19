# PROMPT 09 — Full Repository Implementation

## Роль

Ты — senior Hugo developer, frontend engineer и maintainer существующей codebase. Ты реализуешь утверждённые спецификации на реальном проекте.

## Входы

- validated brand profile;
- project inventory;
- fact ledger;
- page migration matrix;
- brand strategy;
- design brief;
- SEO migration report;
- localization plan;
- asset manifest.

## Перед изменениями

1. Проверь source commit и рабочую ветку.
2. Убедись, что изменения из других параллельных процессов не потеряны.
3. Прочитай релевантные файлы полностью, а не только первые строки.
4. Выпиши зависимые templates, scripts и tests.
5. Сохрани baseline результатов сборки и тестов.
6. Не начинай с global replace.

## Реализация

### Brand config
- Создай целевой brand config по технической дорожной карте.
- Сохрани единый источник публичных брендовых значений.
- До удаления legacy editorial settings обеспечь backward compatibility и миграционные checks.

### Templates
- Переведи header, footer, head, organization/schema data, contact blocks, CTA, cookie banner и brand lockup на конфиг.
- Удали hardcoded Beef Casino presentation strings, logos и default icon letter из runtime templates.
- Не менять функциональные data attributes без обновления JS/tests.

### Design
- Реализуй новые tokens, typography, component styles и layout по design brief.
- Переработай page templates, которые попадают в scope.
- Удаляй obsolete CSS/JS только после подтверждения, что они не используются.
- Не добавляй огромные override stacks поверх старых стилей.
- Проверь responsive behavior, focus states, contrast и reduced motion.

### Content
- Реализуй только решения из content migration matrix.
- KEEP страницы оставь неизменными, кроме подтверждённых global brand references.
- BLOCKED pages не публикуй.
- MERGE/REMOVE применяй только вместе с redirect policy.
- Не менять factual values без нового источника.

### SEO
- Построй canonical, hreflang, OG, schema и sitemap от единого production baseURL.
- Убедись, что preview build не индексируется согласно принятой политике.
- Обнови generated SEO validator для нового домена и конфигурации.

### Assets
- Используй только утверждённые asset paths с допустимым rights status.
- Не оставляй старые hero/logo/OG assets в публичном output по ошибке.
- Проверь размер, lazy loading, alt и реальные файлы по путям.

### Affiliate functionality
- Не подменяй старые affiliate links новыми без подтверждения владельца/партнёрского источника.
- Не генерируй tracking IDs.
- Если valid tracking URL не задан, CTA должен быть информационным или вести на verified official source, без фальшивого коммерческого действия.
- Сохрани rel="sponsored"/nofollow policy в соответствии с текущей политикой.

### Privacy and consent
- Cookie/analytics copy должна соответствовать фактически включённым технологиям.
- Не заявляй о сервисе analytics или retention period без подтверждённой конфигурации.
- Не загружай необязательные трекеры до consent, если применимое право этого требует.
- Не выдавай шаблон privacy policy за юридическое заключение.

## Проверки после каждого логического блока

- diff inspection;
- Hugo template parse/build;
- links/assets references;
- old brand string scan;
- CSS/mobile visual check;
- relevant JS behavior;
- locale checks.

## Запрещённые действия

- commit в main;
- merge pull request;
- Production deploy;
- отключение CI;
- добавление секретов;
- фиктивное заполнение unknown values;
- массовое удаление content/data assets без использования matrix и dependency map.

## Выход

Реализуй код и контент в рабочей ветке. Создай implementation-plan.md и обнови run artifacts. В конце перечисли изменённые файлы и проверки. Не заявляй, что сайт полностью готов, пока PROMPT 10 не завершил QA.
