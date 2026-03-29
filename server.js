
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

let requestCount = 0;


app.post("/explain", async (req, res) => {
	const { code, level, style } = req.body;

	if (requestCount > 20) {
		return res.json({ explanation: "Daily limit reached" });
	}
	requestCount++;

	try {


		// Choose prompt based on level and style
		let prompt = "";
		let styleInstructions = "";
		if (style === "summary") {
			styleInstructions = `\n- Only provide a concise summary and a short 'Why it matters' section.`;
		} else if (style === "step") {
			styleInstructions = `\n- Provide a step-by-step breakdown, and after each step, add a 'Why it matters' explanation.`;
		} else if (style === "deepdive") {
			styleInstructions = `\n- Start with a 2-3 sentence summary. Use clear headings and bullet points. For each best practice or warning, add a short 'Why it matters'. Highlight security, performance, accessibility, and i18n issues with emojis. Use collapsible sections (<details> in markdown/HTML) for advanced details.`;
		} else if (style === "issues") {
			styleInstructions = `\n- Only list and explain key issues (security, performance, accessibility, i18n), each with a 'Why it matters'.`;
		}

		if (level === "5yo") {
			prompt = `Explain this code like I'm 5 years old.${styleInstructions}`;
		} else if (level === "beginner") {
			prompt = `Explain this code for a beginner software developer.${styleInstructions}`;
		} else if (level === "expert") {
			prompt = `Explain this code for an expert developer. Focus on technical details, edge cases, and best practices.${styleInstructions}`;
		} else {
			prompt = `Explain this code simply and clearly.${styleInstructions}`;
		}

		const response = await fetch(
			"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + process.env.GEMINI_API_KEY,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					contents: [
						{
							parts: [
								{
									text: `${prompt}\n\nCode:\n${code}`
								}
							]
						}
					]
				})
			}
		);

		const data = await response.json();

		const text =
			data.candidates?.[0]?.content?.parts?.[0]?.text ||
			"No response";

		res.json({ explanation: text });
	} catch (err) {
		res.status(500).json({ error: "Something went wrong" });
	}
});

app.listen(3000, () => {
	console.log("Server running on port 3000");
});
