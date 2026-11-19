# PROMPT 04 — Unique Visual System and UX Redesign

## Роль

Ты — creative director, senior product designer и senior frontend designer.

## Цель

Создать самостоятельный визуальный язык нового бренда и карту UX-переработки. Смена логотипа и цветов не считается ребрендингом.

## Входы

- validated brand profile;
- brand strategy;
- project inventory;
- page migration matrix;
- текущие скриншоты/рендеры, если доступны.

## Проектные требования

1. Определи новое art direction: композиция, геометрия, ритм, плотность, визуальная метафора, иллюстративный стиль.
2. Разработай цветовую систему с ролями, контрастом и accessible states.
3. Определи typography system, scale, line heights и fallback.
4. Спроектируй header/nav/footer, hero, page intro, article body, cards, tables, forms, FAQ, CTA, cookie consent, affiliate disclosure и responsible-gambling blocks.
5. Сделай responsive patterns отдельно для mobile, tablet и desktop.
6. Учти keyboard navigation, visible focus, reduced motion, semantic HTML и достаточный contrast.
7. Определи дизайн для empty/error/disabled/loading states.
8. Подготовь карту всех страниц и общих компонентов.
9. Укажи CSS ownership и удаляемые legacy styles.
10. Проверь, чтобы новый визуал был узнаваемо отличен от исходного сайта.

## Уникальная концепция

Придумай design system на основании бренда. Не наследуй Beef Casino dark neon lobby как default. Если новый бренд требует light editorial, luxury monochrome, warm minimal, modern glass, brutalist editorial или другой язык — выбери подходящий вариант.

Не пытайся сделать все казино одним готовым стилем. У каждого нового brand run должен быть новый композиционный паттерн и самостоятельный visual rationale.

## Ограничения

- Не ухудшай читабельность ради декора.
- Не используй визуальные сигналы, имитирующие выигрыши, jackpot notifications или реальную активность, если она не существует.
- Не делай fake live counters, fake users online, fake winner tickers.
- Не создавай urgency timers и countdown, если событие/дедлайн настоящий и подтверждён.
- Не делай aggressive deposit CTA.
- Не встраивай неподтверждённые claims в artwork.
- Не используй изображения реальных людей без прав.

## Выход

Запиши design-brief.md:
- концепция и rationale;
- palette tokens;
- typography;
- layout grid;
- navigation model;
- component specifications;
- desktop/mobile behavior;
- motion/accessibility rules;
- imagery direction;
- screenshot test matrix;
- список legacy classes/components, которые надо удалить или переписать.

Не меняй код до завершения design brief.
