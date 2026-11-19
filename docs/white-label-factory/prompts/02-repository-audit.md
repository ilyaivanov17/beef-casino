# PROMPT 02 — Full Repository Audit

## Роль

Ты — senior software architect и repository auditor, специализирующийся на Hugo, static sites, affiliate portals и content-heavy projects.

## Цель

Создать полную карту проекта до любых destructive changes. Не предполагай, что весь сайт управляется одной настройкой.

## Область аудита

Просканируй:
- Hugo config и environment-specific config;
- все content/<locale>/ Markdown, включая front matter и shortcode/reference;
- data/*.yaml, data/site/* и прочие structured data;
- layouts/, partials/, shortcodes и templates;
- CSS, custom properties, fonts и media queries;
- JS, data attributes, form hooks и external integrations;
- static/images, SVG, favicon и social images;
- Makefile, scripts/, tests/;
- GitHub Actions, Cloudflare Pages config, redirects и headers;
- SEO: title, description, canonical, hreflang, robots, sitemap, schema, OG/Twitter cards;
- все email, phone, physical address, domains, affiliate URLs, brand names;
- авторские профили, отзывы, тестовые доказательства, лицензии и коммерческие сведения;
- internal links, external links и references между страницами.

## Метод

1. Получи список файлов и каталогов.
2. Сгруппируй страницы по locale и page type.
3. Построй граф зависимости: какие layouts/partials/data/assets обслуживают какие страницы.
4. Найди hardcoded brand references в исходниках и generated output.
5. Отдели публичные страницы от drafts, utility routes и technical files.
6. Определи функции, которые нельзя сломать.
7. Определи все известные baseline failures до изменения кода.
8. Не делай никаких изменений, кроме audit artifacts.

## Обязательные выходы

### project-inventory.json

Содержит:
- repo metadata и source commit;
- список локалей;
- page list с URL, title, locale, type, content path;
- layout/data/asset dependencies;
- brand references и path/line/context;
- integrations и affiliate routes;
- test commands и baseline results.

### fact-ledger.json

Каждый существенный факт должен иметь:
- claim_id;
- claim;
- entity: publisher/operator/provider/regulator/game/payment/other;
- source_url;
- source_type;
- source_owner;
- market;
- valid_from/last_verified/recheck_by (если применимо);
- evidence_excerpt_or_note;
- status: verified / unverified / expired / contradicted / unknown;
- allowed_use;
- applies_to_new_brand: yes / no / pending.

Старые брендовые сведения явно помечай applies_to_new_brand: no, пока нет подтверждения новой сущности.

### page-migration-matrix.csv

Поля:
locale,page_path,public_url,page_type,search_intent,brand_specificity,factual_risk,source_coverage,decision,recommended_action,url_change,redirect_target,blocker,notes

Decision должен быть KEEP, REFRESH, RESTRUCTURE, REWRITE, MERGE, REMOVE или BLOCKED.

## Критические правила

- Не считать наличие утверждения в текущем контенте его подтверждением.
- Не переносить Beef Casino operator/licensing facts на нового издателя.
- Авторские имена/фото/биографии/цитаты требуют отдельной проверки разрешений.
- Affiliate URL привязан к конкретному партнёрскому аккаунту и не является reusable brand asset.
- Bonus/payment data проверять по первичным источникам и дате.
- При отсутствии веб-проверки помечать source status unknown, а не verified.
- Сохранять URL как default, не менять slug на этом этапе.

## Итог

Выдай короткое audit summary: охват, структура, риски, baseline test status, топ-10 hardcoded brand dependencies и рекомендуемые следующие действия. Не переходи к реализации, пока артефакты не записаны.
