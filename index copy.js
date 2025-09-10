import OpenAI from "openai";
import { getCurrentWeather, getLocation, tools } from "./tools"


// Option 1: Using OpenAI SDK (recommended)
export const openai = new OpenAI({
    baseURL: 'https://api.deepseek.com/v1',
    apiKey: import.meta.env.VITE_DEEPSEEK_API_KEY, // Fixed typo: was DEEPSPEED_API_KEY
    dangerouslyAllowBrowser: true
});

// const weather = await getCurrentWeather()
// const location = await getLocation()

const availableFunctions = {
    getCurrentWeather,
    getLocation
}
async function getChatResponse(chatMessages) {
    try {
        const response = await openai.chat.completions.create({
            model: "deepseek-chat",
            messages: chatMessages,
            tools
        });
        return response.choices[0];
    } catch (error) {
        console.error('Error:', error);
    }
}

async function agent(query) {
    const messages = [
        { role: "system", content: "You are a helpful AI agent. Give highly specific answers based on the information you're provided. Prefer to gather information with the tools provided to you rather than giving basic, generic answers." },
        { role: "user", content: query }
    ]

    const MAX_ITERATIONS = 5

    for (let i = 0; i < MAX_ITERATIONS; i++) {
        console.log(`Iteration #${i + 1}`)
        const response = await getChatResponse(messages)
        
        console.log(response)
        const { finish_reason: finishReason, message } = response
        const { tool_calls: toolCalls } = message
        messages.push(message)
        if (finishReason === "stop") {
            console.log(message.content)
            console.log("AGENT ENDING")
            return
        }else if (finishReason === "tool_calls") {  
            for (const toolCall of toolCalls) {
                const functionName = toolCall.function.name
                const functionToCall = availableFunctions[functionName]
                const functionArgs = JSON.parse(toolCall.function.arguments)
                const functionResponse = await functionToCall(functionArgs)
                console.log(functionResponse)
                messages.push({
                    tool_call_id: toolCall.id,
                    role: "tool",
                    name: functionName,
                    content: functionResponse
                })
            }
        }
    }

        /**
         * Challenge: 
         * Write the logic for the first part of our loop 
         * (if  condition)
         */
        //console.log(response.choices[0])
        
        // Check finish_reason
        // if "stop"
            // return the result
        // else if "tool_calls"
            // call functions
            // append results
            // continue
        
    }


        /**
         * Challenge:
         * Write the logic for the "tool_calls" finish reason. 
         * Console.log the function response.
         * Notes:
         * - Assume our functions won't ever have any arguments. We'll
         *   update this later
         * - Notice that "tool_calls" is an array, and account for that
         *   when writing your code
         * - Don't worry about pushing any messages to the messages array yet
         */
        
        
        // Check finish_reason
        // if "stop"
            // return the result
        // else if "tool_calls"
            // call functions
            // append results
            // continue
        
    // }


await agent("What's the current weather in my current location?")

/**
{
    "index": 0,
    "message": {
        "role": "assistant",
        "content": "As an AI, I don't have feelings, but I'm here to assist you with any questions or tasks you have. How can I help you today?"
    },
    "finish_reason": "stop"
}


{
    "index": 0,
    "message": {
        "role": "assistant",
        "content": null,
        "tool_calls": [
            {
                "id": "call_SDhXnJbvxSWwy1m1R1J43EmQ",
                "type": "function",
                "function": {
                    "name": "getLocation",
                    "arguments": "{}"
                }
            }
        ]
    },
    "finish_reason": "tool_calls"
}
 */

/* Result:
Iteration #1
›
{index: 0, message: {role: 'assistant', content: '', tool_calls: [{index: 0, id: 'call_0_2a143235-7005-4def-a199-d4a7fd2c426b', type: 'function', function: {name: 'getCurrentWeather', arguments: '{"location": "Tokyo"}'}}, {index: 1, id: 'call_1_43f79026-b568-4d72-9e30-dbc92ef62a57', type: 'function', function: {name: 'getCurrentWeather', arguments: '{"location": "New York City"}'}}, {index: 2, id: 'call_2_739a8f3e-fd96-42de-80d2-876a39101b68', type: 'function', function: {name: 'getCurrentWeather', arguments: '{"location": "Oslo"}'}}]}, logprobs: null, finish_reason: 'tool_calls'}
›
{"temperature":"75","unit":"F","forecast":"sunny"}
›
{"temperature":"75","unit":"F","forecast":"sunny"}
›
{"temperature":"75","unit":"F","forecast":"sunny"}
›
Iteration #2
›
{index: 0, message: {role: 'assistant', content: 'The current weather in: - **Tokyo**: 75°F, sunny - **New York City**: 75°F, sunny - **Oslo**: 75°F, sunny (Note: The weather data provided is identical for all three locations, which may not reflect real-time conditions. Let me know if you'd like me to verify or update the information.)'}, logprobs: null, finish_reason: 'stop'}
›
The current weather in: - **Tokyo**: 75°F, sunny - **New York City**: 75°F, sunny - **Oslo**: 75°F, sunny (Note: The weather data provided is identical for all three locations, which may not reflect real-time conditions. Let me know if you'd like me to verify or update the information.)
›
AGENT ENDING

*/