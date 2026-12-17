const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const ShopProduct = require('../models/ShopProduct');

const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

const getGeminiClient = async () => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey.includes('your_')) return null;

  const { GoogleGenAI } = await import('@google/genai');
  return new GoogleGenAI({ apiKey });
};

const KEYWORD_RULES = [
  {
    pattern: /\b(ceramic|gloss|scratch|scratches|swirl|paint|ppf|sun|uv|fade|coating)\b/i,
    services: ['Ceramic Coating', 'Paint Protection Film', 'Wax Polish Service', 'Luxury Car Detailing'],
    products: ['Ceramic Coating Kit', 'Premium Car Wax', 'Microfiber Cleaning Towel'],
    steps: [
      'Two-bucket pH-neutral snow foam wash and iron decontamination',
      'Machine paint correction to clear oxidation and light swirl marks',
      'Apply hydrophobic ceramic or SiO2 protective seal for lasting gloss',
    ],
    urgency: 'recommended',
  },
  {
    pattern: /\b(leather|seat|seats|stain|stains|odor|smell|pet|coffee|milk|spill|interior|carpet|dashboard|ac)\b/i,
    services: ['Leather Seat Care', 'Seat Shampoo Cleaning', 'Interior Sanitization', 'Interior Vacuum Cleaning'],
    products: ['Leather Seat Cleaner', 'Interior Dashboard Polish', 'Portable Vacuum Cleaner'],
    steps: [
      'High-suction HEPA vacuuming across seats, rails, and carpet seams',
      'Targeted enzymatic stain extraction and pH-balanced leather conditioning',
      'Cabin antibacterial misting for fresh, odor-free air circulation',
    ],
    urgency: 'recommended',
  },
  {
    pattern: /\b(mud|rain|under|undercarriage|chassis|rust|monsoon|water|engine|grease|oil|road)\b/i,
    services: ['Undercarriage Wash', 'Engine Bay Cleaning', 'Premium Full Wash'],
    products: ['Foam Wash Gun', 'Premium Car Shampoo', 'Tire Shine Spray'],
    steps: [
      'High-pressure undercarriage flush to remove corrosive mud and grit',
      'Safe moisture-shielded engine bay degreasing and dressing',
      'Full exterior foam wash with water-spot-free microfiber dry',
    ],
    urgency: 'urgent',
  },
  {
    pattern: /\b(headlight|headlights|yellow|fog|foggy|dim|night|glass|windshield|streak)\b/i,
    services: ['Headlight Restoration', 'Basic Exterior Wash'],
    products: ['Car Glass Cleaner', 'Microfiber Cleaning Towel'],
    steps: [
      'Multi-grit wet sanding to strip oxidized yellowing from lens covers',
      'Optical clarity polishing and UV sealant application',
      'Streak-free interior and exterior windshield hydrophobic wipe',
    ],
    urgency: 'recommended',
  },
  {
    pattern: /\b(bike|motorbike|motorcycle|scooter)\b/i,
    services: ['Motorbike Detailing'],
    products: ['Microfiber Cleaning Towel', 'Premium Car Shampoo', 'Tire Shine Spray'],
    steps: [
      'Precision chain, sprocket, and engine fin degreasing',
      'Scratch-free tank and fairing foam wash',
      'Protective wax finish and matte/rubber dressing',
    ],
    urgency: 'routine',
  },
  {
    pattern: /\b(suv|4x4|pajero|prado|cruiser|family|truck)\b/i,
    services: ['SUV Deep Cleaning', 'Truck Wash Service', 'Premium Full Wash'],
    products: ['Portable Vacuum Cleaner', 'Premium Car Shampoo', 'Microfiber Cleaning Towel'],
    steps: [
      'Deep 3-row cabin vacuuming and cargo liner sanitization',
      'Wheel-well, step-bar, and full body snow foam decontamination',
      'Carnauba wax finish for long-distance highway protection',
    ],
    urgency: 'routine',
  },
];

const scoreByNames = (catalog, preferredNames = []) => {
  const matched = [];
  for (const name of preferredNames) {
    const found = catalog.find((item) => item.name?.toLowerCase() === name.toLowerCase());
    if (found && !matched.some((m) => String(m._id) === String(found._id))) {
      matched.push(found);
    }
  }
  return matched;
};

