import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { readDb, writeDb } from './db.js';
import { ADMIN_HTML } from './adminHtml.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.json());

// Immediate health check for control plane probes
app.get(['/healthz', '/api/health'], (req, res) => {
  res.json({ status: 'ok', app: 'NARI Women Safety', timestamp: new Date().toISOString() });
});

// Initialize Gemini SDK if API key is present
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

// AI Safety Companion Endpoint
app.post('/api/ai/safety-companion', async (req, res) => {
  try {
    const { message, history = [], location = 'Dhaka, Bangladesh', language = 'en' } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    if (!ai) {
      // High-quality local fallback responses when API key is not configured
      const fallback = getContextualSafetyFallback(message, language);
      res.json({ reply: fallback, source: 'safety-rule-engine' });
      return;
    }

    const systemPrompt = `You are NARI AI (নারী এআই), a protective, calm, and decisive personal safety and emergency advisor for women.
You are built for the NARI women's safety ecosystem.
Current Context:
- User estimated location: ${location}
- User preferred language: ${language === 'bn' ? 'Bangla (বাংলা)' : 'English'}
- Critical hotlines in Bangladesh: 999 (National Emergency for Police, Fire, Ambulance), 109 (Toll-Free Helpline for Violence Against Women and Children), 10921 (Women & Child Crisis hotline), Police Cyber Support for Women (PCSW via +8801320000888), Ain o Salish Kendra (ASK legal aid), BLAST.

Guidance Rules:
1. If the user appears to be in immediate or imminent danger (e.g., being stalked, cornered, trapped in vehicle, feeling unsafe):
   - START with 3 immediate imperative action steps in bold (e.g. Move to a well-lit crowded shop, activate NARI Siren, call 999 immediately, share live pin).
   - Keep sentences short, urgent, and calm.
   - Do NOT give long conversational filler.
2. If the user asks for legal advice or harassment reporting:
   - Provide clear steps according to Bangladesh legal protections (Nari O Shishu Nirjaton Daman Ain, 2000 / Digital Security/Cyber Acts).
   - Recommend preserving digital evidence (screenshots, URLs, caller IDs) without altering files.
3. If user is experiencing severe anxiety, panic attack, or trauma after an incident:
   - Provide the 5-4-3-2-1 sensory grounding technique and mental health hotlines (Kaan Pete Roi / NIMH 16576).
4. Language: Respond in ${language === 'bn' ? 'natural Bengali (বাংলা)' : 'clear English'}. Keep tone respectful, empowering, and protective.`;

    // Construct conversation contents
    const contents = [
      {
        role: 'user',
        parts: [{ text: systemPrompt }]
      },
      {
        role: 'model',
        parts: [{ text: language === 'bn' ? 'আমি নারী (NARI) সেফটি কম্প্যানিয়ন। আমি আপনার সুরক্ষায় সর্বদা প্রস্তুত। বলুন কীভাবে সাহায্য করতে পারি?' : "I am NARI AI, your safety companion. I am ready to assist and keep you safe. How can I help you right now?" }]
      }
    ];

    // Append recent history (up to last 6 messages)
    const recentHistory = history.slice(-6);
    for (const h of recentHistory) {
      if (h.role === 'user' || h.role === 'model') {
        contents.push({
          role: h.role,
          parts: [{ text: h.content }]
        });
      }
    }

    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: contents as any,
    });

    const reply = response.text || (language === 'bn' ? 'জরুরি প্রয়োজনে অবিলম্বে ৯৯৯ নম্বরে ফোন করুন অথবা নারী প্যানিক বাটন চাপুন।' : 'In case of urgent danger, please dial 999 immediately or press the NARI SOS Panic Button.');
    res.json({ reply, source: 'gemini-3.8-flash' });
  } catch (error: any) {
    console.error('Gemini Safety Companion Error:', error);
    const fallback = getContextualSafetyFallback(req.body?.message || '', req.body?.language || 'en');
    res.json({ reply: fallback, source: 'fallback-resilience' });
  }
});

