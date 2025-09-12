
export async function getCurrentWeather({ city, unit = "celsius" }) {
    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${import.meta.env.VITE_WEATHER_API_KEY}&units=${unit === "celsius" ? "metric" : "imperial"}`);
        const data = await response.json();
        console.log('Weather data (Node.js):', data);
        return data;
    } catch (error) {
        console.error('Error in Node.js:', error);
    }
}

export async function getBookingDetails() {
        return "The best airline for your trip is AirExample. The best hotel is HotelExample. The total cost for flights and accommodation is $1200.";
}
export const tools = [
    {
        type: "function",
        function: {
            name: "getCurrentWeather",
            description: "Get the current weather",
            parameters: {
                type: "object",
                properties: {
                    city: {
                        type: "string",
                        description: "The city name from where to get the weather"
                    }
                },
                required: ["city"]
            }
        }
    },
    {
        type: "function",
        function: {
            name: "getBookingDetails",
            description: "Get the flight and hotel booking details",
            parameters: {
                type: "object",
                properties: {}
            }
        }
    },
]