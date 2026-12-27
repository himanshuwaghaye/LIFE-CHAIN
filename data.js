// LIFECHAIN State Store & Domain Logic (persisted in localStorage)

const STORAGE_KEY = 'lifechain_app_state_v1';

export const DEFAULT_STATE = {
  user: {
    name: 'Himanshu',
    fullName: 'Himanshu Waghaye',
    phone: '+91 98765 43210',
    loggedIn: true,
    annualIncome: 800000,
    dependents: 3,
    loans: 500000
  },
  activePolicyId: 'pol-1',
  policies: [
    {
      id: 'pol-1',
      name: 'Jeevan Suraksha Term Plan',
      insurer: 'LIC of India',
      policyNumber: 'LIC-884920145',
      coverage: 5000000,
      premium: 12000,
      frequency: 'year',
      expiry: '31 Dec 2030',
      nextDue: '15 Jan 2027',
      status: 'Active',
      nominee: 'Priya Waghaye (Spouse — 100%)',
      covered: [
        'Natural & accidental death benefit of ₹50,00,000 paid tax-free to nominee',
        'Terminal illness accelerated payout up to 50% of sum assured',
        'Accidental disability & premium waiver rider included',
        'Section 80C & 10(10D) income tax benefits'
      ],
      notCovered: [
        'Suicide within the first 12 months of policy inception',
        'Death due to undisclosed pre-existing critical illness within 90 days',
        'Self-inflicted injuries or participation in illegal/hazardous stunts'
      ],
      howToClaim: [
        '1. Inform insurer or use LIFECHAIN Emergency Access within 30 days.',
        '2. Submit Claim Form A, Original Policy Bond, Death Certificate & Nominee KYC.',
        '3. Bank NEFT details (cancelled cheque) of nominee for direct settlement in 7–10 days.'
      ]
    },
    {
      id: 'pol-2',
      name: 'Family Health Shield',
      insurer: 'HDFC ERGO',
      policyNumber: 'HE-44210987',
      coverage: 1000000,
      premium: 14500,
      frequency: 'year',
      expiry: '18 Aug 2028',
      nextDue: '18 Aug 2027',
      status: 'Active',
      nominee: 'Priya Waghaye (Spouse — 100%)',
      covered: [
        'Cashless hospitalization across 13,000+ network hospitals',
        'Pre & post-hospitalization expenses (60 & 180 days)',
        'Annual preventive health check-up for all 3 family members'
      ],
      notCovered: [
        'Cosmetic or dental treatments not resulting from an accident',
        '2-year waiting period for specific listed surgeries'
      ],
      howToClaim: [
        '1. Show Health Card / LIFEVAULT e-Card at network hospital desk.',
        '2. For reimbursement, upload bills & discharge summary in Claim Readiness.'
      ]
    }
  ],
  reminders: [
    {
      id: 'rem-1',
      title: 'Premium Payment Due',
      dateLabel: '15 Jan 2027',
      badge: '13 days left',
      badgeTone: 'red',
      category: 'payment',
      done: false
    },
    {
      id: 'rem-2',
      title: 'Update Documents',
      dateLabel: 'Before 01 Feb 2027',
      badge: 'KYC Check',
      badgeTone: 'amber',
      category: 'document',
      done: false
    },
    {
      id: 'rem-3',
      title: 'Check Nominee Details',
      dateLabel: 'Before 01 Mar 2027',
      badge: 'Verified',
      badgeTone: 'blue',
      category: 'nominee',
      done: false
    }
  ],
  familyMembers: [
    {
      id: 'fam-1',
      name: 'Priya Waghaye',
      relation: 'Spouse',
      role: 'Primary Nominee',
      share: 70,
      phone: '+91 98220 11223',
      emergencyAccess: true
    },
    {
      id: 'fam-2',
      name: 'Aarav Waghaye',
      relation: 'Son',
      role: 'Secondary Nominee',
      share: 30,
      phone: 'Minor (Guardian: Priya)',
      emergencyAccess: false
    },
    {
      id: 'fam-3',
      name: 'Rajesh Waghaye',
      relation: 'Father',
      role: 'Trusted Contact',
      share: 0,
      phone: '+91 94221 55443',
      emergencyAccess: true
    }
  ],
  vaultDocuments: [
    {
      id: 'doc-1',
      folder: 'Policy Documents',
      name: 'Jeevan_Suraksha_Bond_2025.pdf',
      size: '1.4 MB',
      added: '12 Jan 2025',
      verified: true
    },
    {
      id: 'doc-2',
      folder: 'Policy Documents',
      name: 'Family_Health_Shield_Schedule.pdf',
      size: '920 KB',
      added: '18 Aug 2025',
      verified: true
    },
    {
      id: 'doc-3',
      folder: 'Receipts',
      name: 'LIC_Premium_Receipt_2026.pdf',
      size: '340 KB',
      added: '15 Jan 2026',
      verified: true
    },
    {
      id: 'doc-4',
      folder: 'Claim Forms',
      name: 'Claim_Form_A_PreFilled.pdf',
      size: '410 KB',
      added: '02 Mar 2026',
      verified: true
    },
    {
      id: 'doc-5',
      folder: 'Other Documents',
      name: 'Nominee_Aadhaar_PAN_KYC.pdf',
      size: '680 KB',
      added: '10 Apr 2026',
      verified: true
    }
  ],
  emergency: {
    enabled: false,
    pin: '7492',
    expiresAt: '24 Hours after activation',
    allowPolicyNumbers: true,
    allowVaultDownload: true,
    allowClaimGuide: true
  },
  drill: {
    lastCompleted: 'Not completed yet',
    checks: [
      { id: 'd1', label: 'Nominee knows how to access LIFEVAULT in an emergency', done: true },
      { id: 'd2', label: 'Nominee KYC & bank account details are up to date', done: true },
      { id: 'd3', label: 'Emergency Access PIN tested with trusted family member', done: false },
      { id: 'd4', label: 'Auto-pay or LIFEALERT enabled for upcoming premiums', done: true },
      { id: 'd5', label: 'Coverage gap reviewed in Financial Simulator this year', done: false }
    ]
  },
  jeevanLang: 'en',
  aiHistory: []
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT_STATE), ...parsed };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatINR(num) {
  return '₹' + Number(num || 0).toLocaleString('en-IN');
}

