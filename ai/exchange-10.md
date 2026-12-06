---
id: 10
date: 2026-12-06
tool: OpenAI Codex Desktop
stage: design, implementation, testing and submission update
---

## Exact request

```text
Продолжи работу над существующим проектом с текущего состояния файлов.

Предыдущая сессия столкнулась с прерыванием инструментов и не завершила редизайн первого экрана.

Отмени требование обязательного полного удаления фона фотографии. Не запускай повторно BiRefNet, rembg или другие модели сегментации.

Используй оригинальный портрет и реализуй авторскую композицию средствами HTML, CSS, SVG и JavaScript.

Основные задачи:

- Интеграция фотографии в крупную типографику.
- Частичный выход головы за пределы графической рамки, если это технически возможно.
- Многослойная композиция.
- Переработанная Gravity Collapse.
- Интерактивное проявление цвета фотографии.
- Параллакс.
- Локализованная кнопка Replay.
- Полноценная мобильная версия.

Самостоятельно выбирай технические и художественные решения. Не останавливайся для обсуждения промежуточных результатов.

Вместо двух экспериментальных вариантов реализуй одну наиболее сильную законченную композицию.

Сохрани остальные разделы сайта и требования TSIS. Проведи тестирование, покажи скриншоты готового результата и актуализируй материалы сдачи.

Начинай с проверки текущего состояния Git и существующих файлов. Не повторяй уже выполненную работу.
```

## Work and verification

The working tree was clean at `db1b0b4`. The existing approved portrait was reused with its background. The name overlaps the image, which extends above a lavender frame. A monochrome layer reveals color under the pointer, and a localized toggle works with touch and keyboard. A localized Replay control restarts the revised fragment sequence. Reduced motion disables Replay. Without JavaScript the portrait is shown in its original color.

The first local run exposed an incorrect English image URL and a missing WebKit installation. After those were addressed, the next run exposed a title intercepting the touch skip control. Visual review then found text overlap at intermediate widths. The title no longer intercepts pointer input, and the grid keeps the heading and description in separate rows. The final local run passed 26 of 26 tests in Chromium and WebKit, including all languages, 320–1920 CSS-pixel widths, keyboard and touch interactions, reduced motion, privacy and the archive-backed benchmark. [Final log](../docs/evidence/portrait-composition-local-tests.txt)

The 6 December candidate has not been deployed. The previous hosting session had expired. The HTTPS suite passed five of six tests against the older published build and stopped its integrity check at the expected HTML mismatch. The local screenshots and updated submission files document the candidate. The public tag has not been moved. The Decentrathon figures remain attributed to Underdog FC and refer to archived measurements. No fresh GPU run was performed. [HTTPS run](../docs/evidence/portrait-composition-hosted-tests.txt)
