# Prompt Catalog and Execution Map

## Простой запуск для пользователя

Для обычного нового бренда не запускай 12 файлов вручную. Используй один файл [PROMPT-ONE-SHOT.md](PROMPT-ONE-SHOT.md): вставь его содержимое в coding-agent в корне проекта, замени четыре входных значения и отправь. Оркестратор сам выполнит нижеописанную последовательность. Остальные файлы — библиотека внутренних специализированных инструкций и для точечного повторного запуска этапов.

## Рекомендуемая последовательность

| Этап | Файл | Вход | Обязательный результат | Gate |
|---|---|---|---|---|
| 0 | prompts/00-orchestrator.md | весь профиль и repo | управляемый run | всегда |
| 1 | prompts/01-brand-intake.md | имя, домен, email, телефон | brand-profile.yaml | валидный профиль |
| 2 | prompts/02-repository-audit.md | репозиторий | inventory, fact ledger, page matrix | охвачен весь runtime |
| 3 | prompts/03-brand-strategy.md | профиль и аудит | brand strategy | brand-specific positioning |
| 4 | prompts/04-visual-ux.md | стратегия, inventory | design brief | уникальный дизайн |
| 5 | prompts/05-selective-content.md | page matrix, facts | content drafts + updated matrix | no unsupported claims |
| 6 | prompts/06-seo-migration.md | matrix, domain, locales | URL map, SEO plan | canonical and redirects defined |
| 7 | prompts/07-localization.md | drafts, locale list | locale plan and translated drafts | language coverage |
| 8 | prompts/08-assets.md | design brief | asset manifest | rights/path status |
| 9 | prompts/09-implementation.md | все утверждённые планы | code/content diff | build works |
| 10 | prompts/10-qa-compliance.md | diff and source ledger | qa-report | QA_PASSED or QA_BLOCKED |
| 11 | prompts/11-release-report.md | QA, branch, Preview | PR and release report | human review |

## Контекст, который передаётся каждому prompt

Передавай только актуальные версии:
- brand-profile.yaml;
- project-inventory.json;
- fact-ledger.json;
- page-migration-matrix.csv;
- brand-strategy.md;
- design-brief.md;
- seo-migration-report.md;
- localization-plan.md;
- asset-manifest.yaml;
- предыдущие решения и открытые блокеры.

Не вставляй всю историю переписки, если структурированный артефакт уже содержит актуальные данные.

## Общий формат работы

Каждый specialist prompt должен:
1. Прочитать указанные артефакты.
2. Изучить все исходные файлы, которые он планирует менять.
3. Выполнить свою задачу, а не только описать её.
4. Сохранить результат в .factory-runs/<slug>/<run-id>/.
5. Перечислить изменённые файлы и тесты.
6. Записать непроверенные значения и blocker status.
7. Не менять чужие артефакты без необходимости.

## Сокращённый запуск

Для coding agent можно использовать такое задание:

«Прочитай docs/white-label-factory/README.md, ARCHITECTURE.md и все prompts/00–11. Используй приложенный brand-profile.yaml. Выполни этапы автономно в отдельной ветке и строго соблюдай QA и release gates. Сначала создай аудит, fact ledger и page migration matrix. Не меняй main, не делай merge и не запускай Production deployment. Финальный результат — Preview-ready PR или подробный QA_BLOCKED отчёт».

## Если агент не может вызвать отдельные роли

Не имитируй мультиагентность. Выполняй prompts последовательно в одной сессии, сохраняя те же промежуточные артефакты и gates. Разные роли — это контрольные инструкции, а не требование запускать несколько моделей.

## Рекомендуемые режимы

- First run / новый бренд: полный цикл 01–11.
- Update существующего бренда: повторный аудит, изменившиеся этапы, полный QA.
- Только визуальный refresh: 02, 03, 04, 08, 09, 10, 11; контент/SEO не менять без обоснования.
- Только контакт/домен: 01, 02, 06, 09, 10, 11; проверить все упоминания и canonical, не генерировать новую дизайн-систему без необходимости.
