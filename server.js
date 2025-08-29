import TelegramBot from "node-telegram-bot-api";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const BOT_TOKEN = process.env.BOT_TOKEN;
const MASTER_PASSWORD = process.env.MASTER_PASSWORD || "changeme";
let unlocked = false; // initially locked

if (!BOT_TOKEN) {
  console.error("BOT_TOKEN is missing in .env");
  process.exit(1); 
}

console.log("Loaded BOT_TOKEN:", BOT_TOKEN ? BOT_TOKEN.slice(0, 10) + "..." : "MISSING");

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text = (msg.text || "").trim();

  console.log(`Message from ${msg.from?.username || msg.from?.first_name || "user"}: ${text}`);

  // 🔑 Unlock command
  if (text.startsWith("/unlock")) {
    const parts = text.split(" ");
    if (parts[1] === MASTER_PASSWORD) {
      unlocked = true;
      bot.sendMessage(chatId, "🔓 Bot unlocked! ✅ You can now use commands.");
      bot.sendMessage(chatId, "👋 Welcome back! Type /help to see available commands.");
    } else {
      bot.sendMessage(chatId, "❌ Wrong password. Access denied.");
    }
    return;
  }

  // 🔒 If locked, block everything except /unlock
  if (!unlocked) {
    bot.sendMessage(chatId, "🔒 Bot is locked. Please unlock with `/unlock yourpassword`");
    return;
  }

  // 📌 Commands
  if (text === "/start") {
    bot.sendMessage(chatId, "🤖 Welcome! I'm your faucet bot. Type /help to see available commands.");
  } else if (text === "/help") {
    bot.sendMessage(chatId, "📌 Commands:\n/start - Start the bot\n/help - Show help\n/balance - Show your balance\n/claim - Claim reward");
  } else if (text === "/balance") {
    const username = msg.from?.username || "unknown";
    try {
      const response = await fetch(`http://localhost:3000/balance/${username}`);
      const data = await response.json();
      bot.sendMessage(chatId, `💰 @${username}, your balance is: ${data.balance ?? 0} coins`);
    } catch (error) {
      console.error("Error fetching balance:", error);
      bot.sendMessage(chatId, "⚠️ Couldn't fetch your balance right now.");
    }
  } else if (text === "/claim") {
    const username = msg.from?.username || "unknown";
    try {
      const response = await fetch(`http://localhost:3000/claim/${username}`);
      const data = await response.json();
      if (data.success) {
        bot.sendMessage(chatId, `${data.message}\n💰 Your new balance: ${data.balance}`);
      } else {
        bot.sendMessage(chatId, `${data.message}\n💰 Current balance: ${data.balance}`);
      }
    } catch (error) {
      console.error("Error claiming reward:", error);
      bot.sendMessage(chatId, "⚠️ Couldn't process your claim right now.");
    }
  } else {
    bot.sendMessage(chatId, `Hello ${msg.from?.first_name || "there"}, I received your message: "${text}"`);
  }
});

console.log("🤖 Bot is running... Use /unlock <password> to enable it.");

