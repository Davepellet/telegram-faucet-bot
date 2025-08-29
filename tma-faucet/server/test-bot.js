import fetch from "node-fetch";

const BOT_TOKEN = process.env.BOT_TOKEN;

async function testBot() {
  if (!BOT_TOKEN) {
    console.error("BOT_TOKEN is missing");
    process.exit(1);
  }

  const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getMe`);
  const data = await response.json();

  if (data.ok) {
    console.log("✅ Bot Info:", data.result);
  } else {
    console.error("❌ Failed to fetch bot info");
  }
}

testBot();
