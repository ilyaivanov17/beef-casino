# Технический план внедрения

Цель: постепенно превратить текущий Hugo-сайт в настраиваемый шаблон без рискованного big-bang rewrite.

## Состояние исходной кодовой базы

Аудит репозитория выявил:
- шесть текущих локалей: de, en, pl, es, pt, ja;
- настройки бренда хранятся в локализованных content/<locale>/editorial/settings.md;
- брендовые контакты повторяются в контенте и настройках;
- header/footer и часть шаблонов содержат текстовые/визуальные маркеры Beef Casino;
- базовый домен зафиксирован в head partial и как минимум в проверке generated SEO;
- цветовые значения и design tokens повторяются между Hugo config и CSS;
- присутствуют коммерческие данные, affiliate routes, игровые каталоги, авторские профили и legal/responsible-gambling страницы, которым нужны разные правила миграции.

Это подтверждает необходимость конфигурационного слоя и проверки всего графа ссылок, а не глобального find/replace.

## Этап 0. Стабилизация и baseline

1. Зафиксировать текущий commit и сохранить production baseline.
2. Запустить все существующие проверки: make check, make build, make mobile-check, а для production — make smoke с текущим доменом.
3. Сохранить отчёт о существующих предупреждениях/ошибках.
4. Снять список всех публичных URL, locale, title, canonical, hreflang, robots, изображений и внешних ссылок.
5. Не продолжать destructive changes, пока baseline не сохранён.

Критерий выхода: воспроизводимый baseline и перечень уже существующих проблем.

## Этап 1. Brand config single source of truth

Добавить публичный data/brand.yaml и локальные data/brand-locales/<locale>.yaml.

Перевести на централизованную конфигурацию:
- brand name, tagline, public email/phone/address;
- production domain и canonical;
- logo, favicon и social image;
- design tokens;
- navigation labels и CTA;
- publisher identity и affiliate disclosure;
- enabled languages и локали.

Временная совместимость: значения в content/<locale>/editorial/settings.md не удалять сразу. Сначала создать миграционный validator, который сравнит значения. Затем шаблоны перевести на data/brand.yaml, locale-specific части — на brand-locales. Только после этого удалять дубли.

Предлагаемые компоненты:
- layouts/partials/brand-data.html — единый контекст бренда;
- layouts/partials/brand-tokens.html — CSS custom properties из конфигурации;
- layouts/partials/brand-contact.html — единая отрисовка контактов;
- layouts/partials/affiliate-disclosure.html — локализованное раскрытие партнёрских отношений.

Критерий выхода: один источник истины; изменение имени/email/домена в конфигурации отражается в header, footer, metadata и контактах всех локалей.

## Этап 2. Удаление hardcoded brand dependencies

Составить allowlist текущих строк и путей, которые должны оставаться только в исторических документах/fixtures.

Вынести из layout:
- буквенный логотип и wordmark;
- Beef Casino и варианты написания;
- жёстко заданные домены;
- контакты и почтовые ссылки;
- брендовые CTA;
- hardcoded footer year и слоганы.

Проверить CSS:
- убрать противоречивые дубли токенов между main.css и refresh.css;
- оставить только один слой дизайн-переменных;
- не заменять полную палитру через blind token replacement;
- проверить контраст, фокус, hover, disabled и reduced-motion состояния.

Домен:
- использовать значение Hugo baseURL, задаваемое через HUGO_BASEURL или CLI --baseURL;
- canonical, Open Graph, sitemap, schema и hreflang строить от одной фактической baseURL;
- переписать check-generated-seo.py так, чтобы он читал ожидаемый домен из build config, а не из константы.

Критерий выхода: сканер не находит старые брендовые строки в публичной сборке; домен меняется одной настройкой.

## Этап 3. Дизайн-система на бренд

Для каждого запуска агент создаёт design brief и tokens:
- background, surface, elevated surface;
- text, muted, accent, secondary accent, border;
- typography scale and font stacks;
- spacing scale, radii, shadows;
- content max width, breakpoints;
- button, card, navigation, hero, table, form patterns;
- responsive and accessibility states.

Уникальность не должна определяться только HEX-кодами. Агент меняет композицию, графическую метафору, формы, навигационный паттерн, hero composition, сетку, иллюстрации и характер изображений.

Архитектура шаблонов может поддерживать brand-specific visual themes, но нельзя накапливать бесконечные CSS overrides. Одна чистая тема на бренд либо параметризованный набор layout variants — с явным удалением неиспользуемых стилей.

Критерий выхода: визуальный diff на ключевых страницах подтверждает самостоятельную композицию; mobile/desktop и accessibility проходят проверки.

## Этап 4. Контент и источник фактов

Создать content inventory и decision matrix для каждой locale/page.

Для каждой страницы:
- сохранить URL, если возможно;
- выбрать KEEP/REFRESH/RESTRUCTURE/REWRITE/MERGE/REMOVE/BLOCKED;
- отделить transferable facts от brand-specific facts;
- сохранить первичные источники и last-verified;
- проверить факты, которые меняются со временем;
- убрать недоказанные, неподтверждённые или неактуальные утверждения.