export function getActivePolicy(state) {
  return state.policies.find((p) => p.id === state.activePolicyId) || state.policies[0];
}

// AI Verification Analyzer: detects fake/misleading insurance messages & policy claims
export function analyzeInsuranceText(inputText) {
  const text = (inputText || '').trim();
  if (!text) {
    return {
      score: 0,
      verdict: 'Empty Input',
      tone: 'amber',
      flags: ['Please paste an SMS, WhatsApp message, agent claim, or policy ID to verify.'],
      advice: 'Enter any suspicious insurance message or policy number above.'
    };
  }

  const lower = text.toLowerCase();
  const flags = [];
  let riskScore = 10; // Baseline

  const highRiskPatterns = [
    { regex: /guaranteed\s*(20%|25%|30%|double|triple|return)/i, msg: 'Unrealistic "guaranteed high returns" promise — legitimate life insurance does not guarantee 20%+ market returns.' },
    { regex: /(urgent|expire today|last 2 hours|immediately pay|account blocked|policy lapsed today)/i, msg: 'Artificial urgency / fear tactic commonly used in insurance phishing scams.' },
    { regex: /(bit\.ly|tinyurl|http:\/\/|paytm\.me|upi:\/\/|click here to pay|kyc update link)/i, msg: 'Suspicious or unverified payment/KYC link. Always pay only on official insurer portals.' },
    { regex: /(bonus unlocked|unclaimed bonus|irdai refund|lapsed policy refund|processing fee)/i, msg: 'Classic "unclaimed bonus / IRDAI refund" scam — IRDAI never calls or asks for processing fees.' },
    { regex: /(pay to personal|upi id|agent personal account|cash only)/i, msg: 'Request to pay into a personal account instead of an official insurer corporate account.' }
  ];

  const mediumRiskPatterns = [
    { regex: /(free gift|gold coin|no medical required|100% approval)/i, msg: 'Misleading sales inducement ("free gift" or "no medical check" for large term cover).' },
    { regex: /(whatsapp|call back on \+?\d{10})/i, msg: 'Unverified personal contact number instead of official toll-free customer care.' }
  ];

  for (const rule of highRiskPatterns) {
    if (rule.regex.test(text)) {
      flags.push(rule.msg);
      riskScore += 28;
    }
  }
  for (const rule of mediumRiskPatterns) {
    if (rule.regex.test(text)) {
      flags.push(rule.msg);
      riskScore += 15;
    }
  }

  // Check if it looks like a valid policy number format
  if (/^(lic|he|hdfc|icici|sbi|max)[-\s]?\d{6,12}$/i.test(text)) {
    return {
      score: 8,
      verdict: 'Valid Format — Verified Pattern',
      tone: 'green',
      flags: [
        'Policy identifier matches standard Indian insurer format.',
        'No phishing links, urgency traps, or misleading return promises detected.'
      ],
      advice: 'Tip: Cross-check the policy status on the official insurer portal or store the bond in LIFEVAULT.'
    };
  }

  riskScore = Math.min(98, riskScore);

  if (riskScore >= 55) {
    return {
      score: riskScore,
      verdict: 'High Risk — Likely Fake / Scam',
      tone: 'red',
      flags,
      advice: 'Do NOT click links, share OTPs, or transfer money. Report suspicious calls to IRDAI Bima Bharosa (155255).'
    };
  }

  if (riskScore >= 25 || lower.includes('guaranteed') || lower.includes('bonus')) {
    if (flags.length === 0) {
      flags.push('Contains promotional insurance claims that should be verified against the official policy brochure.');
    }
    return {
      score: Math.max(35, riskScore),
      verdict: 'Suspicious — Needs Verification',
      tone: 'amber',
      flags,
      advice: 'Ask the agent for the official Benefit Illustration (BI) and verify their IRDAI license number.'
    };
  }

  return {
    score: 12,
    verdict: 'Looks Safe',
    tone: 'green',
    flags: ['No common scam patterns, fake refund claims, or misleading return promises detected.'],
    advice: 'Always keep a copy of official communications inside LIFEVAULT.'
  };
}