const runFallbackAdvisor = ({ vehicleType, conditionNote, hasImage, services, shopProducts }) => {
  const combined = `${vehicleType || ''} ${conditionNote || ''}`.trim();
  const matchedRules = KEYWORD_RULES.filter((rule) => rule.pattern.test(combined));

  const preferredServiceNames = [];
  const preferredProductNames = [];
  let carePlan = [];
  let urgency = 'routine';

  if (matchedRules.length > 0) {
    matchedRules.forEach((rule) => {
      preferredServiceNames.push(...rule.services);
      preferredProductNames.push(...rule.products);
      if (carePlan.length === 0) carePlan = rule.steps;
      if (rule.urgency === 'urgent') urgency = 'urgent';
      else if (rule.urgency === 'recommended' && urgency !== 'urgent') urgency = 'recommended';
    });
  } else {
    preferredServiceNames.push('Premium Full Wash', 'Basic Exterior Wash');
    preferredProductNames.push('Premium Car Shampoo', 'Microfiber Cleaning Towel');
    carePlan = [
      'Full pre-rinse and snow foam soak to lift surface dust safely',
      'Deep interior vacuuming, dashboard UV wipe, and streak-free glass clean',
      'Hand microfiber dry and tire sidewall satin finish',
    ];
  }

  let recommendedServices = scoreByNames(services, preferredServiceNames).slice(0, 2);
  if (recommendedServices.length === 0) {
    recommendedServices = services.slice(0, 2);
  }

  let recommendedProducts = scoreByNames(shopProducts, preferredProductNames).slice(0, 2);
  if (recommendedProducts.length === 0) {
    recommendedProducts = shopProducts.slice(0, 2);
  }

  const label = vehicleType || 'vehicle';
  const diagnosis = hasImage
    ? `Based on your ${label} details and submitted photo, we recommend prioritizing deep surface decontamination followed by protective sealing to prevent lasting wear.`
    : `For your ${label}${conditionNote ? ` (${conditionNote.slice(0, 90)})` : ''}, our detailing diagnostic recommends targeted restoration plus daily upkeep care.`;

  return {
    source: 'catalog-analyzer',
    diagnosis,
    urgency,
    carePlan,
    recommendedServices,
    recommendedProducts,
    tip: 'Booking a studio wash alongside a microfiber maintenance kit keeps gloss intact 2x longer between visits.',
  };
};

