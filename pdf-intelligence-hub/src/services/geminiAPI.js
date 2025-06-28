// Gemini AI API service

export const callGemini = async (prompt, expectJson = false) => {
  try {
    const chatHistory = [{ role: "user", parts: [{ text: prompt }] }];
    const payload = { contents: chatHistory };
    
    // The API key should be set via environment variable
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`API Error: ${response.status} ${response.statusText} - ${errorBody}`);
    }

    const result = await response.json();

    if (result.candidates && result.candidates.length > 0 &&
        result.candidates[0].content && result.candidates[0].content.parts &&
        result.candidates[0].content.parts.length > 0) {
      
      const text = result.candidates[0].content.parts[0].text;
      
      if (expectJson) {
        // More robust JSON parsing
        let jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();

        const arrayStartIndex = jsonString.indexOf('[');
        const objectStartIndex = jsonString.indexOf('{');

        let startIndex = -1;

        if (arrayStartIndex !== -1 && objectStartIndex !== -1) {
            startIndex = Math.min(arrayStartIndex, objectStartIndex);
        } else if (arrayStartIndex !== -1) {
            startIndex = arrayStartIndex;
        } else {
            startIndex = objectStartIndex;
        }
        
        if (startIndex !== -1) {
            jsonString = jsonString.substring(startIndex);
        }

        try {
            return JSON.parse(jsonString);
        } catch (e) {
            console.error("Failed to parse JSON response from Gemini. Raw text:", text);
            console.error("Attempted to parse:", jsonString);
            throw new Error(`AI returned malformed JSON. Parse error: ${e.message}`);
        }
      }
      return text;

    } else {
      console.warn("Gemini response was empty or malformed", result);
      if (result.promptFeedback && result.promptFeedback.blockReason) {
        throw new Error(`Request was blocked due to: ${result.promptFeedback.blockReason}`);
      }
      throw new Error("Received an empty or invalid response from the Gemini API.");
    }
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw new Error(`Gemini AI Error: ${error.message}`);
  }
};