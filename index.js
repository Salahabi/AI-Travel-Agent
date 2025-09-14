import OpenAI from "openai";
import { getCurrentWeather, getFlightBookingDetails, getHotelBookingDetails,tools } from "./tools"


export const openai = new OpenAI({
    baseURL: 'https://api.deepseek.com/v1',
    apiKey: import.meta.env.VITE_DEEPSEEK_API_KEY, // Fixed typo: was DEEPSPEED_API_KEY
    dangerouslyAllowBrowser: true
});


const availableFunctions = {
    getCurrentWeather,
    getHotelBookingDetails,
    getFlightBookingDetails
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
        { role: "system", content: "You are a helpful AI agent. Give highly specific answers based on the information you're provided. Prefer to gather information with the tools provided to you rather than giving basic, generic answers. Please stick to 20 to 30 words response only" },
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
            console.log("message.content", message.content)
            document.getElementById('summary-weather').textContent = message.content
            console.log("AGENT ENDING")
            return
        }else if (finishReason === "tool_calls") {  
            for (const toolCall of toolCalls) {
                const functionName = toolCall.function.name
                const functionToCall = availableFunctions[functionName]
                const functionArgs = JSON.parse(toolCall.function.arguments)
                const functionResponse = await functionToCall(functionArgs)
                console.log("functionName:", functionName)
                console.log("functionResponse:", functionResponse)
                if(functionName === "getFlightBookingDetails"){
                    document.getElementById('summary-flights').textContent = functionResponse
                    
                }else if(functionName === "getHotelBookingDetails"){
                    document.getElementById('summary-hotel').textContent = functionResponse
                }
                messages.push({
                    tool_call_id: toolCall.id,
                    role: "tool",
                    name: functionName,
                    content: JSON.stringify(functionResponse) //functionResponse
                })
            }
        }
    }
        
    }


// Simple three-screen navigation and control interactions
const screenWelcome = document.getElementById('screen-welcome')
const screenForm = document.getElementById('screen-form')
const screenSummary = document.getElementById('screen-summary')

const showScreen = (screen) => {
    ;[screenWelcome, screenForm, screenSummary].forEach(s => s.classList.remove('screen--active'))
    screen.classList.add('screen--active')
}

document.getElementById('btn-begin')?.addEventListener('click', () => {
    showScreen(screenForm)
})

// Stepper logic
const travellersValueEl = document.getElementById('travellers-count')
let travellers = 1

const updateTravellers = (next) => {
    travellers = Math.max(1, Math.min(9, next))
    travellersValueEl.textContent = String(travellers)
}

document.getElementById('travellers-decr')?.addEventListener('click', () => updateTravellers(travellers - 1))
document.getElementById('travellers-incr')?.addEventListener('click', () => updateTravellers(travellers + 1))

// Set default dates (today and +10 days) to resemble mock
const dateFrom = document.getElementById('date-from')
const dateTo = document.getElementById('date-to')
if (dateFrom && dateTo) {
    const today = new Date()
    const addDays = (d, n) => { const c = new Date(d); c.setDate(c.getDate() + n); return c }
    const toISO = (d) => d.toISOString().slice(0,10)
    dateFrom.value = toISO(today)
    dateTo.value = toISO(addDays(today, 11))
}

// Set default budget value
const budgetInput = document.getElementById('budget')
if (budgetInput) {
    budgetInput.value = '5000'
}

// Dummy handler for Plan button
document.getElementById('btn-plan')?.addEventListener('click', () => {
    // Get all form values
    const formData = {
        travellers: travellers,
        fromCity: document.getElementById('from-city')?.value || '',
        toCity: document.getElementById('to-city')?.value || '',
        dateFrom: document.getElementById('date-from')?.value || '',
        dateTo: document.getElementById('date-to')?.value || '',
        budget: document.getElementById('budget')?.value || ''
    }
    
    // Console log all the form data
    console.log('=== Trip Planning Form Data ===')
    console.log('Number of Travellers:', formData.travellers)
    console.log('Flying From:', formData.fromCity)
    console.log('Flying To:', formData.toCity)
    console.log('From Date:', formData.dateFrom)
    console.log('To Date:', formData.dateTo)
    console.log('Budget: $', formData.budget)
    console.log('===============================')
    
    // Populate the summary screen with form data
    populateTripSummary(formData)
    
    // Show the summary screen
    showScreen(screenSummary)

    agent(`I am planning a trip from ${formData.fromCity} to ${formData.toCity} for ${formData.travellers} travellers between ${formData.dateFrom} and ${formData.dateTo}. My budget is $${formData.budget}. Can you provide flight and hotel booking details along with the weather condition of the city I go to? plase provide the answer following this template: "You can expect the weather to be quite xxxx. Low will be xxx and high will be xxx".`)
})


// Function to populate trip summary with form data
const populateTripSummary = (data) => {
    // Format dates for display
    const formatDate = (dateStr) => {
        if (!dateStr) return 'Select Date'
        const date = new Date(dateStr)
        const day = date.getDate()
        const month = date.toLocaleDateString('en-US', { month: 'short' })
        const year = date.getFullYear().toString().slice(-2)
        return `${day}${getOrdinalSuffix(day)} ${month} ${year}`
    }
    
    const getOrdinalSuffix = (day) => {
        if (day > 3 && day < 21) return 'th'
        switch (day % 10) {
            case 1: return 'st'
            case 2: return 'nd'
            case 3: return 'rd'
            default: return 'th'
        }
    }
    
    // Update summary elements
    document.getElementById('summary-date-from').textContent = formatDate(data.dateFrom)
    document.getElementById('summary-date-to').textContent = formatDate(data.dateTo)
    
    // Show route only if both cities are entered, otherwise show placeholder
    if (data.fromCity && data.toCity) {
        document.getElementById('summary-route').textContent = `${data.fromCity} → ${data.toCity}`
    } else {
        document.getElementById('summary-route').textContent = 'From → To'
    }
    
    // Generate weather info based on destination
    const weatherInfo = `Downloading...`
    document.getElementById('summary-weather').textContent = weatherInfo
    
    // Generate flight info based on budget and travellers
    const flightInfo = `Downloading...`
    document.getElementById('summary-flights').textContent = flightInfo
    
    // Generate hotel info based on destination and budget
    const hotelInfo = `Loading best Hotel for ${data.toCity || 'your destination'}...`
    document.getElementById('summary-hotel').textContent = hotelInfo
}


// Get all book buttons
const bookButtons = document.querySelectorAll('.book-btn')

// Add event listeners to each book button
bookButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
        // Check if this is the hotel booking button (second one) or flight booking button (first one)
        const isHotelButton = button.closest('.section').querySelector('.section-title').textContent === 'Hotel'
        
        if (isHotelButton) {
            alert('Hotel Booking confirmed! (not really, this is just a demo)')
        } else {
            alert('Flight Booking confirmed! (not really, this is just a demo)')
        }
        
        showScreen(screenWelcome)
    })
})