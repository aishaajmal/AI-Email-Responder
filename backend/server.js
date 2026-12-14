
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
    res.json({
        message: "AI Email Responder Backend is running!"
    });
});

app.post("/api/generate-reply", async (req, res) => {
    try {
        const { subject, sender, emailText } = req.body;

        if (!emailText || !emailText.trim()) {
            return res.status(400).json({
                error: "Email text is required."
            });
        }

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                error: "Gemini API key is missing."
            });
        }

        const prompt = `
You are a professional email assistant.

Generate a polite and professional reply to this email.

Subject: ${subject || "Not provided"}
Sender: ${sender || "Not provided"}

Email:
${emailText}

Return only the suggested reply.
Do not invent facts or commitments.
`;

        const response = await fetch(
           "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": apiKey
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [{ text: prompt }]
                        }
                    ]
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error(data);
            return res.status(502).json({
                error: "AI service request failed."
            });
        }

        const reply = data.candidates?.[0]?.content?.parts
            ?.map(part => part.text || "")
            .join("")
            .trim();

        if (!reply) {
            return res.status(502).json({
                error: "No reply generated."
            });
        }

        res.json({ reply });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Internal server error."
        });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