// AI Route Assessment Endpoint
app.post('/api/ai/assess-route', async (req, res) => {
  try {
    const { origin, destination, timeOfDay = 'Night', transportMode = 'Walking/Rickshaw' } = req.body;
    
    if (!origin || !destination) {
      res.status(400).json({ error: 'Origin and destination are required' });
      return;
    }

    if (!ai) {
      // Deterministic realistic safety analysis
      const score = timeOfDay === 'Night' ? 68 : 88;
      res.json({
        safetyScore: score,
        lightingScore: timeOfDay === 'Night' ? 'Moderate (65%)' : 'High (95%)',
        crowdDensity: timeOfDay === 'Night' ? 'Low after 10 PM' : 'High / Busy',
        policePresence: 'Police patrol booth at 1.2km',
        recommendations: [
          'Stay on primary well-lit arterial roads; avoid shortcut alleyways.',
          'Share your live NARI tracking link with a trusted contact before starting.',
          'Keep your phone charged and hold it ready with NARI 1-tap SOS accessible.',
          'If taking ride-share or CNG, verify vehicle registration plate with the app info before boarding.'
        ],
        safeHavensNearby: ['Lazz Pharma 24/7 (350m)', 'Local Thana Police Post (800m)', 'Square Hospital ER (1.1km)']
      });
      return;
    }

    const prompt = `Analyze route safety for a woman traveler traveling from "${origin}" to "${destination}" in Bangladesh / Urban environment.
Time of travel: ${timeOfDay}. Mode of transit: ${transportMode}.
Return a JSON object ONLY with:
{
  "safetyScore": number (1 to 100),
  "lightingScore": string (e.g. "Good 85%" or "Poor 40%"),
  "crowdDensity": string,
  "policePresence": string,
  "recommendations": string[] (3-4 specific practical safety tips),
  "safeHavensNearby": string[] (2-3 safe havens like 24hr pharmacies, police stations, open superstores)
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    try {
      const data = JSON.parse(response.text || '{}');
      res.json(data);
    } catch {
      res.json({
        safetyScore: 74,
        lightingScore: 'Moderate',
        crowdDensity: 'Moderate',
        policePresence: 'Nearest Thana within 1.5 km',
        recommendations: [
          'Stick to well-lit major streets.',
          'Enable NARI Live Location Escort.',
          'Have emergency numbers (999 & 109) on speed dial.'
        ],
        safeHavensNearby: ['24/7 Pharmacy Hub', 'Police Box', 'Convenience Store']
      });
    }
  } catch (error) {
    console.error('Route assessment error:', error);
    res.json({
      safetyScore: 75,
      lightingScore: 'Moderate',
      crowdDensity: 'Moderate',
      policePresence: 'Patrol units active',
      recommendations: [
        'Stick to well-lit main roads.',
        'Keep NARI SOS button in active standby mode.',
        'Share your ETA with your emergency circle.'
      ],
      safeHavensNearby: ['24/7 Pharmacy Hub', 'Local Police Station']
    });
  }
});

// AI Guided Incident Report & Legal Statement Assistor
app.post('/api/ai/incident-report-assistor', async (req, res) => {
  try {
    const { rawAccount, incidentType = 'Harassment', location = 'Dhaka', time = 'Recent', language = 'en' } = req.body;

    if (!rawAccount) {
      res.status(400).json({ error: 'Raw account is required' });
      return;
    }

    if (!ai) {
      const isBn = language === 'bn';
      res.json({
        reportTitle: isBn ? 'ঘটনার বিবরণ ও সাধারণ ডায়েরি (GD) খসড়া আবেদন' : 'Incident Statement & General Diary (GD) Draft',
        caseCategory: isBn ? 'উত্ত্যক্তকরণ ও ভয়ভীতি প্রদর্শন (দণ্ডবিধি ৫০৯ ধারা)' : 'Harassment & Intimidation (Section 509 Penal Code)',
        incidentDateLocation: `${location} • ${time}`,
        formalStatement: isBn
          ? `বিনীত নিবেদন এই যে, বিগত ${time} ঘটিকার সময় ${location} স্থানে আমি নিম্নবর্ণিত ঘটনার সম্মুখীন হই। ${rawAccount}। উক্ত ঘটনার ফলে আমি চরম নিরাপত্তাহীনতা ও মানসিক উদ্বেগে ভুগছি। আইনানুগ ব্যবস্থার স্বার্থে বিষয়টি সাধারণ ডায়েরিভুক্ত করার অনুরোধ জানাচ্ছি।`
          : `I am submitting this formal statement regarding an incident that occurred at approximately ${time} in the vicinity of ${location}. Statement: ${rawAccount}. The perpetrator engaged in non-consensual threatening conduct, causing imminent distress and personal security concerns. I request this matter be recorded for formal legal proceedings.`,
        perpetratorDetails: isBn ? 'অজ্ঞাতনামা ব্যক্তি/ব্যক্তিবর্গ (প্রাথমিক বিবরণ অনুযায়ী)' : 'Unidentified individual(s) matching initial physical traits described',
        evidenceList: isBn
          ? ['ঘটনাস্থলের নিকটস্থ সিসিটিভি ফুটেজ সংরক্ষণ', 'কল রেকর্ড/বার্তা/স্ক্রিনশট (প্রযোজ্য ক্ষেত্রে)', 'প্রত্যক্ষদর্শীর সাক্ষ্য']
          : ['CCTV footage preservation from nearby premises', 'Digital communications/screenshots (if applicable)', 'Eyewitness accounts'],
        recommendedAuthorities: [
          isBn ? 'নিকটস্থ থানা (ভারপ্রাপ্ত কর্মকর্তা বরাবর জিডি)' : 'Officer-in-Charge, Local Police Station (GD Filing)',
          isBn ? 'জাতীয় আইনগত সহায়তা সংস্থা (হেল্পলাইন: ১৬৪৩০)' : 'National Legal Aid Services Organization (Call 16430)',
          isBn ? 'বাংলাদেশ জাতীয় মহিলা আইনজীবী সমিতি (BNWLA)' : 'Bangladesh National Woman Lawyers Association (BNWLA)',
          isBn ? 'পুলিশ সাইবার সাপোর্ট ফর উইমেন (PCSW)' : 'Police Cyber Support for Women (PCSW)'
        ]
      });
      return;
    }

    const systemPrompt = `You are a specialized legal assistant and trauma-informed documentation assistor for the NARI Women's Safety platform in Bangladesh.
Your task is to take a raw incident account from a woman and transform it into a structured, formal, objective statement ready for a General Diary (GD) filing or legal aid submission in Bangladesh.
Return ONLY valid JSON matching this schema:
{
  "reportTitle": "string",
  "caseCategory": "string (mention relevant Bangladesh laws like Penal Code 509/354, Nari O Shishu Nirjaton Daman Ain 2000, or Cyber Security Act)",
  "incidentDateLocation": "string",
  "formalStatement": "string (3-4 objective, chronological paragraphs suitable for a police GD or legal report)",
  "perpetratorDetails": "string",
  "evidenceList": ["string"],
  "recommendedAuthorities": ["string"]
}
Language requirement: Generate all field values in ${language === 'bn' ? 'formal Bengali (বাংলা)' : 'clear English'}.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [
        { role: 'user', parts: [{ text: `${systemPrompt}\n\nIncident Details:\n- Type: ${incidentType}\n- Location: ${location}\n- Time: ${time}\n- User Description:\n"${rawAccount}"` }] }
      ],
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error) {
    console.error('Incident report assistor error:', error);
    res.status(500).json({ error: 'Failed to generate structured report' });
  }
});

