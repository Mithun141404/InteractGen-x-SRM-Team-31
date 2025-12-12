import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY || "AIzaSyD1X6EOPxIDyaVvLvYPUVr82P5UsqfVq_Q";
const genAI = new GoogleGenerativeAI(API_KEY);

async function listModels() {
  try {
    // Note: listModels is not directly available on genAI instance in some versions, 
    // but let's try to use the model manager if available or just try a known model.
    // Actually, the SDK doesn't have a simple listModels method exposed on the top level easily in all versions.
    // Let's just try to run a simple prompt with gemini-1.5-flash and print the error details.
    const models = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-1.0-pro", "gemini-pro"];
    for (const modelName of models) {
        console.log(`Testing ${modelName}...`);
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Hello");
            console.log(`SUCCESS: ${modelName}`);
            break;
        } catch (e) {
            console.log(`FAILED: ${modelName}`);
        }
    }
  } catch (error) {
    console.error("Error:", error);
  }
}

listModels();
