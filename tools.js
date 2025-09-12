// export async function getCurrentWeather({ location, unit = "celsius" }) {
//     const weather = {
//         location,
//         temperature: "75",
//         unit,
//         forecast: "sunny"
//     }
//     return JSON.stringify(weather)
// }

export async function getCurrentWeather({ lon, lat, unit = "fahrenheit" }) {
    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${import.meta.env.VITE_WEATHER_API_KEY}&units=${unit === "celsius" ? "metric" : "imperial"}`);
        const data = await response.json();
        console.log('Weather data (Node.js):', data);
        return data;
    } catch (error) {
        console.error('Error in Node.js:', error);
    }
}
// export async function getLocation() {
//     return "San Diego, CA"
// }

// export async function getLocation() {
//   try {
//     const response = await fetch('https://ipapi.co/json/')
//     const text = await response.json()
//     return JSON.stringify(text)
//   } catch (err) {
//     console.log(err)
//   }
// }

// CORS-friendly location function using a different approach
export async function getLocation() {
    try {
        // Option 1: Use browser's geolocation API (requires user permission)
        if (navigator.geolocation) {
            return new Promise((resolve) => {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const location = {
                            latitude: position.coords.latitude,
                            longitude: position.coords.longitude,
                            city: "Unknown City", // Would need reverse geocoding for actual city
                            country: "Unknown Country"
                        }
                        resolve(JSON.stringify(location))
                    },
                    (error) => {
                        console.log("Geolocation error:", error)
                        // Fallback to default location
                        const fallbackLocation = {
                            city: "San Francisco",
                            country: "US",
                            note: "Using fallback location due to geolocation error"
                        }
                        resolve(JSON.stringify(fallbackLocation))
                    }
                )
            })
        } else {
            // Fallback if geolocation is not supported
            const fallbackLocation = {
                city: "San Francisco", 
                country: "US",
                note: "Geolocation not supported, using fallback location"
            }
            return JSON.stringify(fallbackLocation)
        }
    } catch (err) {
        console.log("Location error:", err)
        // Return fallback location as string
        const fallbackLocation = {
            city: "San Francisco",
            country: "US", 
            note: "Error getting location, using fallback"
        }
        return JSON.stringify(fallbackLocation)
    }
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
                    lon: {
                        type: "string",
                        description: "The location longitude from where to get the weather"
                    },
                    lat: {
                        type: "string",
                        description: "The location latitude from where to get the weather"
                    },
                    unit: {
                        type: "string",
                        enum: ["celsius", "fahrenheit"]
                    }
                },
                required: ["location"]
            }
        }
    },
    {
        type: "function",
        function: {
            name: "getLocation",
            description: "Get the user's current location",
            parameters: {
                type: "object",
                properties: {}
            }
        }
    },
]