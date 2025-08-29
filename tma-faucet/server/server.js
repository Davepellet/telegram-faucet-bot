import express from "express";
import cors from "cors";

const app = express();
const PORT = 3000;

// In-memory balances
const balances = {};

app.use(cors());
app.use(express.json());

// Middleware: log every request
app.use((req, res, next) => {
  console.log(`➡️  ${req.method} ${req.url} from ${req.ip}`);
  next();
});

// Check balance
app.get("/balance/:username", (req, res) => {
  const { username } = req.params;
  if (!balances[username]) balances[username] = 0;

  console.log(`💰 Balance check for ${username}: ${balances[username]} coins`);

  res.json({ balance: balances[username] });
});

// Claim reward
app.get("/claim/:username", (req, res) => {
  const { username } = req.params;
  if (!balances[username]) balances[username] = 0;

  balances[username] += 10;

  console.log(`🎉 ${username} claimed 10 coins. New balance: ${balances[username]}`);

  res.json({
    success: true,
    message: "🎉 You claimed 10 coins!",
    balance: balances[username],
  });
});

app.listen(PORT, () => {
  console.log(`🚀 API running on http://localhost:${PORT}`);
});
