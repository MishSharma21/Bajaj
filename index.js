import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// -------- Middleware --------
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// -------- Utils --------
const isPrime = (num) => {
  if (num <= 1) return false;
  for (let i = 2; i <= Math.sqrt(num); i++) {
    if (num % i === 0) return false;
  }
  return true;
};

const getGCD = (a, b) => (b === 0 ? a : getGCD(b, a % b));
const getLCM = (a, b) => (a * b) / getGCD(a, b);

// -------- Routes --------
app.get("/health", (req, res) => {
  res.json({
    is_success: true,
    official_email: "mishthy0739.be23@chitkara.edu.in"
  });
});

app.post("/bfhl", async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        is_success: false,
        error: "Invalid JSON body"
      });
    }

    const operation = Object.keys(req.body)[0];
    const payload = req.body[operation];
    let data;

    switch (operation) {
      case "fibonacci": {
        if (!Number.isInteger(payload) || payload < 0) {
          throw new Error("Invalid fibonacci input");
        }
        let a = 0, b = 1;
        data = [];
        for (let i = 0; i < payload; i++) {
          data.push(a);
          [a, b] = [b, a + b];
        }
        break;
      }

      case "prime": {
        if (!Array.isArray(payload)) {
          throw new Error("Prime expects array");
        }
        data = payload.filter(n => Number.isInteger(n) && isPrime(n));
        break;
      }

      case "lcm": {
        if (!Array.isArray(payload) || payload.length === 0) {
          throw new Error("LCM expects array");
        }
        data = payload.reduce((x, y) => getLCM(x, y));
        break;
      }

      case "hcf": {
        if (!Array.isArray(payload) || payload.length === 0) {
          throw new Error("HCF expects array");
        }
        data = payload.reduce((x, y) => getGCD(x, y));
        break;
      }

      case "AI": {
      if (typeof payload !== "string") {
        throw new Error("AI expects string");
      }

      const response = await axios.post(
        "https://api.cohere.com/v1/chat",
        {
           model: "command-r-08-2024",
          message: payload,
          temperature: 0.3
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.COHERE_API_KEY}`,
            "Content-Type": "application/json"
          }
        }
      );

      data = response.data.text.trim();
      break;
    }

      default:
        throw new Error("Unsupported operation");
    }

    res.json({
      is_success: true,
      official_email: "mishthy0739.be23@chitkara.edu.in",
      data
    });

  } catch (err) {
    res.status(500).json({
      is_success: false,
      error: err.response?.data || err.message
    });
  }
});

// -------- Start Server --------
app.listen(PORT, () => {
  console.log(`>>> Server is humming along on port ${PORT}`);
});