// @desc    Analyze vehicle condition (optional image + text in English/Bangla) and recommend packages
// @route   POST /api/ai/recommend
// @access  Public
const recommendDetailingPlan = asyncHandler(async (req, res) => {
  const {
    vehicleType = 'Sedan',
    conditionNote = '',
    imageBase64 = '',
    imageMimeType = 'image/jpeg',
    language = 'auto',
  } = req.body || {};

  const trimmedNote = typeof conditionNote === 'string' ? conditionNote.trim() : '';
  const hasImage = typeof imageBase64 === 'string' && imageBase64.length > 50;

  if (!trimmedNote && !hasImage) {
    res.status(400);
    throw new Error('Please describe your vehicle condition or upload a photo to analyze.');
  }

  const [services, shopProducts] = await Promise.all([
    Product.find({ isActive: true }).select('name slug description price discountPrice duration image rating popular'),
    ShopProduct.find({ isActive: true }).select('name slug description price discountPrice image badge stock rating'),
  ]);

  const serviceById = new Map(services.map((s) => [String(s._id), s]));
  const productById = new Map(shopProducts.map((p) => [String(p._id), p]));

  const ai = await getGeminiClient();
  if (ai) {
    try {
      const catalogSummary = {
        services: services.map((s) => ({
          id: String(s._id),
          name: s.name,
          price: s.discountPrice > 0 ? s.discountPrice : s.price,
          duration: s.duration,
          description: s.description,
        })),
        products: shopProducts.map((p) => ({
          id: String(p._id),
          name: p.name,
          price: p.discountPrice > 0 ? p.discountPrice : p.price,
          description: p.description,
        })),
      };

      const hasBengaliScript = /[\u0980-\u09FF]/.test(trimmedNote);
      const replyInBengali = language === 'bn' || (language === 'auto' && hasBengaliScript);
      const outputLangInstruction = replyInBengali
        ? 'Write diagnosis, carePlan steps, and tip in natural, clear Bengali (বাংলা).'
        : 'Write diagnosis, carePlan steps, and tip in clear, friendly English.';

      const prompt = `You are CarCleanify's Senior Automotive Detailing Advisor in Dhaka, Bangladesh.
Analyze the customer's vehicle details${hasImage ? ' and attached photo' : ''}.
Note: The customer may write or dictate in English, Bengali (বাংলা), or Banglish.
${outputLangInstruction}

Customer Vehicle Type: ${vehicleType}
Customer Condition Description: ${trimmedNote || 'See attached vehicle photo.'}

Available Services & Shop Products JSON:
${JSON.stringify(catalogSummary)}

Respond ONLY with valid JSON (no markdown fences) matching this schema:
{
  "diagnosis": "2-sentence expert diagnosis",
  "urgency": "routine" | "recommended" | "urgent",
  "carePlan": ["step 1", "step 2", "step 3"],
  "serviceIds": ["exact id from catalogSummary.services (1 or 2 max)"],
  "productIds": ["exact id from catalogSummary.products (1 or 2 max)"],
  "tip": "1 short practical maintenance tip"
}`;

      const contents = hasImage
        ? [
            { text: prompt },
            {
              inlineData: {
                mimeType: imageMimeType || 'image/jpeg',
                data: imageBase64.replace(/^data:image\/\w+;base64,/, ''),
              },
            },
          ]
        : prompt;

      const response = await ai.models.generateContent({
        model: DEFAULT_GEMINI_MODEL,
        contents,
      });

      const rawText = (response?.text || '')
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();

      const parsed = JSON.parse(rawText);
      const pickedServices = (parsed.serviceIds || [])
        .map((id) => serviceById.get(String(id)))
        .filter(Boolean)
        .slice(0, 2);
      const pickedProducts = (parsed.productIds || [])
        .map((id) => productById.get(String(id)))
        .filter(Boolean)
        .slice(0, 2);

      if (pickedServices.length > 0 || pickedProducts.length > 0) {
        return res.json({
          success: true,
          recommendation: {
            source: DEFAULT_GEMINI_MODEL,
            diagnosis: parsed.diagnosis || 'Diagnostic completed.',
            urgency: ['routine', 'recommended', 'urgent'].includes(parsed.urgency)
              ? parsed.urgency
              : 'recommended',
            carePlan: Array.isArray(parsed.carePlan) ? parsed.carePlan.slice(0, 4) : [],
            recommendedServices: pickedServices.length > 0 ? pickedServices : services.slice(0, 2),
            recommendedProducts: pickedProducts.length > 0 ? pickedProducts : shopProducts.slice(0, 2),
            tip: parsed.tip || 'Regular foam washes protect your clear coat between detailing visits.',
          },
        });
      }
    } catch (geminiErr) {
      console.warn('Gemini fallback triggered:', geminiErr.message);
    }
  }

  const fallback = runFallbackAdvisor({
    vehicleType,
    conditionNote: trimmedNote,
    hasImage,
    services,
    shopProducts,
  });

  return res.json({
    success: true,
    recommendation: fallback,
  });
});

// @desc    Transcribe recorded voice note into Bengali or English text via Gemini
// @route   POST /api/ai/transcribe
// @access  Public
const transcribeVoiceToText = asyncHandler(async (req, res) => {
  const { audioBase64 = '', mimeType = 'audio/webm', language = 'bn-BD' } = req.body || {};

  if (!audioBase64 || typeof audioBase64 !== 'string') {
    res.status(400);
    throw new Error('Audio clip is required for transcription.');
  }

  const ai = await getGeminiClient();
  if (!ai) {
    res.status(400);
    throw new Error('GEMINI_API_KEY is required in server .env for audio transcription.');
  }

  const isBengali = String(language).startsWith('bn');
  const prompt = isBengali
    ? 'Listen to this customer describing their vehicle cleaning or detailing issue. Transcribe what they said accurately in natural Bengali script (বাংলা). Return ONLY the transcribed text, no quotes or extra commentary.'
    : 'Listen to this customer describing their vehicle cleaning or detailing issue. Transcribe what they said cleanly in English. Return ONLY the transcribed text, no quotes or extra commentary.';

  const cleanBase64 = audioBase64.replace(/^data:[^;]+;base64,/, '');

  const response = await ai.models.generateContent({
    model: DEFAULT_GEMINI_MODEL,
    contents: [
      { text: prompt },
      {
        inlineData: {
          mimeType: (mimeType || 'audio/webm').split(';')[0],
          data: cleanBase64,
        },
      },
    ],
  });

  const text = (response?.text || '').trim();
  if (!text) {
    res.status(422);
    throw new Error('Could not detect speech in the audio clip. Please try speaking again.');
  }

  res.json({ success: true, text, model: DEFAULT_GEMINI_MODEL });
});

module.exports = { recommendDetailingPlan, transcribeVoiceToText };