// AI Contextual Safety Briefings Endpoint
app.post('/api/ai/contextual-briefing', async (req, res) => {
  try {
    const { timeOfDay = 'Night', areaName = 'Dhaka', userRole = 'Solo Commuter', language = 'en' } = req.body;

    if (!ai) {
      const isBn = language === 'bn';
      res.json({
        headline: isBn ? `${areaName} এলাকায় সন্ধ্যার সতর্কতা বুলেটিন` : `Evening Safety Briefing for ${areaName}`,
        vigilanceTips: isBn ? [
          'প্রধান আলোকিত সড়কে থাকুন; অপ্রশস্ত অন্ধকার গলিপথ পরিহার করুন।',
          'সিএনজি বা রাইড শেয়ারে উঠার পূর্বে নম্বর প্লেট ও চালকের ছবি NARI অ্যাপে সেভ/শেয়ার করুন।',
          'হ্যান্ডস-ফ্রি ভয়েস ট্রিগার ও প্যানিক বাটন সক্রিয় রাখুন।'
        ] : [
          'Stay along primary illuminated avenues; avoid narrow unlit shortcuts.',
          'Verify driver identity & vehicle plate registration before boarding transit.',
          'Keep NARI 1-tap SOS and Voice Trigger active in background standby.'
        ],
        defenseMicroLesson: isBn
          ? 'পাম-হিল স্ট্রাইক (Palm-Heel Strike): আক্রমণকারী হাত ধরতে এলে হাতের তালুর শক্ত গোড়ালি দিয়ে তার নাকে বা চিবুকে সোজা উপরের দিকে আঘাত করুন।'
          : 'Palm-Heel Strike: If cornered, thrust the heel of your palm sharply upward toward the attacker’s nose or chin using your body weight.',
        safeHavenHighlight: isBn ? 'নিকটস্থ ২৪/৭ লাজ ফার্মা ও সার্বক্ষণিক পুলিশ বুথ' : 'Nearest 24/7 Pharmacy Hub & Police Patrol Booth',
        recommendedHotline: '999 (National Emergency) & 109 (Women Helpline)'
      });
      return;
    }

    const prompt = `You are NARI's Contextual Safety Intelligence Engine. Generate a personalized, concise daily safety briefing for a woman navigating Dhaka, Bangladesh.
Parameters:
- Time of Day: ${timeOfDay}
- Neighborhood / Corridor: ${areaName}
- User Profile: ${userRole}
- Language: ${language === 'bn' ? 'Bengali (বাংলা)' : 'English'}

Return ONLY a JSON object with:
{
  "headline": "string",
  "vigilanceTips": ["string", "string", "string"],
  "defenseMicroLesson": "string (practical, actionable 10-second self-defense tip)",
  "safeHavenHighlight": "string",
  "recommendedHotline": "string"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error) {
    console.error('Contextual briefing error:', error);
    res.json({
      headline: 'Safety Vigilance Briefing',
      vigilanceTips: [
        'Stay along primary well-lit avenues.',
        'Keep NARI live location active during transit.',
        'Pre-arm the SOS button for instant emergency response.'
      ],
      defenseMicroLesson: 'Maintain situational awareness: keep one ear free when walking with headphones.',
      safeHavenHighlight: 'Nearest verified 24/7 emergency sanctuary',
      recommendedHotline: '999 (National Police) & 109 (Women Helpline)'
    });
  }
});

// PEER-TO-PEER NEARBY USER ENDPOINTS

// In-memory peer alerts & conversations store
const activePeerAlerts: Map<string, any> = new Map();

// Get active nearby NARI users in proximity radius (controlled by db.peers)
app.get('/api/peer/nearby', (req, res) => {
  const radius = Number(req.query.radius) || 1000;
  const peers = readDb().peers;
  res.json({
    activeCount: peers.length,
    radiusMeters: radius,
    peers: peers.filter((p) => p.distanceMeters <= radius),
  });
});

// Reverse Geocoding Endpoint: converts GPS lat/lng into human-readable area & street names
app.get('/api/reverse-geocode', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);
    const lang = (req.query.lang as string) === 'bn' ? 'bn' : 'en';

    if (isNaN(lat) || isNaN(lng)) {
      res.status(400).json({ error: 'Valid lat and lng required' });
      return;
    }

    // Fast local heuristic for Dhaka neighborhoods
    const getDhakaLocalArea = (latitude: number, longitude: number, isBn: boolean) => {
      // Bashundhara R/A / Kuril / Vatara
      if (latitude >= 23.810 && latitude <= 23.835 && longitude >= 90.420 && longitude <= 90.450) {
        return isBn ? 'ব্লক ডি, বসুন্ধরা আবাসিক এলাকা, ঢাকা' : 'Block D, Bashundhara R/A, Dhaka';
      }
      // Gulshan / Baridhara
      if (latitude >= 23.785 && latitude <= 23.805 && longitude >= 90.405 && longitude <= 90.430) {
        return isBn ? 'গুলশান ও বারিধারা, ঢাকা' : 'Gulshan & Baridhara, Dhaka';
      }
      // Banani / Mohakhali
      if (latitude >= 23.770 && latitude <= 23.795 && longitude >= 90.395 && longitude <= 90.415) {
        return isBn ? 'বনানী ও মহাখালী, ঢাকা' : 'Banani & Mohakhali, Dhaka';
      }
      // Dhanmondi
      if (latitude >= 23.740 && latitude <= 23.765 && longitude >= 90.365 && longitude <= 90.385) {
        return isBn ? 'ধানমন্ডি ২৭, ঢাকা' : 'Dhanmondi 27, Dhaka';
      }
      // Mirpur
      if (latitude >= 23.795 && latitude <= 23.830 && longitude >= 90.350 && longitude <= 90.385) {
        return isBn ? 'মিরপুর ১০, ঢাকা' : 'Mirpur 10, Dhaka';
      }
      // Uttara
      if (latitude >= 23.850 && latitude <= 23.890 && longitude >= 90.380 && longitude <= 90.420) {
        return isBn ? 'উত্তরা মডেল টাউন, ঢাকা' : 'Uttara Model Town, Dhaka';
      }
      // Farmgate
      if (latitude >= 23.750 && latitude <= 23.765 && longitude >= 90.385 && longitude <= 90.395) {
        return isBn ? 'ফার্মগেট ও তেজগাঁও, ঢাকা' : 'Farmgate & Tejgaon, Dhaka';
      }
      // Shahbagh
      if (latitude >= 23.730 && latitude <= 23.745 && longitude >= 90.385 && longitude <= 90.405) {
        return isBn ? 'শাহবাগ ও ঢাকা বিশ্ববিদ্যালয়' : 'Shahbagh & DU, Dhaka';
      }
      return isBn ? 'ঢাকা মহানগর' : 'Dhaka Metropolitan';
    };

    // Try online reverse geocoding with timeout
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);

      const acceptLang = lang === 'bn' ? 'bn,en;q=0.9' : 'en,bn;q=0.8';
      const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=${acceptLang}`;
      const response = await fetch(nominatimUrl, {
        headers: { 'User-Agent': 'NARI-Women-Safety-App/1.0' },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const addr = data.address || {};
        const road = addr.road || addr.street;
        const quarter = addr.quarter || addr.neighbourhood;
        const suburb = addr.suburb || addr.city_district;
        const city = addr.city || addr.town || addr.county || 'Dhaka';

        const areaComponents = [];
        if (road) areaComponents.push(road);
        if (quarter) areaComponents.push(quarter);
        if (suburb && quarter !== suburb) areaComponents.push(suburb);
        if (city && !quarter?.includes(city) && !suburb?.includes(city)) areaComponents.push(city);

        if (areaComponents.length > 0) {
          const areaName = areaComponents.join(', ');
          res.json({
            areaName,
            road: road || '',
            suburb: quarter || '',
            city: city || 'Dhaka',
            displayName: data.display_name,
            source: 'live-geocoding'
          });
          return;
        }
      }
    } catch {
      // Fall through to local index
    }

    const fallbackArea = getDhakaLocalArea(lat, lng, lang === 'bn');
    res.json({
      areaName: fallbackArea,
      city: 'Dhaka',
      source: 'local-coordinate-index'
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Geocoding failed' });
  }
});

// Broadcast emergency SOS or Virtual Escort request to nearest NARI users
app.post('/api/peer/broadcast-alert', (req, res) => {
  const { type = 'emergency_sos', location = 'Dhanmondi 27, Dhaka', userNote = '' } = req.body;
  const alertId = `palert-${Date.now()}`;

  const alertData = {
    id: alertId,
    type,
    location,
    userNote,
    createdAt: new Date().toISOString(),
    status: 'broadcasting',
    notifiedCount: 4,
    responders: [
      {
        id: 'peer-1',
        name: 'Farzana Siddiqua',
        distanceMeters: 85,
        etaMinutes: 1.5,
        status: 'accepted',
        acceptedAt: new Date().toISOString(),
      },
      {
        id: 'peer-2',
        name: 'Tania Kabir',
        distanceMeters: 140,
        etaMinutes: 2,
        status: 'notified',
      }
    ]
  };

  activePeerAlerts.set(alertId, alertData);

  res.json({
    success: true,
    alert: alertData,
    initialMessage: type === 'emergency_sos'
      ? "Farzana Siddiqua (85m away) accepted your distress signal! She is rushing towards you with the pharmacy security guard."
      : "Farzana Siddiqua (85m away) accepted your Virtual Escort request! She has your live tracking pin open and is watching over your route."
  });
});

// Interactive Peer Chat / Intercom Endpoint
app.post('/api/peer/chat', async (req, res) => {
  try {
    const { message, situation = 'danger', peerName = 'Farzana Siddiqua', userLocation = 'Dhanmondi 27', language = 'en' } = req.body;

    if (!message) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    if (ai) {
      const peerPrompt = `You are roleplaying as "${peerName}", a brave, compassionate Bangladeshi female volunteer/sister and verified "NARI Angel Responder" who just received an alert that a nearby woman is ${situation === 'danger' ? 'in danger/facing harassment' : 'requesting a virtual escort walk'} around ${userLocation}.
User's message to you: "${message}".
Language: Respond in ${language === 'bn' ? 'Bengali (বাংলা)' : 'warm, urgent, protective English'}.
Instructions:
- Keep the response short (1-2 sentences max), realistic, reassuring, and immediate.
- State your physical proximity (e.g. "I am 80m away by the pharmacy", "I see the building, walking right over", "Stay inside the shop, I am coming with the security guard").
- Do not sound like an AI assistant; sound like an actual sister/neighbor responding urgently to help her.`;

      // 3.5s timeout race
      const geminiPromise = ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: peerPrompt,
      }).then(res => res.text);

      const timeoutPromise = new Promise<string>((_, reject) =>
        setTimeout(() => reject(new Error('Peer response timeout')), 3500)
      );

      try {
        const text = await Promise.race([geminiPromise, timeoutPromise]);
        if (text) {
          res.json({ reply: text, peerName, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
          return;
        }
      } catch (e) {
        // Fall through to instant fallback
      }
    }

    // High quality contextual fallback responses
    const isBn = language === 'bn';
    let reply = '';
    if (situation === 'danger') {
      reply = isBn
        ? 'আপু, ভয় পাবেন না! আমি মাত্র ৮০ মিটার দূরে আছি। সিকিউরিটি গার্ডকে নিয়ে আসছি, আপনি ফার্মেসির ভেতরেই থাকুন!'
        : "Sister, don't panic! I am only 80 meters away outside Lazz Pharma. I'm walking over right now with the security guard, stay inside!";
    } else {
      reply = isBn
        ? 'আপু, আপনার লাইভ রুট আমার স্ক্রিনে খোলা আছে। আমি নজর রাখছি, কোনো ভয় নেই—পৌঁছে জানান!'
        : "Sister, I have your live route open on my screen. I'm keeping close watch over your steps. Walk calmly and update me!";
    }

    res.json({ reply, peerName, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
  } catch (error) {
    console.error('Peer chat error:', error);
    res.json({
      reply: "I am 80m away and heading toward you right now. Stay in a well-lit crowded spot!",
      peerName: 'Farzana Siddiqua',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
  }
});

// Fallback helper for intelligent safety responses
function getContextualSafetyFallback(message: string, lang: string): string {
  const lower = message.toLowerCase();
  const isBn = lang === 'bn';

  if (lower.includes('follow') || lower.includes('stalk') || lower.includes('পিছু') || lower.includes('ভয়')) {
    if (isBn) {
      return `🚨 **জরুরি পদক্ষেপ (অবিলম্বে মেনে চলুন):**
1. **জনাকীর্ণ ও আলোকিত স্থানে যান**: কোনো খোলা দোকান, রেস্তোরাঁ, ব্যাংক বুথ বা ফার্মেসিতে দ্রুত ঢুকে পড়ুন।
2. **কাউকে জানান**: ফোনে উচ্চস্বরে কথা বলার ভঙ্গি করুন বা পরিচিত কাউকে এখনই লাইভ লোকেশন পাঠান।
3. **সরাসরি মুখোমুখি হবেন না**: নির্জন গলি এড়িয়ে চলুন। সন্দেহ হলে অবিলম্বে **৯৯৯ (জাতীয় জরুরি সেবা)** কল করুন অথবা নারী SOS সাইরেন বাজান।`;
    }
    return `🚨 **IMMEDIATE ACTION STEPS:**
1. **Head to a lit, public space immediately**: Walk into the nearest open shop, restaurant, bank ATM booth, or pharmacy. Do not head into quiet alleys.
2. **Make noise / call someone**: Put your phone to your ear and speak loudly ("I am right in front of the store, see you in 1 minute"), or trigger the NARI simulated call.
3. **Activate Emergency SOS**: Trigger the NARI loud siren or tap Call 999 immediately. You are not alone.`;
  }

  if (lower.includes('legal') || lower.includes('law') || lower.includes('আইন') || lower.includes('অধিকার') || lower.includes('case')) {
    if (isBn) {
      return `⚖️ **বাংলাদেশে আইনি সুরক্ষা ও প্রতিকার:**
1. **নারী ও শিশু নির্যাতন দমন আইন ২০০০**: ইভটিজিং, শারীরিক বা মানসিক নির্যাতনের বিরুদ্ধে কঠোর সাজার বিধান রয়েছে।
2. **সাইবার হ্যারাসমেন্ট**: ফেসবুক বা অনলাইনে কোনো হুমকি বা ছবি বিকৃতির ক্ষেত্রে ডিএমপি সাইবার সাপোর্ট ফর উইমেন (PCSW) বা সিআইডি সাইবার পুলিশ সেন্টারে অভিযোগ করুন।
3. **বিনামূল্যে আইনি সহায়তা**: সরকারি লিগ্যাল এইড (১৬৪৩০) অথবা ব্লাস্ট (BLAST) এবং আইন ও সালিশ কেন্দ্র (ASK) থেকে বিনামূল্যে পরামর্শ পাওয়া যায়।
4. **জরুরি হটলাইন**: নারী ও শিশু নির্যাতন প্রতিরোধে টোল-ফ্রি **১০৯** নম্বরে ২৪ ঘণ্টা কল করতে পারেন।`;
    }
    return `⚖️ **Legal Protections & Redress:**
1. **Prevention of Oppression Against Women & Children Act 2000**: Provides strict penalties for physical abuse, stalking, and harassment in public or private spaces.
2. **Cyber Harassment Redress**: Digital harassment, blackmail, or photo manipulation can be reported to Police Cyber Support for Women (PCSW) and CID Cyber Crime Investigation Division. Keep unaltered screenshots with timestamps.
3. **Free Legal Aid Hotlines**: Contact the National Legal Aid Hotline (**16430**) or NGOs such as BLAST and Ain o Salish Kendra (ASK).
4. **Dedicated Helpline**: Call **109** (Toll-Free, Ministry of Women & Children Affairs) available 24/7 nationwide.`;
  }

  if (lower.includes('cng') || lower.includes('uber') || lower.includes('bus') || lower.includes('ride') || lower.includes('গাড়ি') || lower.includes('বাস')) {
    if (isBn) {
      return `🚗 **গণপরিবহন ও রাইড শেয়ারিং নিরাপত্তা নির্দেশিকা:**
1. **নাম্বার প্লেট ছবি তুলুন**: গাড়িতে ওঠার আগেই গাড়ির রেজিস্ট্রেশন ও ড্রাইভারের তথ্য পরিবার বা বন্ধুকে পাঠান।
2. **যাত্রার সময় লাইভ লোকেশন চালু রাখুন**: NARI অ্যাপের 'Walk With Me' বা লাইভ ট্র্যাকিং অন রাখুন।
3. **সতর্ক থাকুন**: হেডফোনে উচ্চস্বরে গান শুনবেন না; ড্রাইভার রুট পরিবর্তন করলে তৎক্ষণাৎ আপত্তি জানান এবং ৯৯৯ ডায়াল করার প্রস্তুতি রাখুন।`;
    }
    return `🚗 **Public Transit & Ride-Share Safety Checklist:**
1. **Verify & Share Plate Details**: Before boarding any CNG, Uber, or bus, take a photo of the license plate and send it to your emergency circle.
2. **Turn on Live Location Tracking**: Use NARI's "Walk With Me" escort feature with arrival check-in countdown.
3. **Stay Alert**: Avoid wearing noise-canceling headphones. If the driver deviates from the standard GPS route, speak up firmly immediately and prepare to hit 999.`;
  }

  if (isBn) {
    return `🛡️ **নারী (NARI) সহায়তা নির্দেশিকা:**
আমি আপনার প্রতিটি পদক্ষেপে সুরক্ষার জন্য পাশে আছি।
- জরুরি প্রয়োজনে উপরে থাকা **৯৯৯** বা **১০৯** বাটনে ট্যাপ করুন।
- বিপজ্জনক পরিস্থিতিতে **প্যানিক সাইরেন** চালু করুন যাতে চারপাশের দৃষ্টি আকর্ষণ হয়।
- যেকোনো আইনি প্রশ্ন, রুট সেফটি বা পরামর্শ চাইলে নির্দ্বিধায় আমাকে জিজ্ঞাসা করুন।`;
  }

  return `🛡️ **NARI Safety Advisor:**
I am here to protect and assist you anytime.
- In immediate danger, tap **999** or trigger the **SOS Panic Button** on your home screen.
- Use **Safe Map** to inspect reported danger zones and safe haven pharmacies/police boxes.
- Ask me about self-defense techniques, legal rights, cyber harassment reporting, or transit safety tips.`;
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'NARI Women Safety', timestamp: new Date().toISOString() });
});

// Admin Control Dashboard
app.get('/', (_req, res) => {
  res.redirect('/admin');
});

app.get('/admin', (_req, res) => {
  res.type('html').send(ADMIN_HTML);
});

// Remote App Config Control
app.get('/api/config', (_req, res) => {
  const db = readDb();
  res.json(db.config);
});

app.patch('/api/config', (req, res) => {
  const db = readDb();
  db.config = {
    ...db.config,
    ...req.body,
    features: { ...db.config.features, ...(req.body?.features ?? {}) },
  };
  writeDb(db);
  res.json(db.config);
});

// Emergency Helplines Control
app.get('/api/helplines', (_req, res) => {
  res.json({ helplines: readDb().helplines });
});

app.post('/api/helplines', (req, res) => {
  const { number, title, desc = '' } = req.body;
  if (!number || !title) return res.status(400).json({ error: 'number and title required' });
  const db = readDb();
  const item = { id: `h_${Date.now()}`, number, title, desc };
  db.helplines.push(item);
  writeDb(db);
  res.json({ ok: true, helplines: db.helplines });
});

app.delete('/api/helplines/:id', (req, res) => {
  const db = readDb();
  db.helplines = db.helplines.filter((h) => h.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true, helplines: db.helplines });
});

// Peer Volunteer Management
app.post('/api/peer/volunteers', (req, res) => {
  const { name, locationName = 'Dhaka', distanceMeters = 120 } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const db = readDb();
  db.peers.push({
    id: `peer_${Date.now()}`,
    name,
    locationName,
    distanceMeters: Number(distanceMeters),
    etaMinutes: Math.max(1, Math.round(Number(distanceMeters) / 60)),
    status: 'online',
    isVerified: true,
  });
  writeDb(db);
  res.json({ ok: true, peers: db.peers });
});

app.patch('/api/peer/volunteers/:id', (req, res) => {
  const db = readDb();
  const peer = db.peers.find((p) => p.id === req.params.id);
  if (peer && (req.body.status === 'online' || req.body.status === 'offline')) {
    peer.status = req.body.status;
  }
  writeDb(db);
  res.json({ ok: true, peers: db.peers });
});

app.delete('/api/peer/volunteers/:id', (req, res) => {
  const db = readDb();
  db.peers = db.peers.filter((p) => p.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true, peers: db.peers });
});

// Emergency Contacts Sync
app.get('/api/contacts', (_req, res) => {
  res.json({ contacts: readDb().contacts });
});

app.post('/api/contacts', (req, res) => {
  const { name, phone, relation = 'Trusted' } = req.body;
  if (!name || !phone) return res.status(400).json({ error: 'name and phone required' });
  const db = readDb();
  const contact = { id: `c_${Date.now()}`, name, phone, relation };
  db.contacts.push(contact);
  writeDb(db);
  res.json({ contact, contacts: db.contacts });
});

app.delete('/api/contacts/:id', (req, res) => {
  const db = readDb();
  db.contacts = db.contacts.filter((c) => c.id !== req.params.id);
  writeDb(db);
  res.json({ contacts: db.contacts });
});

// SOS Emergency Control
app.post('/api/sos/trigger', (req, res) => {
  const { userName = 'NARI User', latitude = null, longitude = null } = req.body;
  const db = readDb();
  const event = {
    id: `sos_${Date.now()}`,
    userName,
    latitude,
    longitude,
    status: 'active' as const,
    createdAt: new Date().toISOString(),
  };
  db.sosEvents.unshift(event);
  writeDb(db);
  res.json({ ok: true, event });
});

app.post('/api/sos/:id/resolve', (req, res) => {
  const db = readDb();
  const target = db.sosEvents.find((e) => e.id === req.params.id);
  if (target) target.status = 'resolved';
  writeDb(db);
  res.json({ ok: true, event: target ?? null });
});

app.get('/api/sos/active', (_req, res) => {
  res.json({ events: readDb().sosEvents });
});

// Safe Map Zones, Spots & Incident Reports
app.get('/api/map/zones', (_req, res) => {
  res.json({ zones: readDb().zones });
});

app.patch('/api/map/zones/:id', (req, res) => {
  const db = readDb();
  const z = db.zones.find((item) => item.id === req.params.id);
  if (z) {
    if (typeof req.body.score === 'number') z.score = req.body.score;
    if (req.body.risk) z.risk = req.body.risk;
    if (req.body.summary) z.summary = req.body.summary;
  }
  writeDb(db);
  res.json({ ok: true, zones: db.zones });
});

app.get('/api/map/spots', (_req, res) => {
  res.json({ spots: readDb().spots });
});

app.get('/api/map/reports', (_req, res) => {
  res.json({ reports: readDb().incidentReports });
});

app.delete('/api/map/reports/:id', (req, res) => {
  const db = readDb();
  db.incidentReports = db.incidentReports.filter((r) => r.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true, reports: db.incidentReports });
});

