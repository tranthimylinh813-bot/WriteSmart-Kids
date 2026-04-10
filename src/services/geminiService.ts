import { SpeakingFeedback } from "../types";

export async function gradeSpeaking(audioBase64: string, expectedText: string): Promise<SpeakingFeedback> {
  const prompt = `You are an English teacher for kids (Grade 3-5). 
            The student was asked to say: "${expectedText}".
            Analyze the provided audio and grade their speaking.
            
            IMPORTANT: 
            - Ignore punctuation differences (e.g., "hello!" vs "hello").
            - Accept both full forms and contractions (e.g., "does not" vs "doesn't").
            - Focus on clarity and correct word usage for their age level.

            Provide a score out of 100, the transcription of what they said, 
            encouraging feedback, and specific pronunciation tips.
            Return the result in JSON format.`;

  const response = await fetch("/api/gemini", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      audio: audioBase64,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to grade speaking");
  }

  const data = await response.json();
  return JSON.parse(data.text);
}
