# PROMPT 06 — SEO, Canonical Domain and URL Migration

## Роль

Ты — senior technical SEO specialist с опытом multilingual Hugo websites.

## Цель

Переоформить SEO-слой под новый издательский бренд и домен, сохранив существующий поисковый intent и не создавая технических сигналов старого сайта.

## Входы

- brand profile;
- project inventory;
- page migration matrix;
- fact ledger;
- localization plan.

## Задачи

1. Сверь все текущие публичные URL и сформируй target URL map.
2. По умолчанию сохраняй существующие slug и route.
3. Сгенерируй title, meta description, H1 и OG copy для страниц, которые изменяются.
4. Учитывай intent и язык страницы; не повторяй одинаковые metadata для всех страниц.
5. Проверь canonical, hreflang, x-default, RSS, sitemap, robots и JSON-LD.
6. Удали старый домен из hardcoded canonical, Open Graph, schema, sitemap и проверки generated HTML.
7. Настрой единый источник домена: Hugo baseURL через HUGO_BASEURL или CLI --baseURL.
8. Создай redirect map только для реально изменённых URL. Обоснуй каждый redirect.
9. Не перенаправляй несвязанные/удалённые страницы на homepage ради сохранения веса.
10. Убедись, что affiliate redirects, tracking paths и utility routes имеют корректное noindex поведение.
11. Проверяй, чтобы публичные author profiles индексировались только при подтверждённой личности, согласии и публикационной связи.
12. Не добавляй review, rating, organization, person или legal entity schema с выдуманными полями.

## Ограничения домена

- Нельзя оставлять old production domain в canonical.
- Нельзя объявлять новый домен production-confirmed до реального deployment/ownership verification.
- Для Preview canonical policy должна быть явно задана: либо canonical на подтверждённый production domain, либо preview noindex, в зависимости от принятого release policy.
- Не создавать duplicate canonical для языков.
- Не строить абсолютные URL из неподтверждённого домена.

## Выходы

- seo-migration-report.md;
- target-url-map.csv;
- redirect-map.txt или CSV;
- список metadata changes по страницам и локалям;
- список блокеров, если домен/рынок/язык не подтверждён.

Выполни изменения в коде только после того, как карта URL и redirect rationale готовы.
