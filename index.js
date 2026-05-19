
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder
} = require("discord.js");

const { QuickDB } = require("quick.db");
const db = new QuickDB();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates
  ]
});

const cooldown = new Map();
const prefix = "-";

client.once("ready", () => {
  console.log(`${client.user.tag} شغال`);
  client.user.setActivity("نظام نقاط احترافي");
});


// 📝 نقاط الكتابة
client.on("messageCreate", async (message) => {
  if (!message.guild || message.author.bot) return;

  const key = `${message.guild.id}_${message.author.id}`;

  if (cooldown.has(key)) return;

  cooldown.set(key, true);
  setTimeout(() => cooldown.delete(key), 15000);

  const amount = Math.floor(Math.random() * 5) + 1;

  await db.add(`text_${key}`, amount);
});


// 🎤 نقاط الفويس (خفيف ومعدل)
setInterval(async () => {
  for (const guild of client.guilds.cache.values()) {
    for (const channel of guild.channels.cache.values()) {

      if (!channel.isVoiceBased()) continue;

      for (const member of channel.members.values()) {
        if (member.user.bot) continue;

        const key = `${guild.id}_${member.id}`;
        await db.add(`voice_${key}`, 2);
      }

    }
  }
}, 60000);


// 💬 الأوامر
client.on("messageCreate", async (message) => {
  if (!message.guild || message.author.bot) return;

  const args = message.content.trim().split(/ +/);
  const command = args.shift()?.toLowerCase();

  const key = `${message.guild.id}_${message.author.id}`;

  // 📊 نقاطي
  if (command === "-نقاط" || command === "-نقاط") {

  const target =
    message.mentions.members.first() || message.member;

  const key = `${message.guild.id}_${target.id}`;

  const text = await db.get(`text_${key}`) || 0;
  const voice = await db.get(`voice_${key}`) || 0;
  const total = text + voice;

  const embed = new EmbedBuilder()
    .setColor("#5865F2")
    .setTitle("لوحة النقاط")
    .setAuthor({
      name: target.user.username,
      iconURL: target.displayAvatarURL()
    })
    .setThumbnail(target.displayAvatarURL())
    .addFields(
      { name: "📝 الكتابة", value: `\`${text}\``, inline: true },
      { name: "🎤 الفويس", value: `\`${voice}\``, inline: true },
      { name: "🏆 المجموع", value: `\`${total}\``, inline: true }
    )
    .setTimestamp();

  return message.reply({ embeds: [embed] });
}

  // 🏆 توب كتابة (Top 5)
  if (command === "-توب" && args[0] === "كتابه") {

    const all = await db.all();
    const data = [];

    for (const item of all) {
      if (!item.id.startsWith(`text_${message.guild.id}_`)) continue;

      const userId = item.id.split("_")[2];
      data.push({ id: userId, points: item.value });
    }

    data.sort((a, b) => b.points - a.points);

    const top = data.slice(0, 5);

    const desc = top.map((u, i) =>
      `> **#${i + 1}** ・ <@${u.id}> — \`${u.points}\``
    ).join("\n");

    const embed = new EmbedBuilder()
      .setColor("#57F287")
      .setTitle("🏆 أفضل 5 كتابة")
      .setDescription(desc || "لا يوجد بيانات")
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  }


  // 🎤 توب فويس (Top 5)
  if (command === "-توب" && args[0] === "فويس") {

    const all = await db.all();
    const data = [];

    for (const item of all) {
      if (!item.id.startsWith(`voice_${message.guild.id}_`)) continue;

      const userId = item.id.split("_")[2];
      data.push({ id: userId, points: item.value });
    }

    data.sort((a, b) => b.points - a.points);

    const top = data.slice(0, 5);

    const desc = top.map((u, i) =>
      `> **#${i + 1}** ・ <@${u.id}> — \`${u.points}\``
    ).join("\n");

    const embed = new EmbedBuilder()
      .setColor("#ED4245")
      .setTitle("🎤 أفضل 5 فويس")
      .setDescription(desc || "لا يوجد بيانات")
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  }


  // 📋 لوحة
  if (command === "-لوحة") {

    const embed = new EmbedBuilder()
      .setColor("#FEE75C")
      .setTitle("لوحة التحكم")
      .setDescription(`
-نقاطي
-توب كتابة
-توب فويس
      `);

    return message.reply({ embeds: [embed] });
  }

});

require("dotenv").config();

client.login(process.env.TOKEN);