// ===============================
// INSTAGRAM GROWTH TELEGRAM BOT
// SINGLE FILE VERSION
// ===============================

const fs = require("fs")

// ===============================
// ADD YOUR KEYS HERE
// ===============================

const TELEGRAM_BOT_TOKEN = "PASTE_TELEGRAM_BOT_TOKEN_HERE"
const OPENAI_API_KEY = "PASTE_OPENAI_API_KEY_HERE"

// ===============================

const TELEGRAM_API = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}`

let profiles = {}
let onboarding = {}
let offset = 0

const PROFILE_FILE = "profiles.json"

if (fs.existsSync(PROFILE_FILE)) {
  profiles = JSON.parse(fs.readFileSync(PROFILE_FILE))
}

function saveProfiles() {
  fs.writeFileSync(PROFILE_FILE, JSON.stringify(profiles, null, 2))
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms))
}

// ===============================
// STARTUP ANIMATION
// ===============================

async function startup() {

console.clear()

console.log("🚀 Starting Instagram Growth AI Bot")

for (let i=0;i<=20;i++){
const bar="█".repeat(i)+"-".repeat(20-i)
process.stdout.write(`\rLoading [${bar}]`)
await sleep(60)
}

console.log("\n🤖 AI Loaded")
console.log("📈 Growth Engine Ready")
console.log("✅ Bot Online\n")

}

// ===============================
// TELEGRAM FUNCTIONS
// ===============================

async function sendMessage(chatId,text){

const chunks=text.match(/[\s\S]{1,4000}/g)||[]

for(const chunk of chunks){

await fetch(`${TELEGRAM_API}/sendMessage`,{
method:"POST",
headers:{'Content-Type':'application/json'},
body:JSON.stringify({
chat_id:chatId,
text:chunk
})
})

}

}

async function typing(chatId){

await fetch(`${TELEGRAM_API}/sendChatAction`,{
method:"POST",
headers:{'Content-Type':'application/json'},
body:JSON.stringify({
chat_id:chatId,
action:"typing"
})
})

}

// ===============================
// AI REQUEST
// ===============================

async function askAI(prompt){

const res=await fetch("https://api.openai.com/v1/chat/completions",{

method:"POST",

headers:{
"Content-Type":"application/json",
Authorization:`Bearer ${OPENAI_API_KEY}`
},

body:JSON.stringify({
model:"gpt-4o-mini",
messages:[{role:"user",content:prompt}]
})

})

const data=await res.json()

return data.choices?.[0]?.message?.content||"AI error"

}

// ===============================
// PROFILE CONTEXT
// ===============================

function profileContext(userId){

const p=profiles[userId]

if(!p) return ""

return `
You are an Instagram growth expert.

User niche: ${p.niche}
Creators they admire: ${p.creators}
Target audience: ${p.audience}
Language: ${p.language}

Give practical Instagram growth advice.
`

}

// ===============================
// COMMAND HANDLER
// ===============================

async function handleCommand(chatId,userId,text){

if(text==="/profile"){

const p=profiles[userId]

if(!p){
return sendMessage(chatId,"No profile yet. Use /start")
}

return sendMessage(chatId,`

Your Profile

Niche: ${p.niche}
Creators: ${p.creators}
Audience: ${p.audience}
Language: ${p.language}

`)
}

// START SETUP

if(text==="/start"||text==="/setup"){

onboarding[userId]={step:1,data:{}}

return sendMessage(chatId,"1️⃣ What is your Instagram niche?")

}

// REQUIRE PROFILE

if(!profiles[userId]){
return sendMessage(chatId,"Please run /start first.")
}

const context=profileContext(userId)

// ===============================
// COMMANDS
// ===============================

if(text.startsWith("/trends")){

typing(chatId)

const prompt=context+`

Give 8 trending Instagram content ideas.
`

const ai=await askAI(prompt)

return sendMessage(chatId,ai)

}

if(text.startsWith("/hashtags")){

const topic=text.replace("/hashtags","")

typing(chatId)

const prompt=context+`

Give 30 Instagram hashtags for ${topic}

10 high volume
10 medium
10 niche

`

const ai=await askAI(prompt)

return sendMessage(chatId,ai)

}

if(text.startsWith("/caption")){

const idea=text.replace("/caption","")

typing(chatId)

const prompt=context+`

Write 3 Instagram captions for ${idea}

1 short
1 storytelling
1 long

`

const ai=await askAI(prompt)

return sendMessage(chatId,ai)

}

if(text.startsWith("/hook")){

const topic=text.replace("/hook","")

typing(chatId)

const prompt=context+`

Give 10 viral reel hooks for ${topic}

`

const ai=await askAI(prompt)

return sendMessage(chatId,ai)

}

if(text==="/calendar"){

typing(chatId)

const prompt=context+`

Create a 7 day Instagram content calendar with:

Idea
Hook
Best posting time
Hashtags

`

const ai=await askAI(prompt)

return sendMessage(chatId,ai)

}

if(text==="/besttimes"){

typing(chatId)

const prompt=context+`

What are the best Instagram posting times for this niche?

`

const ai=await askAI(prompt)

return sendMessage(chatId,ai)

}

if(text==="/tips"){

typing(chatId)

const prompt=context+`

Give 10 Instagram growth hacks.

`

const ai=await askAI(prompt)

return sendMessage(chatId,ai)

}

if(text==="/report"){

typing(chatId)

const prompt=context+`

Create a weekly Instagram strategy report including

niche analysis
creator analysis
5 action steps

`

const ai=await askAI(prompt)

return sendMessage(chatId,ai)

}

// ===============================
// FREE QUESTION
// ===============================

typing(chatId)

const prompt=context+`

User question: ${text}

Answer clearly.

`

const ai=await askAI(prompt)

sendMessage(chatId,ai)

}

// ===============================
// MESSAGE HANDLER
// ===============================

async function handleMessage(msg){

const chatId=msg.chat.id
const userId=msg.from.id
const text=msg.text

// ===============================
// ONBOARDING FLOW
// ===============================

if(onboarding[userId]){

const flow=onboarding[userId]

if(flow.step===1){
flow.data.niche=text
flow.step=2
return sendMessage(chatId,"2️⃣ Which creators do you admire?")
}

if(flow.step===2){
flow.data.creators=text
flow.step=3
return sendMessage(chatId,"3️⃣ Who is your target audience?")
}

if(flow.step===3){
flow.data.audience=text
flow.step=4
return sendMessage(chatId,"4️⃣ What language do you create content in?")
}

if(flow.step===4){

flow.data.language=text

profiles[userId]=flow.data

saveProfiles()

delete onboarding[userId]

return sendMessage(chatId,"✅ Profile saved! Use /trends /hashtags /caption")

}

}

// ===============================

handleCommand(chatId,userId,text)

}

// ===============================
// TELEGRAM LONG POLLING
// ===============================

async function poll(){

while(true){

const res=await fetch(`${TELEGRAM_API}/getUpdates?timeout=30&offset=${offset}`)

const data=await res.json()

for(const update of data.result){

offset=update.update_id+1

if(update.message?.text){
handleMessage(update.message)
}

}

}

}

// ===============================

startup()

poll()