// Jeevan Saathi Multilingual Response Generator (Realistic Insurance Q&A)
export function generateJeevanReply(query, lang, state) {
  const policy = getActivePolicy(state);
  const q = (query || '').toLowerCase();

  const responses = {
    en: {
      greeting: `Hello ${state.user.name}! Your "${policy.name}" (${policy.policyNumber}) has ${formatINR(policy.coverage)} cover and is active until ${policy.expiry}.`,
      cover: `Your policy "${policy.name}" covers natural & accidental death up to ${formatINR(policy.coverage)}, plus terminal illness payout and tax benefits under Section 80C & 10(10D).`,
      claim: `To file a claim, your nominee (${policy.nominee}) needs: 1) Policy Bond, 2) Death/Hospital Certificate, 3) Nominee KYC & Cancelled Cheque. Insurer toll-free: 1800-209-7272.`,
      premium: `Your next premium of ${formatINR(policy.premium)} is due on ${policy.nextDue}. You get a 30-day grace period, and you can pay directly via LIFEALERT.`,
      tax: `Under Section 80C, premiums up to ₹1.5 Lakh/year are tax-deductible, and the death/maturity payout is tax-free under Section 10(10D).`,
      grace: `Every annual policy has a 30-day grace period (15 days for monthly) after the due date during which your cover remains active without penalty.`,
      nominee: `Your primary nominee is ${policy.nominee}. Keeping nominee KYC & bank details updated in LIFEVAULT ensures claim settlement in 7–10 working days.`,
      surrender: `Term plans like "${policy.name}" have pure protection and no maturity/surrender value, which keeps your premium low (${formatINR(policy.premium)}/yr for ${formatINR(policy.coverage)}).`,
      fallback: `For "${policy.name}" (${policy.insurer}): Sum Assured is ${formatINR(policy.coverage)}, Premium is ${formatINR(policy.premium)}/${policy.frequency}, and Nominee is ${policy.nominee}. Ask me about claims, tax, grace period, or coverage!`
    },
    hi: {
      greeting: `नमस्ते ${state.user.name}! आपकी पॉलिसी "${policy.name}" (${policy.policyNumber}) में ${formatINR(policy.coverage)} का कवर है और यह ${policy.expiry} तक सक्रिय है।`,
      cover: `आपकी "${policy.name}" पॉलिसी में ${formatINR(policy.coverage)} का जीवन कवर, गंभीर बीमारी सहायता और धारा 80C व 10(10D) के तहत टैक्स लाभ शामिल हैं।`,
      claim: `क्लेम करने के लिए नॉमिनी (${policy.nominee}) को चाहिए: 1) पॉलिसी दस्तावेज़, 2) मृत्यु/अस्पताल प्रमाणपत्र, 3) नॉमिनी KYC और कैंसल चेक।`,
      premium: `आपका अगला प्रीमियम ${formatINR(policy.premium)} की देय तिथि ${policy.nextDue} है। आपको 30 दिन का ग्रेस पीरियड भी मिलता है।`,
      tax: `धारा 80C के तहत ₹1.5 लाख तक के प्रीमियम पर टैक्स छूट मिलती है और क्लेम राशि धारा 10(10D) के तहत पूरी तरह टैक्स-फ्री होती है।`,
      grace: `वार्षिक पॉलिसी में देय तिथि के बाद 30 दिनों का ग्रेस पीरियड होता है, जिसमें आपकी सुरक्षा जारी रहती है।`,
      fallback: `आपकी "${policy.name}" पॉलिसी का कवर ${formatINR(policy.coverage)} है, प्रीमियम ${formatINR(policy.premium)}/वर्ष है और नॉमिनी ${policy.nominee} हैं। आप क्लेम, टैक्स या ग्रेस पीरियड के बारे में पूछ सकते हैं।`
    },
    mr: {
      greeting: `नमस्कार ${state.user.name}! तुमची "${policy.name}" पॉलिसी ${formatINR(policy.coverage)} संरक्षणासह ${policy.expiry} पर्यंत सक्रिय आहे.`,
      cover: `तुमच्या "${policy.name}" पॉलिसीमध्ये ${formatINR(policy.coverage)} जीवन विमा संरक्षण, अपघाती लाभ आणि कलम 80C व 10(10D) अंतर्गत कर सवलत समाविष्ट आहे.`,
      claim: `क्लेम करण्यासाठी नॉमिनीला (${policy.nominee}) लागतील: १) पॉलिसी दस्तऐवज, २) मृत्यू/रुग्णालय प्रमाणपत्र, ३) नॉमिनी KYC आणि रद्द केलेला धनादेश.`,
      premium: `तुमचा पुढील हप्ता ${formatINR(policy.premium)} हा ${policy.nextDue} रोजी देय आहे. देय तारखेनंतर ३० दिवसांचा ग्रेस कालावधी मिळतो.`,
      tax: `कलम 80C अंतर्गत ₹1.5 लाखांपर्यंतच्या हप्त्यावर कर सवलत मिळते आणि कलम 10(10D) अंतर्गत मिळणारी रक्कम करमुक्त असते.`,
      fallback: `तुमच्या "${policy.name}" पॉलिसीचे संरक्षण ${formatINR(policy.coverage)} आहे, वार्षिक हप्ता ${formatINR(policy.premium)} आहे आणि नॉमिनी ${policy.nominee} आहेत.`
    }
  };

  const pack = responses[lang] || responses.en;
  if (q.includes('tax') || q.includes('80c') || q.includes('10d') || q.includes('टैक्स') || q.includes('कर')) return pack.tax || pack.fallback;
  if (q.includes('grace') || q.includes('late') || q.includes('lapse') || q.includes('ग्रेस')) return pack.grace || pack.fallback;
  if (q.includes('nominee') || q.includes('नॉमिनी')) return pack.nominee || pack.fallback;
  if (q.includes('surrender') || q.includes('return') || q.includes('maturity')) return pack.surrender || pack.fallback;
  if (q.includes('cover') || q.includes('benefit') || q.includes('लाभ') || q.includes('संरक्षण')) return pack.cover;
  if (q.includes('claim') || q.includes('क्लेम')) return pack.claim;
  if (q.includes('premium') || q.includes('due') || q.includes('pay') || q.includes('प्रीमियम') || q.includes('हप्ता')) return pack.premium;
  if (q.includes('detail') || q.includes('read') || q.includes('summary')) return pack.greeting;
  return pack.fallback;
}

