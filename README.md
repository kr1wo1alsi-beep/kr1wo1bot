# Discord Stream Bot

Бот для оповещений о стримах в Discord.

## Установка

1. Установи зависимости:
```bash
npm install
```

2. Создай `.env` файл (скопируй из `.env.example`):
```bash
copy .env.example .env
```

3. Настрой `.env`:
   - `DISCORD_TOKEN` - токен бота с https://discord.com/developers/applications
   - `CHANNEL_ID` - ID канала для оповещений (ПКМ на канал → Копировать ID)
   - `TWITCH_USERNAME` - твой ник на Twitch
   - `STREAM_URL` - ссылка на твой стрим
   - `TWITCH_CLIENT_ID` и `TWITCH_CLIENT_SECRET` - получить на https://dev.twitch.tv/console/apps

## Создание бота

1. Перейди на https://discord.com/developers/applications
2. Нажми "New Application"
3. Во вкладке "Bot" создай бота и скопируй токен
4. Во вкладке "OAuth2 → URL Generator":
   - Выбери `bot`
   - Права: `Send Messages`, `Embed Links`, `Mention Everyone`
   - Скопируй ссылку и добавь бота на сервер

## Запуск

```bash
npm start
```

## Получение Twitch API ключей

1. Перейди на https://dev.twitch.tv/console/apps
2. Нажми "Register Your Application"
3. Заполни:
   - Name: любое название
   - OAuth Redirect URLs: `http://localhost`
   - Category: Chat Bot
4. Скопируй Client ID и создай Client Secret

## Команды

- `!stream` - Отправить оповещение вручную
- `!check` - Проверить статус стрима
- `!help` - Показать справку

Бот автоматически проверяет статус стрима каждую минуту и отправляет оповещение при запуске.
