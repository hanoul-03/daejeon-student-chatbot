import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { GoogleGenAI } from "@google/genai";
import { readFileSync } from "node:fs";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 3000);

const apiKey = process.env.GEMINI_API_KEY?.trim();
const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

let systemInstruction = "";
for (const candidate of ["./prompt.txt", "./prompt", "./prompt.txt.txt"]) {
  try {
    const content = readFileSync(new URL(candidate, import.meta.url), "utf8").trim();
    if (content) {
      systemInstruction = content;
      break;
    }
  } catch {
    // 다음 후보 확인
  }
}

const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

app.use(
  helmet({
    contentSecurityPolicy: false
  })
);
app.use(express.json({ limit: "50kb" }));
app.use(express.static("public"));

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요." }
});

app.post("/api/chat", chatLimiter, async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: ".env 파일에 GEMINI_API_KEY를 먼저 입력해 주세요."
      });
    }

    if (!systemInstruction) {
      return res.status(500).json({
        error: "prompt.txt 파일이 비어 있거나 찾을 수 없습니다."
      });
    }

    const { message, history = [] } = req.body ?? {};
    if (typeof message !== "string" || !message.trim() || message.length > 4000) {
      return res.status(400).json({
        error: "메시지를 입력해 주세요. (최대 4,000자)"
      });
    }

    const contents = [
      ...(Array.isArray(history)
        ? history
            .filter(
              (item) =>
                item &&
                ["user", "model"].includes(item.role) &&
                typeof item.text === "string"
            )
            .slice(-10)
            .map((item) => ({
              role: item.role,
              parts: [{ text: item.text.slice(0, 4000) }]
            }))
        : []),
      {
        role: "user",
        parts: [{ text: message.trim() }]
      }
    ];

    const response = await ai.models.generateContent({
      model: modelName,
      contents,
      config: {
        systemInstruction
      }
    });

    res.json({
      answer: response.text?.trim() || "답변을 생성하지 못했습니다."
    });
  } catch (error) {
    console.error("Gemini API error:", error);
    const status = error?.status ? ` (코드: ${error.status})` : "";
    res.status(500).json({
      error: `AI 응답 중 문제가 발생했습니다${status}. .env 파일의 GEMINI_API_KEY와 모델 설정을 확인해 주세요.`
    });
  }
});

app.listen(port, () => {
  console.log(`챗봇 서버가 실행되었습니다: http://localhost:${port}`);
  console.log(`적용된 모델: ${modelName}`);
  console.log(`프롬프트 로드 상태: ${systemInstruction ? "정상 (" + systemInstruction.length + "자)" : "실패"}`);
});
