import { Client, GatewayIntentBits, EmbedBuilder } from 'discord.js';
import dotenv from 'dotenv';

dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

let isLive = false;
let checkInterval;

// Проверка статуса стрима на Twitch
async function checkTwitchStream() {
  try {
    const username = process.env.TWITCH_USERNAME;
    console.log(`🔍 Проверяю стрим для: ${username}`);
    
    // Получаем токен доступа
    const tokenResponse = await fetch('https://id.twitch.tv/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.TWITCH_CLIENT_ID,
        client_secret: process.env.TWITCH_CLIENT_SECRET,
        grant_type: 'client_credentials'
      })
    });
    
    if (!tokenResponse.ok) {
      console.error('❌ Ошибка получения токена:', await tokenResponse.text());
      return;
    }
    
    const { access_token } = await tokenResponse.json();
    console.log('✅ Токен получен');
    
    // Проверяем статус стрима
    const streamResponse = await fetch(
      `https://api.twitch.tv/helix/streams?user_login=${username}`,
      {
        headers: {
          'Client-ID': process.env.TWITCH_CLIENT_ID,
          'Authorization': `Bearer ${access_token}`
        }
      }
    );
    
    if (!streamResponse.ok) {
      console.error('❌ Ошибка проверки стрима:', await streamResponse.text());
      return;
    }
    
    const data = await streamResponse.json();
    const streamData = data.data[0];
    
    if (streamData) {
      console.log(`🔴 Стрим активен: ${streamData.title}`);
      if (!isLive) {
        // Стрим начался!
        isLive = true;
        console.log('🎉 Стрим только что начался! Отправляю оповещение...');
        await sendStreamNotification(streamData);
      }
    } else {
      console.log('⚫ Стрим оффлайн');
      if (isLive) {
        // Стрим закончился
        isLive = false;
        console.log('📴 Стрим завершён');
      }
    }
  } catch (error) {
    console.error('❌ Ошибка проверки стрима:', error.message);
    console.error(error);
  }
}

// Отправка оповещения о стриме
async function sendStreamNotification(streamData = null) {
  const channel = client.channels.cache.get(process.env.CHANNEL_ID);
  
  if (!channel) {
    console.error('❌ Канал для оповещений не найден!');
    return;
  }

  const embed = new EmbedBuilder()
    .setColor('#9146FF')
    .setTitle('🔴 СТРИМ НАЧАЛСЯ!')
    .setURL(process.env.STREAM_URL)
    .setTimestamp()
    .setFooter({ text: 'Не пропустите!' });

  if (streamData) {
    embed.setDescription(streamData.title || 'Присоединяйтесь к стриму прямо сейчас!');
    embed.addFields(
      { name: '🎮 Игра', value: streamData.game_name || 'Не указана', inline: true },
      { name: '👥 Зрители', value: streamData.viewer_count.toString(), inline: true },
      { name: '📺 Ссылка', value: process.env.STREAM_URL }
    );
    if (streamData.thumbnail_url) {
      embed.setImage(streamData.thumbnail_url.replace('{width}', '1280').replace('{height}', '720'));
    }
  } else {
    embed.setDescription('Присоединяйтесь к стриму прямо сейчас!');
    embed.addFields({ name: '📺 Ссылка', value: process.env.STREAM_URL });
  }

  await channel.send({ content: '@everyone', embeds: [embed] });
  console.log('✅ Оповещение о стриме отправлено!');
}

client.once('ready', () => {
  console.log(`✅ Бот запущен как ${client.user.tag}`);
  console.log('🔍 Начинаю проверку стримов...');
  
  // Проверяем каждые 60 секунд
  checkInterval = setInterval(checkTwitchStream, 60000);
  checkTwitchStream(); // Первая проверка сразу
});

// Команда для отправки оповещения о стриме
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  // Команда: !stream (ручная отправка)
  if (message.content === '!stream') {
    await sendStreamNotification();
    message.reply('✅ Оповещение отправлено!');
  }

  // Команда: !check (проверить статус)
  if (message.content === '!check') {
    await checkTwitchStream();
    message.reply(`Статус: ${isLive ? '🔴 В эфире' : '⚫ Оффлайн'}`);
  }

  // Команда: !help
  if (message.content === '!help') {
    message.reply(
      '**Доступные команды:**\n' +
      '`!stream` - Отправить оповещение вручную\n' +
      '`!check` - Проверить статус стрима\n' +
      '`!help` - Показать эту справку\n\n' +
      '**Автоматические оповещения:** Бот проверяет статус каждую минуту'
    );
  }
});

client.login(process.env.DISCORD_TOKEN);