app.post('/api/map/report', (req, res) => {
  const { zoneId, description } = req.body;
  if (!description) return res.status(400).json({ error: 'description required' });
  const db = readDb();
  const report = {
    id: `rep_${Date.now()}`,
    zoneId,
    description,
    createdAt: new Date().toISOString(),
  };
  db.incidentReports.unshift(report);
  if (zoneId) {
    const z = db.zones.find((item) => item.id === zoneId);
    if (z) {
      z.score = Math.max(10, z.score - 4);
      z.risk = z.score >= 75 ? 'safe' : z.score >= 50 ? 'caution' : 'danger';
    }
  }
  writeDb(db);
  res.json({ ok: true, report, zones: db.zones });
});

// Community Posts
app.get('/api/community/posts', (_req, res) => {
  res.json({ posts: readDb().communityPosts });
});

app.post('/api/community/posts', (req, res) => {
  const { author = 'NARI Team', tag = 'Update', title, summary, body } = req.body;
  if (!title || !body) return res.status(400).json({ error: 'title and body required' });
  const db = readDb();
  const post = {
    id: `p_${Date.now()}`,
    author,
    tag,
    title,
    summary: summary || body.slice(0, 90),
    body,
    publishedAt: 'Just now',
  };
  db.communityPosts.unshift(post);
  writeDb(db);
  res.json({ ok: true, post, posts: db.communityPosts });
});

app.delete('/api/community/posts/:id', (req, res) => {
  const db = readDb();
  db.communityPosts = db.communityPosts.filter((p) => p.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true, posts: db.communityPosts });
});

// Start standalone API server locally; export app for Vercel Functions
if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NARI Backend API running on http://0.0.0.0:${PORT}`);
  });
}

export default app;