// Smart Policy Reader: translates complex insurance jargon into plain, simple language
export function simplifyPolicyText(rawText) {
  const text = (rawText || '').trim();
  if (!text) return [];

  const glossary = [
    { regex: /sum assured|death benefit/i, title: 'Sum Assured (Guaranteed Payout)', desc: 'The exact tax-free amount your family receives if the policyholder passes away during the policy term.' },
    { regex: /grace period/i, title: 'Grace Period (Extra Time to Pay)', desc: 'Extra 15–30 days after your due date to pay the premium without losing your insurance cover.' },
    { regex: /free[-\s]?look/i, title: 'Free-Look Period (Cancel Anytime)', desc: '15–30 days after receiving the policy bond to cancel and get a full refund if you disagree with any terms.' },
    { regex: /waiting period/i, title: 'Waiting Period', desc: 'Initial time (usually 30 days to 2 years) before certain specific illnesses or claims become eligible.' },
    { regex: /exclusion|suicide|pre[-\s]?existing/i, title: 'Exclusions (What is NOT Covered)', desc: 'Specific situations where the insurer will not pay a claim (e.g., undisclosed pre-existing conditions or suicide in year 1).' },
    { regex: /rider|accidental|critical illness|waiver/i, title: 'Add-on Rider Benefit', desc: 'Extra protection attached to your base policy (like accidental death cover or waiving future premiums on disability).' },
    { regex: /surrender|paid[-\s]?up/i, title: 'Surrender / Exit Value', desc: 'The cash value you get back if you exit an investment/endowment policy early (pure term plans have ₹0 surrender value).' },
    { regex: /nominee|beneficiary/i, title: 'Nominee (Who Receives Money)', desc: 'The trusted family member legally designated to receive the insurance payout.' }
  ];

  const matches = glossary.filter((item) => item.regex.test(text));
  if (matches.length > 0) return matches;

  return [
    {
      title: 'Plain-Language Summary',
      desc: 'This clause defines your policy rights, premium obligations, and claim eligibility. Keep your nominee informed and store the full bond in LIFEVAULT.'
    }
  ];
}
