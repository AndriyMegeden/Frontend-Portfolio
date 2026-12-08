# Инструкция по разработке Alt.Bertha

## 1. Назначение проекта

Проект представляет собой многостраничную статическую вёрстку на Vite, SCSS и JavaScript. После завершения вёрстки HTML-страницы переносятся в кастомную тему WordPress, а редактируемый контент подключается через ACF.

Сборка сохраняет предсказуемую структуру файлов:

```text
dist/
├── css/
├── fonts/
├── img/
├── js/
└── *.html
```

Имена CSS и JavaScript не содержат хешей. Это сделано намеренно для удобной интеграции с WordPress. При подключении файлов в теме кеш рекомендуется сбрасывать через `filemtime()`.

## 2. Требования

- Node.js 22.12 или новее;
- npm;
- желательно использовать nvm.

Версия Node зафиксирована в `.nvmrc`.

```bash
nvm install
nvm use
npm ci
```

### Windows

Проект поддерживает Windows. Рекомендуется использовать Node.js 22.12 или новее через [nvm-windows](https://github.com/coreybutler/nvm-windows), Volta либо официальный установщик Node.js.

Пример для nvm-windows:

```powershell
nvm install 22.12.0
nvm use 22.12.0
npm ci
npm run dev
```

В отличие от macOS/Linux-версии nvm, nvm-windows может не прочитать `.nvmrc` автоматически, поэтому версию следует указать явно.

Команды проекта не зависят от Bash и одинаково запускаются в PowerShell, Windows Terminal, cmd и терминале VS Code.

Важно: `npm ci` следует использовать для обычной установки зависимостей из lock-файла. `npm install` нужен при добавлении или удалении пакетов.

## 3. Основные команды

Запуск разработки:

```bash
npm run dev
```

Production-сборка:

```bash
npm run build
```

Полная проверка проекта:

```bash
npm run check
```

Она последовательно запускает ESLint, генерацию responsive-изображений и production-сборку.

Дополнительные команды:

```bash
npm run lint
npm run lint:fix
npm run format
npm run optimize-images
npm run images:responsive
npm run preview
```

## 4. Многостраничная сборка

Vite автоматически находит все HTML-файлы в корне проекта. Добавлять новую страницу вручную в `vite.config.js` не требуется.

Например, новый файл:

```text
services.html
```

автоматически попадёт в:

```text
dist/services.html
```

Страница должна подключать собственный JavaScript entry при необходимости:

```html
<script type="module" src="/src/js/services.js"></script>
```

## 5. Обычная оптимизация изображений

Команда:

```bash
npm run optimize-images
```

находит JPG, JPEG и PNG внутри `src/assets/images`, после чего создаёт:

- WebP с quality 74;
- AVIF с quality 55.

Результаты сохраняются в:

```text
src/assets/images/webp/
src/assets/images/avif/
```

Эта команда предназначена для обычной пакетной подготовки изображений. SVG через Sharp не обрабатываются.

## 6. Responsive images

Responsive pipeline предназначен для статичных изображений темы, которые не будут заменяться через WordPress или ACF: hero-фоны, декоративные секции и постоянные изображения дизайна.

Контентные изображения из ACF в будущем должны использовать стандартные размеры и `srcset`, которые генерирует WordPress.

### Добавление изображения

Отдельно регистрировать картинку в конфигурации не требуется. Путь указывается прямо в HTML:

```html
<img
  src="/src/assets/images/services-hero.jpg"
  data-responsive
  class="services-hero__image"
  sizes="100vw"
  alt=""
/>
```

Генератор сканирует все корневые HTML-файлы и автоматически находит такие изображения.

Генератор:

- читает размеры оригинала;
- сохраняет aspect ratio;
- не увеличивает изображение сверх оригинального размера;
- создаёт AVIF и WebP;
- сохраняет manifest;
- повторно не обрабатывает неизменившиеся файлы.

Результаты находятся в:

```text
src/assets/images/generated/
```

Генерация автоматически выполняется перед `npm run dev` и `npm run build`.

### Использование в HTML

Вместо ручного `<picture>` используется обычный `<img>` со специальным атрибутом:

```html
<img
  src="/src/assets/images/services-hero.jpg"
  data-responsive
  class="services-hero__image"
  sizes="100vw"
  alt=""
/>
```

Vite автоматически создаст:

- `<picture>`;
- AVIF и WebP `<source>`;
- `srcset` со всеми ширинами;
- `width` и `height`;
- `decoding="async"`;
- `loading="lazy"`.

### Приоритетное LCP-изображение

Для hero первого экрана добавляется `data-priority`:

```html
<img
  src="/src/assets/images/services-hero.jpg"
  data-responsive
  data-priority
  alt=""
/>
```

В этом случае lazy loading не используется, а Vite добавляет `fetchpriority="high"`.

`data-priority` нельзя ставить на изображения ниже первого экрана.

### Отдельная мобильная композиция

Если дизайнер подготовил разные mobile и desktop изображения:

```html
<img
  src="/src/assets/images/home-hero-desktop.jpg"
  data-responsive
  data-mobile-src="/src/assets/images/home-hero-mobile.jpg"
  class="hero-section__background"
  sizes="100vw"
  data-priority
  alt=""
/>
```

Vite создаст отдельные источники для диапазонов до 767 px и от 768 px.

### Доступные атрибуты

| Атрибут | Назначение |
| --- | --- |
| `src` | Путь к обязательному desktop/default исходнику |
| `data-responsive` | Включает responsive-обработку |
| `data-mobile-src` | Путь к отдельному mobile-исходнику |
| `class` | Класс создаваемого `<picture>` |
| `data-image-class` | Необязательный класс внутреннего `<img>` |
| `data-priority` | Высокий приоритет для LCP-изображения |
| `sizes` | Реальная ширина изображения относительно viewport |
| `data-widths` | Нестандартные ширины, например `640,960,1280` |
| `data-mobile-widths` | Нестандартные ширины mobile-источника |
| `data-responsive-id` | Уникальный ID при совпадении имён файлов |
| `alt`, `aria-*` | Переносятся на итоговый `<img>` |

Без `data-responsive` изображение остаётся обычным и генератор его не обрабатывает.

### Глобальные настройки и исключения

Стандартные размеры и качество находятся в `responsive-images.config.js`. В большинстве случаев изменять файл не нужно.

Для редкого исключения используется `overrides` по ID файла:

```js
overrides: {
  "special-banner": {
    widths: [640, 960, 1280],
    formats: {
      avif: { quality: 52 },
    },
  },
},
```

Важно правильно указывать `sizes`. Примеры:

```html
sizes="100vw"
sizes="(min-width: 1200px) 50vw, 100vw"
sizes="(min-width: 1200px) 33vw, 100vw"
```

## 7. Preload шрифтов

Список критических шрифтов управляется вручную в `font-preloads.config.js`.

Глобальный список:

```js
export default {
  default: [
    "InterTight-Regular.woff2",
    "InterTight-Black.woff2",
    "GolosText-Black.woff2",
  ],
};
```

Vite добавляет соответствующие `<link rel="preload">` во все HTML-страницы.

Не следует добавлять все начертания: preload предназначен только для шрифтов, которые действительно используются на первом экране.

### Настройка отдельной страницы

```js
export default {
  default: [
    "InterTight-Regular.woff2",
    "InterTight-Black.woff2",
    "GolosText-Black.woff2",
  ],
  pages: {
    "contacts.html": ["InterTight-Regular.woff2"],
  },
};
```

Список страницы полностью заменяет глобальный список.

## 8. SCSS и rem

Проект использует масштабирование через корневой `rem` относительно ширины макета:

- mobile основан на ширине 480 px;
- desktop основан на ширине 1920 px;
- desktop начинается с 768 px.

Это осознанная часть рабочего процесса и позволяет быстрее переносить размеры из дизайна. Планшет рассматривается как уменьшенный desktop.

При разработке обязательно проверять как минимум:

- 375 px;
- 480 px;
- 768 px;
- 1024 px;
- 1440 px;
- 1920 px.

Стили организованы по папкам:

```text
src/styles/
├── settings/
├── components/
├── cards/
└── sections/
```

Три различные системы заголовков являются частью дизайна и не должны объединяться без согласования с дизайнером.

## 9. Шрифты

В production используются только WOFF2. Все `@font-face` содержат `font-display: swap`.

При добавлении нового шрифта необходимо:

1. положить WOFF2 в `src/fonts`;
2. добавить `@font-face` в `src/styles/settings/fonts.scss`;
3. указать корректные `font-family`, `font-weight` и `font-style`;
4. добавить `font-display: swap`;
5. включать preload только при использовании шрифта на первом экране.

## 10. Dist и Git

`dist` является результатом сборки и не хранится в Git. Папка уже добавлена в `.gitignore`.

После клонирования проекта production-файлы создаются командой:

```bash
npm run build
```

Не добавляйте `dist` принудительно через `git add -f`.

## 11. Перенос в WordPress и ACF

Рекомендуемое разделение:

- постоянные декоративные изображения темы — текущий Sharp pipeline;
- изображения, изменяемые через ACF — WordPress Media Library;
- контентные изображения — `wp_get_attachment_image()`;
- CSS и JS — подключение через `wp_enqueue_style()` и `wp_enqueue_script()`;
- версия ассетов — через `filemtime()`.

Пример версии CSS:

```php
$css_path = get_template_directory() . '/assets/css/main.css';

wp_enqueue_style(
    'alt-bertha-main',
    get_template_directory_uri() . '/assets/css/main.css',
    [],
    filemtime($css_path)
);
```

Не следует переносить статический responsive pipeline на изображения ACF: WordPress уже создаёт размеры и `srcset` для загруженных через медиатеку файлов.

## 12. Проверка перед передачей изменений

Перед push или pull request выполнить:

```bash
npm run check
```

Убедиться, что:

- ESLint проходит без ошибок;
- responsive generator не сообщает об ошибках;
- Vite завершает production-сборку;
- новые страницы появились в `dist` локально;
- `dist` не добавлен в Git;
- новые hero-изображения имеют корректные `sizes` и `data-priority` только при необходимости.
