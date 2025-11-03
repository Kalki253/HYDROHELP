// services/geminiService.ts
import { GoogleGenAI, Type } from "@google/genai";
import { IssueCategory, IssueReport, FeedbackSentiment, ChatMessage } from '../types';
import { ISSUE_CATEGORIES } from '../constants';

const TEXT_MODEL = 'gemini-2.5-flash';
const CHAT_MODEL = 'gemini-2.5-flash'; // For real-time audio, would be 'gemini-2.5-flash-native-audio-preview-09-2025'

// Ensure the API_KEY is available. For browser environments, this typically
// means it's injected during the build process or provided globally.
// This example assumes process.env.API_KEY is defined.
const getGeminiClient = () => {
  if (!process.env.API_KEY) {
    console.error("Gemini API Key is not defined. Please ensure process.env.API_KEY is set.");
    // In a real application, you might throw an error or handle this more gracefully.
    // For this demo, we'll proceed but calls will likely fail.
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// Fix: Change return type from `Promise<IssueCategory | 'Other'>` to `Promise<IssueCategory>`
// as IssueCategory.Other already represents the string 'Other'.
export const suggestIssueCategory = async (description: string): Promise<IssueCategory> => {
  const ai = getGeminiClient();
  if (!ai) {
    console.warn("Gemini client not initialized due to missing API key. Returning 'Other' as fallback.");
    return IssueCategory.Other;
  }

  const categoryOptions = ISSUE_CATEGORIES.join(', ');

  const prompt = `Given the following issue description, suggest the single most appropriate category from the following options: ${categoryOptions}. If none of the options fit well, suggest 'Other'.

Issue Description: "${description}"

Respond with a JSON object in the format: {"category": "SuggestedCategory"}.`;

  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: {
              type: Type.STRING,
              description: `The suggested category from ${categoryOptions} or 'Other'.`,
            },
          },
          propertyOrdering: ["category"],
        },
      },
    });

    const jsonStr = response.text.trim();
    const result = JSON.parse(jsonStr);
    const suggestedCategory = result.category as IssueCategory;

    // Fix: Remove redundant '|| suggestedCategory === IssueCategory.Other' as ISSUE_CATEGORIES already includes it.
    if (ISSUE_CATEGORIES.includes(suggestedCategory)) {
      return suggestedCategory;
    } else {
      console.warn(`Gemini suggested an unrecognized category: "${suggestedCategory}". Falling back to 'Other'.`);
      return IssueCategory.Other;
    }
  } catch (error) {
    console.error('Error suggesting issue category with Gemini API:', error);
    return IssueCategory.Other; // Fallback in case of API error
  }
};

export const analyzeFeedbackSentiment = async (feedbackText: string): Promise<FeedbackSentiment> => {
  const ai = getGeminiClient();
  if (!ai) {
    console.warn("Gemini client not initialized due to missing API key. Returning 'Unknown' as fallback for sentiment.");
    return 'Unknown';
  }

  const prompt = `Analyze the sentiment of the following customer feedback and classify it as 'Positive', 'Negative', or 'Neutral'. If the sentiment is unclear or cannot be determined, classify it as 'Unknown'.

Feedback: "${feedbackText}"

Respond with a JSON object in the format: {"sentiment": "Classification"}.`;

  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: {
              type: Type.STRING,
              description: "The classified sentiment: 'Positive', 'Negative', 'Neutral', or 'Unknown'.",
              enum: ['Positive', 'Negative', 'Neutral', 'Unknown'],
            },
          },
          propertyOrdering: ["sentiment"],
        },
      },
    });

    const jsonStr = response.text.trim();
    const result = JSON.parse(jsonStr);
    const sentiment = result.sentiment as FeedbackSentiment;

    if (['Positive', 'Negative', 'Neutral', 'Unknown'].includes(sentiment)) {
      return sentiment;
    } else {
      console.warn(`Gemini returned an invalid sentiment: "${sentiment}". Falling back to 'Unknown'.`);
      return 'Unknown';
    }
  } catch (error) {
    console.error('Error analyzing feedback sentiment with Gemini API:', error);
    return 'Unknown'; // Fallback in case of API error
  }
};

export const getChatResponse = async (history: ChatMessage[]): Promise<string> => {
  const ai = getGeminiClient();
  if (!ai) {
    console.warn("Gemini client not initialized due to missing API key. Cannot provide chat response.");
    return "I'm sorry, I cannot respond at the moment. My AI services are unavailable.";
  }

  const chat = ai.chats.create({
    model: CHAT_MODEL,
    config: {
      systemInstruction: "You are a helpful and friendly chatbot for Hydro Help, a water supply issue reporting system. Provide concise and informative answers. If asked about reporting issues, guide the user to the 'Report New Issue' section. If asked about checking status, guide them to 'My Reports'. Avoid giving personal advice or performing actions beyond explaining the app.",
    },
  });

  // The chat object inherently manages the history.
  // We just need to send the latest user message.
  const lastUserMessage = history[history.length - 1].content;

  try {
    // Fix: Remove `contents: formattedHistory` as the `chat` object automatically maintains history.
    // Only the new `message` needs to be sent for the current turn.
    const response = await chat.sendMessageStream({
      message: lastUserMessage, // Send the last user message
    });

    let fullResponse = '';
    for await (const chunk of response) {
      if (chunk.text) {
        fullResponse += chunk.text;
      }
    }
    return fullResponse || "I'm having trouble generating a response right now. Please try again.";
  } catch (error) {
    console.error('Error getting chat response from Gemini API:', error);
    return "I apologize, but I encountered an error while processing your request. Please try again later.";
  }
};