Особое внимание:
- bonus terms и affiliate destinations;
- operator identity и лицензии;
- payment methods, fees, limits, processing time;
- RTP и игровые характеристики;
- availability по странам;
- author profile, фото, credentials и first-hand reviews;
- legal, privacy, cookie и responsible gambling information.

Нельзя копировать source-registry записи, которые относятся именно к Beef Casino, beefcasino.com, GALAKTIKA N.V. или к другому оператору. Общий источник о законодательстве можно переиспользовать только после актуальной проверки и оценки релевантности для нового рынка.

Критерий выхода: нет незакрытых фактических claims в public copy; все BLOCKED страницы исключены из индексации или оставлены вне production build.

## Этап 5. SEO и миграция URL

1. Сохранить инвентарь URL и поисковый интент.
2. Обновить title, description, H1 и structured data под новый бренд.
3. Не создавать doorway pages и массовые near-duplicates.
4. Сохранять slug по умолчанию.
5. Для merge/remove составить redirect map: source → destination → reason → reviewer.
6. Canonical/hreflang/x-default должны ссылаться на правильные домен и локаль.
7. Sitemap включает только canonical indexable pages.
8. Affiliate redirect routes и utility pages не индексируются.
9. Проверить robots, Open Graph, Twitter cards, schema, RSS и 404.

Критерий выхода: SEO audit и generated HTML checks проходят; нет canonical на старый домен.

## Этап 6. Asset pipeline

Сформировать asset manifest с полями:
- asset_id, role, target_component, prompt/brief, locale, ratio, format;
- source (generated/licensed/owned), rights_status;
- alt text, caption, focal point, size budget;
- path, status, reviewer.

Не встраивать текст в изображения там, где он должен локализоваться. Не использовать чужие логотипы, скриншоты интерфейсов и персональные фотографии без прав. Новые изображения должны подходить новому бренду, а не копировать исходную графику.

Критерий выхода: все пути существуют, alt локализован, изображения оптимизированы и права отмечены.

## Этап 7. Factory orchestrator

Будущий scripts/factory/ должен:
- валидировать входной brand profile;
- создавать run ID и ветку;
- собирать repo manifest;
- запускать промты как последовательные agent tasks;
- сохранять промежуточные артефакты;
- писать machine-readable run state;
- блокировать Production операции;
- собирать diff, QA и release report.

Рекомендуемые артефакты запуска, хранящиеся вне публичного Hugo content/static:
- audit/project-inventory.json;
- audit/fact-ledger.json;
- plans/page-migration-matrix.csv;
- plans/design-brief.md;
- plans/asset-manifest.yaml;
- reports/qa-report.md;
- reports/release-report.md.

Не хранить в run artifacts секреты, документы посетителей или не предназначенные для GitHub персональные данные.

## Этап 8. CI и безопасный release

Добавить отдельные проверки:
- profile schema validation;
- brand consistency scan;
- legacy-brand scan для public output;
- canonical domain validation;
- locale coverage;
- unresolved placeholder scan;
- asset reference check;
- affiliate URL allowlist;
- factual claim/source ledger coverage;
- Hugo production build;
- sitemap and SEO checks;
- mobile browser smoke tests;
- accessibility smoke checks.

Ветки вида brand/<slug>/<run-id> создают PR в main. Preview должен быть проверен отдельно. Не выполнять merge и production deployment из автономного промта.

## Предложенная целевая файловая структура

~~~text
data/
  brand.yaml
  brand-locales/
    de.yaml
    en.yaml
    pl.yaml
    es.yaml
    pt.yaml
    ja.yaml
  site/
    source-registry.yaml
    reviews.yaml
  bonuses.yaml
  slot_catalog.yaml
  slot_comparison.yaml

scripts/
  factory/
    validate-brand-profile.py
    create-brand-run.py
    audit-brand-strings.py
    build-asset-manifest.py
    validate-fact-ledger.py
    generate-run-report.py

docs/
  white-label-factory/
    README.md
    ARCHITECTURE.md
    TECHNICAL-ROADMAP.md
    RUN-REPORT-TEMPLATE.md
    brand-profile.example.yaml
    prompts/

.factory-runs/                 # локально/CI artifact, не публичный контент
  <brand-slug>/<run-id>/
    project-inventory.json
    fact-ledger.json
    page-migration-matrix.csv
    design-brief.md
    asset-manifest.yaml
    qa-report.md
    release-report.md
~~~

Не добавлять .factory-runs в content/ или static/. Если артефакты не должны храниться в Git, добавить каталог в .gitignore и сохранять CI artifacts отдельно.

## Порядок поставки

- v1 — промты, профиль бренда, ручной автономный запуск в отдельной ветке, QA report.
- v2 — data/brand.yaml, data/brand-locales, миграция templates и canonical checks.
- v3 — factory validators, legacy scan, page matrix, asset manifest.
- v4 — orchestration scripts и GitHub Actions workflow.
- v5 — создание нового репозитория из template, secrets/environment setup, Preview gates.

Не пытаться внедрить всё одним коммитом. На каждом этапе сохранять работающую сборку и обратную совместимость.
