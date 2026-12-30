/* =========================================================
   CYBER SAFETY DETECTIVE — GAME LOGIC (Pure Vanilla JS)
   Easy-to-read, commented code with no external libraries.
   ========================================================= */

"use strict";

/* ---------- 1. Configuration & Difficulty Rules ---------- */
const STORAGE_KEY = "cyber_safety_detective_scores_v1";
const MAX_NAME_LENGTH = 15;
const STARTING_LIVES = 3;
const STARTING_HINTS = 2;
const STARTING_WALLET = 10000;
const WALLET_PENALTY_SCAM = 2000;
const WALLET_PENALTY_CAUTION = 1000;

const DIFFICULTY = {
  rookie: {
    label: "Rookie",
    timeLimit: 45,
    multiplier: 1,
    cluePenaltySec: 0
  },
  detective: {
    label: "Detective",
    timeLimit: 30,
    multiplier: 1.25,
    cluePenaltySec: 3
  },
  chief: {
    label: "Chief",
    timeLimit: 20,
    multiplier: 1.5,
    cluePenaltySec: 5
  }
};

// Short study tip shown in "Areas to Strengthen" on the end screen
const CATEGORY_TIPS = {
  "UPI Scam": "You NEVER need to enter your UPI PIN or scan a QR code to receive money — PIN is only for sending money.",
  "OTP Scam": "Banks, couriers, and friends never need your 6-digit OTP to cancel a debit or verify an account.",
  "KYC Scam": "Real banks and telecom providers never suspend accounts in 2 hours via random SMS links. Always use the official app.",
  "Parcel Scam": "Check the tracking link carefully and never pay small 'redelivery' or 'customs' fees through unknown web links.",
  "Fake Job": "Legitimate employers never ask for registration fees, security deposits, or paid 'task unlocks' to hire you.",
  "Phishing": "Watch for panic deadlines, HTTP (not HTTPS) links, strange domain endings (.xyz, .top, .icu), and 'too good to be true' prizes.",
  "Genuine Safety": "Look for official domains, no pressure tactics, and clear warnings telling you NOT to share OTPs or PINs."
};

/* ---------- 2. Fictional Case Library (18 Cases) ----------
   - 12 Scam cases + 6 Genuine cases
   - Channels: "sms", "email", "chat", "website"
   - ALL names, banks, phone numbers & links are 100% fictional.
   - Inside HTML content, suspicious parts use:
       <span class="clue" data-clue="id">text</span>
     and harmless distractions use:
       <span class="safe-decoy">text</span>
   ---------------------------------------------------------- */
const CASES = [
  // ---- 1. KYC SCAM (SMS) ----
  {
    id: "kyc-sms-1",
    channel: "sms",
    category: "KYC Scam",
    isScam: true,
    clock: "9:14",
    senderName: "VK-KAVRY9",
    senderSub: "+91 90000 11223",
    verified: false,
    timeLabel: "Today • 9:12 AM",
    hintTip: "Check the sender ID spelling, the time pressure, and the web address ending.",
    bodyHTML: `
      Dear Customer, your Kaveri Bank account
      <span class="clue" data-clue="urgent">will be BLOCKED in 2 hours</span>
      because your KYC has expired.
      Update immediately here:
      <span class="clue clue-link" data-clue="link">http://kaveri-kyc-update99.xyz</span>
      or <span class="clue" data-clue="threat">all balance will be frozen</span>.
    `,
    clues: [
      { id: "urgent", label: "2-hour threat", why: "Scammers create panic so you click without thinking." },
      { id: "link", label: "Fake .xyz link", why: "It uses HTTP (insecure), random numbers (99), and a .xyz domain instead of the bank's real site." },
      { id: "threat", label: "Freeze warning", why: "Real banks send official notices weeks earlier, never scary SMS threats." }
    ],
    explanation: {
      summary: "This is a classic India-style bank KYC scam SMS designed to steal your login and card details.",
      points: [
        "<strong>Misspelled sender:</strong> <code>VK-KAVRY9</code> uses weird letters and numbers plus a personal mobile number.",
        "<strong>Panic deadline:</strong> Claiming your account will be blocked in 2 hours pushes you to rush.",
        "<strong>Suspicious link:</strong> <code>http://kaveri-kyc-update99.xyz</code> is NOT the bank's official website."
      ],
      rule: "Golden Rule: Never update KYC through an SMS link. Always visit your bank branch or open the official bank app yourself."
    }
  },

  // ---- 2. OTP SCAM (SMS) ----
  {
    id: "otp-sms-1",
    channel: "sms",
    category: "OTP Scam",
    isScam: true,
    clock: "14:22",
    senderName: "Unknown Number",
    senderSub: "+91 90000 33445",
    verified: false,
    timeLabel: "Today • 2:20 PM",
    hintTip: "Look at what the message asks you to share to 'cancel' the fake charge.",
    bodyHTML: `
      ALERT: ₹24,999 is being debited from your Narmada Bank card at <span class="safe-decoy">MelaMart</span>.
      If this was NOT you, <span class="clue" data-clue="call">call +91 90000 33445 immediately</span>
      and <span class="clue" data-clue="otp">share the 6-digit OTP</span> to
      <span class="clue" data-clue="cancel">cancel the transaction now</span>.
    `,
    clues: [
      { id: "call", label: "Personal phone number", why: "Banks use official toll-free helplines, not random mobile numbers." },
      { id: "otp", label: "Asks for 6-digit OTP", why: "Sharing an OTP actually APPROVES the scammer's payment instead of stopping it." },
      { id: "cancel", label: "Fake cancel trick", why: "No bank ever needs your OTP to cancel a transaction." }
    ],
    explanation: {
      summary: "This fake debit alert tricks you with fear of losing ₹24,999 so you hand over your OTP.",
      points: [
        "<strong>OTP trap:</strong> A 6-digit OTP is your digital key. Giving it away lets the thief complete the transfer.",
        "<strong>Fake helpline:</strong> Real banks never ask you to call a 10-digit mobile number.",
        "<strong>Check directly:</strong> Open your bank app or check the official number printed on your card."
      ],
      rule: "Golden Rule: Nobody — not even your bank — ever needs your OTP to cancel or block a payment."
    }
  },

  // ---- 3. PARCEL SCAM (SMS) ----
  {
    id: "parcel-sms-1",
    channel: "sms",
    category: "Parcel Scam",
    isScam: true,
    clock: "16:05",
    senderName: "SD-ALERT1",
    senderSub: "+91 90000 44118",
    verified: false,
    timeLabel: "Today • 4:03 PM",
    hintTip: "Pay attention to small fee demands and the tracking website link.",
    bodyHTML: `
      SuryaDrop Courier: Your parcel <span class="safe-decoy">#SD4920</span> could not be delivered (incomplete address).
      <span class="clue" data-clue="fee">Pay ₹49 redelivery fee</span> within
      <span class="clue" data-clue="urgent">12 hours</span> or it will be returned.
      Update address:
      <span class="clue clue-link" data-clue="link">http://suryadrop-redeliver.click/pay</span>
    `,
    clues: [
      { id: "fee", label: "₹49 small fee trap", why: "Once you enter card details for a tiny ₹49 fee, scammers drain much more money." },
      { id: "urgent", label: "12-hour deadline", why: "Fake couriers rush you so you don't pause to check your real orders." },
      { id: "link", label: "Fake .click link", why: "It uses insecure HTTP and a suspicious .click domain name." }
    ],
    explanation: {
      summary: "Parcel scams ask for a tiny fee (like ₹49) so it feels harmless, just to steal your card or UPI info.",
      points: [
        "<strong>Tiny fee bait:</strong> Asking for ₹49 lowers your guard, but the payment page steals your full card details.",
        "<strong>Sketchy domain:</strong> <code>suryadrop-redeliver.click</code> is not a real courier portal.",
        "<strong>Verify independently:</strong> Always track packages inside the shopping app where you placed the order."
      ],
      rule: "Golden Rule: Small 'redelivery fee' links in SMS messages are a major trap. Check your order app directly."
    }
  },

  // ---- 4. GENUINE OTP (SMS) ----
  {
    id: "gen-sms-otp",
    channel: "sms",
    category: "Genuine Safety",
    isScam: false,
    clock: "11:30",
    senderName: "KV-KAVERI",
    senderSub: "Verified Service Alert",
    verified: true,
    timeLabel: "Today • 11:29 AM",
    hintTip: "Notice whether there are any links, phone numbers to call, or requests to share info.",
    bodyHTML: `
      Your OTP for logging in to Kaveri Bank NetBanking is <span class="safe-decoy">482910</span>.
      Valid for 5 minutes.
      Kaveri Bank never calls or asks for your OTP, PIN, or password.
      Do NOT share this code with anyone.
    `,
    explanation: {
      summary: "This is a genuine bank OTP message (assuming YOU just tried to log in yourself).",
      points: [
        "<strong>No links or callbacks:</strong> It does not tell you to click a URL or call a mobile number.",
        "<strong>Safety reminder:</strong> It clearly warns you NOT to share the OTP with anyone.",
        "<strong>Verified sender:</strong> Clean official sender ID with no random digits."
      ],
      rule: "Golden Rule: Genuine OTP messages inform you of your own login and never ask you to send the code anywhere."
    }
  },

  // ---- 5. GENUINE PARCEL (SMS) ----
  {
    id: "gen-sms-parcel",
    channel: "sms",
    category: "Genuine Safety",
    isScam: false,
    clock: "13:10",
    senderName: "PM-TRACK",
    senderSub: "Official Courier Alert",
    verified: true,
    timeLabel: "Today • 1:08 PM",
    hintTip: "Does this message ask for money, passwords, or urgent action?",
    bodyHTML: `
      ParcelMitra: Good news! Your prepaid order <span class="safe-decoy">#PM4082</span> is out for delivery today between 2 PM and 5 PM.
      No payment is required.
      Track anytime at <span class="clue-link">https://parcelmitra.demo/orders</span>
    `,
    explanation: {
      summary: "This is a safe, genuine delivery update from a fictional courier.",
      points: [
        "<strong>No payment demand:</strong> It confirms the order is prepaid and ₹0 is due.",
        "<strong>Clean official domain:</strong> Uses HTTPS and the exact official domain (<code>parcelmitra.demo</code>).",
        "<strong>No pressure:</strong> Friendly update with no scary warnings or countdowns."
      ],
      rule: "Golden Rule: Real delivery updates match orders you actually placed and never demand surprise link payments."
    }
  },

  // ---- 6. FAKE JOB SCAM (EMAIL) ----
  {
    id: "job-email-1",
    channel: "email",
    category: "Fake Job",
    isScam: true,
    clock: "10:18",
    subject: "URGENT: Shortlisted for Work From Home — ₹3,500/Day!",
    fromName: "QuickEarn HR Team",
    fromEmail: "hr-team@quickearn-jobs.top",
    toEmail: "you@mail.demo",
    timeLabel: "Today, 10:15 AM",
    hintTip: "Check the sender's email domain, the promised salary, and whether they ask for money.",
    bodyHTML: `
      <p>Dear Candidate,</p>
      <p>Congratulations! You are selected with <span class="safe-decoy">no interview needed</span>.
      Work just 2 hours daily from home and
      <span class="clue" data-clue="salary">earn ₹3,500/day guaranteed</span>!</p>
      <p>To confirm your joining kit, please
      <span class="clue" data-clue="fee">pay a ₹999 refundable security deposit</span>
      and reply with <span class="clue" data-clue="id">your government ID copy today</span>.</p>
      <p>Hurry, offer closes tonight!</p>
    `,
    signature: "HR Desk • QuickEarn Careers",
    clues: [
      { id: "salary", label: "Unrealistic ₹3,500/day", why: "Huge guaranteed daily pay for easy 2-hour work is classic scam bait." },
      { id: "fee", label: "₹999 deposit fee", why: "Real companies PAY you to work — they never ask you for a security deposit." },
      { id: "id", label: "Asks for ID copy by email", why: "Scammers can misuse your ID documents for identity theft." }
    ],
    explanation: {
      summary: "Fake job emails target students and job seekers with easy money promises, then charge fees or steal IDs.",
      points: [
        "<strong>Too good to be true:</strong> ₹3,500/day for 2 hours with zero interview is unrealistic.",
        "<strong>Upfront fee:</strong> A 'refundable security deposit' is almost never refunded.",
        "<strong>Suspicious email domain:</strong> <code>quickearn-jobs.top</code> looks unprofessional and unofficial."
      ],
      rule: "Golden Rule: If a job asks you to pay money to get hired, walk away immediately."
    }
  },

  // ---- 7. UPI SCAM (EMAIL) ----
  {
    id: "upi-email-1",
    channel: "email",
    category: "UPI Scam",
    isScam: true,
    clock: "18:45",
    subject: "Claim Your ₹5,000 Festival Cashback Now!",
    fromName: "MudraTap Rewards",
    fromEmail: "rewards@mudratap-bonus.buzz",
    toEmail: "you@mail.demo",
    timeLabel: "Today, 6:40 PM",
    hintTip: "Look at the email sender address and what you must enter to 'receive' cashback.",
    bodyHTML: `
      <p>Hello Lucky User,</p>
      <p>You have been chosen to receive <strong>₹5,000 Festival Cashback</strong> in your MudraTap wallet!</p>
      <p>Simply click below, scan the QR code, and
      <span class="clue" data-clue="pin">enter your UPI PIN to receive the money</span>.</p>
      <span class="email-cta clue" data-clue="link">Claim Cashback → mudratap-bonus.buzz</span>
      <p><span class="clue" data-clue="sender">From: rewards@mudratap-bonus.buzz</span></p>
    `,
    signature: "Offer valid for the next 30 minutes only.",
    clues: [
      { id: "pin", label: "Enter UPI PIN to receive", why: "UPI PIN is ONLY for sending money out of your account — never for receiving!" },
      { id: "link", label: "Fake .buzz claim button", why: "Official payment apps never send cashback claim links on .buzz domains." },
      { id: "sender", label: "Unofficial email domain", why: "mudratap-bonus.buzz is a lookalike scam domain, not mudratap.demo." }
    ],
    explanation: {
      summary: "This email flips how UPI works to steal ₹5,000 from your bank account instead of paying you.",
      points: [
        "<strong>PIN myth:</strong> Entering your UPI PIN always DEDUCTS money from your account.",
        "<strong>Fake sender:</strong> <code>mudratap-bonus.buzz</code> is not the real payment company's domain.",
        "<strong>QR scam:</strong> Scanning an unknown QR code can authorize instant payments."
      ],
      rule: "Golden Rule: Receiving money NEVER requires scanning a QR code or entering your UPI PIN."
    }
  },

  // ---- 8. ELECTRICITY BILL PHISHING (EMAIL) ----
  {
    id: "bill-email-1",
    channel: "email",
    category: "Phishing",
    isScam: true,
    clock: "19:50",
    subject: "FINAL WARNING: Electricity Disconnection Tonight at 9:30 PM",
    fromName: "ShaktiGrid Billing",
    fromEmail: "alerts@shaktigrid-bill.icu",
    toEmail: "you@mail.demo",
    timeLabel: "Today, 7:48 PM",
    hintTip: "Check the urgency threat, the sender domain ending, and the payment link.",
    bodyHTML: `
      <p>Dear Consumer,</p>
      <p>Your previous month's electricity bill was <span class="safe-decoy">not updated</span> in our system.</p>
      <p><strong><span class="clue" data-clue="threat">Power will be disconnected TONIGHT at 9:30 PM</span></strong>
      unless you pay immediately.</p>
      <p>Pay now to avoid blackout:
      <span class="clue clue-link" data-clue="link">http://shaktigrid-paynow.xyz/bill</span></p>
      <p>Sender address: <span class="clue" data-clue="domain">alerts@shaktigrid-bill.icu</span></p>
    `,
    signature: "ShaktiGrid Emergency Desk",
    clues: [
      { id: "threat", label: "Same-night cutoff threat", why: "Utility companies give advance written notices, not sudden 9:30 PM email threats." },
      { id: "link", label: "Insecure .xyz pay link", why: "HTTP .xyz sites are common phishing pages that steal banking details." },
      { id: "domain", label: "Fake .icu domain", why: "ShaktiGrid's fake alerts come from a sketchy .icu email domain." }
    ],
    explanation: {
      summary: "The 'electricity cut tonight' threat is a very common scare tactic used to force rushed payments.",
      points: [
        "<strong>Fear tactic:</strong> Threatening a blackout in 2 hours makes people panic and skip checking.",
        "<strong>Double sketchy domains:</strong> Both <code>.icu</code> and <code>.xyz</code> are unrelated fake domains.",
        "<strong>Always verify:</strong> Check your bill status on the official electricity board app or paper bill."
      ],
      rule: "Golden Rule: Real utility boards do not threaten instant night-time disconnection via random email links."
    }
  },

  // ---- 9. GENUINE JOB EMAIL ----
  {
    id: "gen-email-job",
    channel: "email",
    category: "Genuine Safety",
    isScam: false,
    clock: "15:02",
    subject: "Application Received: Junior Developer Intern (Ref #KS-2026-14)",
    fromName: "KiranSoft Talent Team",
    fromEmail: "careers@kiransoft.demo",
    toEmail: "you@mail.demo",
    timeLabel: "Today, 3:00 PM",
    hintTip: "Check if it asks for money, passwords, or instant replies.",
    bodyHTML: `
      <p>Hello,</p>
      <p>Thank you for applying for the <span class="safe-decoy">Junior Developer Intern</span> role (Ref #KS-2026-14) at KiranSoft.</p>
      <p>Our team will review your application and email interview slots next week.
      Note: KiranSoft <strong>never charges any registration or deposit fee</strong> at any stage of hiring.</p>
      <p>You can view your application status inside our official careers portal anytime.</p>
    `,
    signature: "Warm regards, Hiring Team • KiranSoft",
    explanation: {
      summary: "This is a genuine internship application confirmation email.",
      points: [
        "<strong>Zero fee policy:</strong> It clearly confirms no money is ever charged during hiring.",
        "<strong>Clean domain:</strong> Comes from the official <code>careers@kiransoft.demo</code> address.",
        "<strong>Realistic timeline:</strong> References an actual application and gives a normal review timeframe."
      ],
      rule: "Golden Rule: Real hiring emails acknowledge your application, reference a job ID, and never ask for money."
    }
  },

  // ---- 10. GENUINE BANK STATEMENT EMAIL ----
  {
    id: "gen-email-bank",
    channel: "email",
    category: "Genuine Safety",
    isScam: false,
    clock: "08:30",
    subject: "Your Monthly E-Statement for October is Ready",
    fromName: "Kaveri Bank Statements",
    fromEmail: "statements@kaveribank.demo",
    toEmail: "you@mail.demo",
    timeLabel: "Today, 8:28 AM",
    hintTip: "Notice how this email avoids risky links and panic language.",
    bodyHTML: `
      <p>Dear Account Holder,</p>
      <p>Your monthly account e-statement for <span class="safe-decoy">October</span> is now available.</p>
      <p>To view it safely, please open the <strong>official Kaveri Bank app</strong> or type our website address directly into your browser.</p>
      <p>For your security, this email contains <strong>no login links and no OTP requests</strong>.</p>
    `,
    signature: "Customer Care • Kaveri Bank (Official Notice)",
    explanation: {
      summary: "This is a safe, genuine bank notification following strong security practices.",
      points: [
        "<strong>No phishing link:</strong> It tells you to open the official app yourself instead of clicking a link.",
        "<strong>Official sender:</strong> Sent from <code>statements@kaveribank.demo</code>.",
        "<strong>Calm tone:</strong> No threat of freezing or blocking your account."
      ],
      rule: "Golden Rule: The safest emails never push you to log in through an embedded link."
    }
  },

  // ---- 11. UPI COLLECT REQUEST SCAM (CHAT) ----
  {
    id: "upi-chat-1",
    channel: "chat",
    category: "UPI Scam",
    isScam: true,
    clock: "17:20",
    senderName: "Buyer (Bicycle Listing)",
    senderSub: "+91 90000 55667",
    verified: false,
    notice: "This sender is not in your contacts.",
    hintTip: "When selling an item online, should you ever enter your UPI PIN to get paid?",
    messages: [
      { side: "incoming", text: "Hi, I want to buy your used bicycle for ₹4,000. Sending advance right now!", time: "5:17 PM" },
      { side: "outgoing", text: "Okay! Please pay when you pick it up or send to my UPI ID.", time: "5:18 PM" },
      {
        side: "incoming",
        html: `I sent a <span class="clue" data-clue="collect">UPI collect request</span>!
               Just tap Approve and <span class="clue" data-clue="pin">enter your UPI PIN to accept ₹4,000</span>.
               <span class="clue" data-clue="hurry">Hurry, I'm leaving town in 10 mins!</span>`,
        time: "5:19 PM"
      }
    ],
    clues: [
      { id: "collect", label: "Collect request trick", why: "A 'collect request' pulls money OUT of your account — buyers send money directly, never via collect." },
      { id: "pin", label: "UPI PIN to receive", why: "Never enter your UPI PIN to receive money from a buyer." },
      { id: "hurry", label: "10-minute rush", why: "Scammers rush sellers so they tap Approve without reading the warning." }
    ],
    explanation: {
      summary: "The 'online buyer advance' scam tricks sellers into approving a payment request out of their own account.",
      points: [
        "<strong>Collect = PAY:</strong> Approving a collect request sends YOUR money to the buyer.",
        "<strong>PIN = Debit:</strong> You never type your UPI PIN when someone pays you.",
        "<strong>Artificial rush:</strong> Saying 'leaving town in 10 mins' stops you from reading carefully."
      ],
      rule: "Golden Rule: When selling online, just share your UPI ID and wait for the credit alert — NEVER approve a request or enter your PIN."
    }
  },

  // ---- 12. FAKE PART-TIME JOB (CHAT) ----
  {
    id: "job-chat-1",
    channel: "chat",
    category: "Fake Job",
    isScam: true,
    clock: "20:05",
    senderName: "Meera HR (Part-Time)",
    senderSub: "+91 90000 77889",
    verified: false,
    notice: "Unknown business contact • SamvadChat",
    hintTip: "Look for easy-money claims, upfront deposits, and fake scarcity.",
    messages: [
      {
        side: "incoming",
        html: `Hello! Easy student job: <span class="clue" data-clue="easy">like 5 videos and earn ₹1,500/day</span>!`,
        time: "8:02 PM"
      },
      {
        side: "incoming",
        html: `First <span class="clue" data-clue="deposit">deposit ₹500 to unlock VIP tasks</span> and double your payout.
               <span class="clue" data-clue="scarcity">Only 2 seats left — join now!</span>`,
        time: "8:03 PM"
      }
    ],
    clues: [
      { id: "easy", label: "₹1,500/day for likes", why: "No real company pays thousands a day just to click 'like' on videos." },
      { id: "deposit", label: "₹500 unlock fee", why: "Task scams pay a tiny amount once to build trust, then steal big 'VIP deposits'." },
      { id: "scarcity", label: "Only 2 seats left", why: "Fake scarcity pressures you to pay fast without checking with parents or teachers." }
    ],
    explanation: {
      summary: "This is a classic 'like-and-earn' task scam targeting students on chat apps.",
      points: [
        "<strong>Impossible pay:</strong> Clicking 5 likes does not earn ₹1,500/day.",
        "<strong>Pay-to-earn trap:</strong> Legitimate part-time jobs never make you deposit money to 'unlock' work.",
        "<strong>Urgent scarcity:</strong> 'Only 2 seats left' pushes you into making a quick mistake."
      ],
      rule: "Golden Rule: Block and report any random chat message offering high daily pay for liking videos or posts."
    }
  },

  // ---- 13. IMPERSONATION OTP SCAM (CHAT) ----
  {
    id: "otp-chat-1",
    channel: "chat",
    category: "OTP Scam",
    isScam: true,
    clock: "21:12",
    senderName: "Rohan Verma (New No.)",
    senderSub: "+91 90000 99001",
    verified: false,
    notice: "This number is NOT saved as Rohan in your phone.",
    hintTip: "Notice the 'new number' claim and the urgent request for a 6-digit code.",
    messages: [
      {
        side: "incoming",
        html: `Hey! It's Rohan, <span class="clue" data-clue="newnum">my phone crashed so using a new number</span>.`,
        time: "9:10 PM"
      },
      {
        side: "incoming",
        html: `Emergency! I accidentally sent a <span class="clue" data-clue="code">6-digit code to your phone</span> for my exam login.
               <span class="clue" data-clue="rush">Forward it fast pls!!</span>`,
        time: "9:11 PM"
      }
    ],
    clues: [
      { id: "newnum", label: "Unverified 'new number'", why: "Scammers pretend to be friends or classmates from unknown numbers." },
      { id: "code", label: "Asks for 6-digit code", why: "That code is likely a login OTP to hijack YOUR chat or bank account!" },
      { id: "rush", label: "Emergency rush", why: "Urgency prevents you from calling your real friend to verify." }
    ],
    explanation: {
      summary: "Even if a message sounds like your best friend, forwarding a 6-digit code can lock you out of your own accounts.",
      points: [
        "<strong>Verify by voice:</strong> Call your friend on their OLD saved number to check if it's really them.",
        "<strong>Account takeover:</strong> That 6-digit code could be used to steal your SamvadChat, email, or bank account.",
        "<strong>No exceptions:</strong> Never forward OTPs even to friends or family over chat."
      ],
      rule: "Golden Rule: Always call a friend on their saved number before helping with any urgent money or code request."
    }
  },

  // ---- 14. GENUINE CLASSMATE CHAT ----
  {
    id: "gen-chat-1",
    channel: "chat",
    category: "Genuine Safety",
    isScam: false,
    clock: "16:40",
    senderName: "Ananya Rao",
    senderSub: "Saved Contact • Classmate",
    verified: true,
    notice: "End-to-end encrypted chat with your saved contact.",
    hintTip: "Does this message ask for money, links to unknown sites, or private codes?",
    messages: [
      { side: "incoming", text: "Hey! I uploaded our science project slides to the shared VidyaPortal folder.", time: "4:38 PM" },
      { side: "incoming", text: "Can you check if Slide 4 chart looks clear? See you in the lab tomorrow at 10 AM!", time: "4:39 PM" },
      { side: "outgoing", text: "Sure, I'll check it tonight and bring my notes.", time: "4:40 PM" }
    ],
    explanation: {
      summary: "This is a completely safe, everyday message from a saved classmate.",
      points: [
        "<strong>Known contact:</strong> Comes from Ananya's real saved number, not a stranger.",
        "<strong>No money or codes:</strong> Zero requests for OTPs, PINs, or payments.",
        "<strong>Safe platform:</strong> Mentions your normal school folder with no sketchy links."
      ],
      rule: "Golden Rule: Normal conversations with saved contacts that don't ask for secrets or money are safe."
    }
  },

  // ---- 15. FAKE SIM KYC WEBSITE ----
  {
    id: "kyc-web-1",
    channel: "website",
    category: "KYC Scam",
    isScam: true,
    clock: "12:15",
    sslSafe: false,
    urlHTML: `<span class="clue" data-clue="url">http://tara-sim-kyc-alert.top/verify</span>`,
    bannerType: "urgent",
    siteName: "TaraMobile KYC Desk",
    bannerSub: `<span class="clue" data-clue="urgent">SIM Will Stop Working in 4 Hours!</span>`,
    webCopy: "Enter your payment details below to keep your mobile number active:",
    formFields: [
      { html: "Full Name & Mobile Number" },
      { html: `<span class="clue" data-clue="card">Debit Card Number, Expiry & CVV</span>` },
      { html: "6-Digit OTP Verification Code" }
    ],
    submitText: "Verify SIM Now",
    hintTip: "Check the address bar (HTTP & .top), the countdown scare, and why a SIM asks for card CVV!",
    clues: [
      { id: "url", label: "HTTP & fake .top URL", why: "The padlock is missing (not HTTPS) and tara-sim-kyc-alert.top is not TaraMobile's official site." },
      { id: "urgent", label: "4-hour SIM cutoff", why: "Scare banners rush you into filling out the form." },
      { id: "card", label: "Asks for Card + CVV", why: "SIM KYC NEVER requires your debit card number or 3-digit CVV!" }
    ],
    explanation: {
      summary: "This phishing webpage pretends to be a telecom KYC portal to steal your full debit card and CVV.",
      points: [
        "<strong>No HTTPS padlock:</strong> Unsecured HTTP pages cannot be trusted with private data.",
        "<strong>Strange domain:</strong> Real telecom providers use clean official domains, not <code>.top</code>.",
        "<strong>Irrelevant data:</strong> A mobile company does NOT need your bank card CVV for SIM KYC."
      ],
      rule: "Golden Rule: Always check the browser address bar first — and never type your CVV or OTP on a random site."
    }
  },

  // ---- 16. FAKE PRIZE / SHOPPING WEBSITE ----
  {
    id: "prize-web-1",
    channel: "website",
    category: "Phishing",
    isScam: true,
    clock: "15:44",
    sslSafe: false,
    urlHTML: `<span class="clue" data-clue="url">http://melamart-lucky-spin99.shop/claim</span>`,
    bannerType: "festive",
    siteName: "🎉 MelaMart Lucky Winner!",
    bannerSub: `<span class="clue" data-clue="prize">Win a Z-Phone Pro for just ₹199!</span>`,
    timerPill: `<span class="clue" data-clue="timer">Offer expires in 01:59</span>`,
    webCopy: "Congratulations! You are Visitor #1,000,000. Pay ₹199 shipping right now to claim your prize!",
    formFields: [
      { html: "Delivery Address" },
      { html: "Card Number & UPI Details" }
    ],
    submitText: "Claim Z-Phone Now (₹199)",
    hintTip: "Look closely at the URL, the unbelievable price, and the fake countdown clock.",
    clues: [
      { id: "url", label: "Fake .shop URL", why: "melamart-lucky-spin99.shop uses random numbers and HTTP — it's a clone site." },
      { id: "prize", label: "Z-Phone for ₹199", why: "Nobody gives away a brand-new smartphone for ₹199 to random visitors." },
      { id: "timer", label: "Fake 01:59 timer", why: "Countdown timers trick you into paying before you can think or check." }
    ],
    explanation: {
      summary: "Fake giveaway websites promise expensive gadgets for tiny shipping fees to steal your payment details.",
      points: [
        "<strong>Too good to be true:</strong> A costly phone for ₹199 is always a scam.",
        "<strong>Fake urgency timer:</strong> If you refresh the page, the timer usually resets.",
        "<strong>Clone domain:</strong> <code>lucky-spin99.shop</code> is designed to copy a real shopping site's look."
      ],
      rule: "Golden Rule: If a prize sounds unbelievably cheap and has a ticking countdown, close the tab right away."
    }
  },

  // ---- 17. FAKE PARCEL CUSTOMS WEBSITE ----
  {
    id: "parcel-web-1",
    channel: "website",
    category: "Parcel Scam",
    isScam: true,
    clock: "11:05",
    sslSafe: true,
    urlHTML: `<span class="clue" data-clue="url">https://suryadrop-customs-pay.click/pay</span>`,
    bannerType: "urgent",
    siteName: "SuryaDrop Customs Hold",
    bannerSub: "Package #SD8812 Held at Warehouse",
    webCopy: `Address missing. <span class="clue" data-clue="fee">Pay ₹149 clearance fee immediately</span> to release your parcel.`,
    formFields: [
      { html: "Home Address" },
      { html: `<span class="clue" data-clue="pin">Debit Card & ATM PIN</span>` }
    ],
    submitText: "Pay ₹149 & Release",
    hintTip: "Notice the padlock doesn't always mean safe! Check the domain ending and what the form asks for.",
    clues: [
      { id: "url", label: "HTTPS fake .click site", why: "Even scammers can get HTTPS padlocks! Always READ the domain name (.click)." },
      { id: "fee", label: "Immediate ₹149 fee", why: "Surprise online customs fees via random links are a common phishing trap." },
      { id: "pin", label: "Asks for ATM PIN", why: "No legitimate website EVER asks for your 4-digit ATM PIN online!" }
    ],
    explanation: {
      summary: "Important lesson: A padlock icon (HTTPS) only means the connection is encrypted — scammers can still use fake .click domains!",
      points: [
        "<strong>HTTPS myth:</strong> Always check the actual website spelling, not just the padlock icon.",
        "<strong>ATM PIN red flag:</strong> No courier or shop ever asks for your ATM PIN online.",
        "<strong>Verify orders:</strong> Log into your shopping account directly to check real delivery issues."
      ],
      rule: "Golden Rule: A padlock does NOT prove a site is honest. Always read the domain name and never share your ATM PIN."
    }
  },

  // ---- 18. GENUINE SCHOLARSHIP WEBSITE ----
  {
    id: "gen-web-portal",
    channel: "website",
    category: "Genuine Safety",
    isScam: false,
    clock: "10:00",
    sslSafe: true,
    urlHTML: `https://vidyaportal.demo/scholarships`,
    bannerType: "clean",
    siteName: "VidyaPortal Student Services",
    bannerSub: "Annual Merit Scholarship 2026",
    webCopy: "Applications are open until 30th November. There is ZERO application fee. Log in using only your registered Student ID — we never ask for bank PIN, CVV, or UPI PIN.",
    formFields: [
      { html: "Registered Student ID (e.g. VP-2026-104)" },
      { html: "Portal Password" }
    ],
    submitText: "Open Student Application",
    hintTip: "Check the domain name, HTTPS padlock, deadline realism, and what information the form asks for.",
    explanation: {
      summary: "This is a clean, genuine student scholarship portal with strong safety habits.",
      points: [
        "<strong>Official clean domain:</strong> Uses HTTPS and the exact official domain (<code>vidyaportal.demo</code>).",
        "<strong>No fee or financial trap:</strong> Clearly states zero fee and asks only for your Student ID.",
        "<strong>Realistic deadline:</strong> Gives plenty of time instead of a scary 2-hour countdown."
      ],
      rule: "Golden Rule: Official portals use clean domains, give calm deadlines, and never ask for CVV or PINs to apply."
    }
  }
];

/* ---------- 2B. Cartoon Video Story Data (18 Hinglish Stories) ----------
   Each line has:
   - who: "riya" or "kabir"
   - mood: "normal" | "worried" | "happy" | "shocked"
   - text: simple Hinglish subtitle shown on screen
   - say:  Devanagari Hindi text spoken by Web Speech API (hi-IN)
   - optional clueId + clueHtml (clickable evidence after intro ends)
   IMPORTANT: Intro lines are 100% neutral — NEVER reveal scam/safe
   before the player chooses! Explanation plays in outroGood/outroBad.
   --------------------------------------------------------------------- */
const STORY_DATA = {
  "kyc-sms-1": {
    friend: "kabir",
    neutralTopic: "SMS • Bank Message",
    lossAmount: 2500,
    lines: [
      { who: "kabir", mood: "worried", text: "Yaar Riya, mujhe SMS aaya ki mera Kaveri Bank account 2 ghante mein band ho jayega.", say: "यार रिया, मुझे एसएमएस आया कि मेरा कावेरी बैंक अकाउंट दो घंटे में बंद हो जाएगा।", clueId: "s_kyc1", clueHtml: `Yaar Riya, mujhe SMS aaya ki <span class="story-clue" data-story-clue="s_kyc1">mera Kaveri Bank account 2 ghante mein band ho jayega.</span>` },
      { who: "kabir", mood: "worried", text: "Maine socha jaldi se link khol kar KYC update kar doon, warna problem ho jayegi.", say: "मैंने सोचा जल्दी से लिंक खोलकर केवाईसी अपडेट कर दूं, वरना प्रॉब्लम हो जाएगी।" },
      { who: "riya", mood: "normal", text: "Ek minute ruko Kabir, mujhe phone dikhao. Pehle message padh kar decide karte hain.", say: "एक मिनट रुको कबीर, मुझे फोन दिखाओ। पहले मैसेज पढ़कर डिसाइड करते हैं।" }
    ],
    outroGood: [
      { who: "kabir", mood: "happy", text: "Wah Riya! Official app se check karne ka idea bilkul sahi tha!", say: "वाह रिया! ऑफिशियल ऐप से चेक करने का आइडिया बिल्कुल सही था!" },
      { who: "riya", mood: "happy", text: "Haan, 2 ghante ki warning aur .xyz link fake SMS ke signs hote hain. Paise safe rahe!", say: "हां, दो घंटे की वॉर्निंग और डॉट एक्सवाईज़ेड लिंक फेक एसएमएस के निशान होते हैं। पैसे सेफ रहे!" }
    ],
    outroBad: [
      { who: "kabir", mood: "shocked", text: "Arre yaar! Link kholte hi mere wallet se paise kat gaye!", say: "अरे यार! लिंक खोलते ही मेरे वॉलेट से पैसे कट गए!" },
      { who: "riya", mood: "worried", text: "Agli baar sender aur .xyz link dekho. Asli bank kabhi SMS link se KYC nahi maangta.", say: "अगली बार सेंडर और डॉट एक्सवाईज़ेड लिंक देखो। असली बैंक कभी एसएमएस लिंक से केवाईसी नहीं मांगता।" }
    ],
    quizQuestion: "Kabir ko ab kya karna chahiye?",
    quizHint: "Sender ki spelling, 2 ghante ki urgency, aur web link ka ending dhyan se dekho.",
    options: [
      { text: "Link khol kar turant apna KYC aur card details daal do.", ok: false },
      { text: "SMS ka link mat kholo — official Kaveri Bank app kholkar ya branch jaakar check karo.", ok: true },
      { text: "Usi unknown mobile number par call karke details pooch lo.", ok: false }
    ],
    happyLine: "Bach gaya! Ab hamesha official app se hi check karunga!",
    shockLine: "Fake KYC link se wallet se paise ud gaye!"
  },

  "otp-sms-1": {
    friend: "riya",
    neutralTopic: "SMS • Card Alert",
    lossAmount: 3000,
    lines: [
      { who: "riya", mood: "worried", text: "Kabir, mujhe alert aaya ki mere card se ₹24,999 debit hone wale hain.", say: "कबीर, मुझे अलर्ट आया कि मेरे कार्ड से चौबीस हज़ार नौ सौ निन्यानवे रुपये डेबिट होने वाले हैं।" },
      { who: "riya", mood: "worried", text: "Ismein likha hai ki cancel karne ke liye is number par 6-digit OTP bata doon.", say: "इसमें लिखा है कि कैंसल करने के लिए इस नंबर पर छह डिजिट का ओटीपी बता दूं।", clueId: "s_otp1", clueHtml: `Ismein likha hai ki <span class="story-clue" data-story-clue="s_otp1">cancel karne ke liye is number par 6-digit OTP bata doon.</span>` },
      { who: "kabir", mood: "normal", text: "Ruko Riya, call karne se pehle poora message mujhe bhi dikhao.", say: "रुको रिया, कॉल करने से पहले पूरा मैसेज मुझे भी दिखाओ।" }
    ],
    outroGood: [
      { who: "riya", mood: "happy", text: "Thank God maine call nahi kiya! Mera card aur paise bilkul safe hain!", say: "थैंक गॉड मैंने कॉल नहीं किया! मेरा कार्ड और पैसे बिल्कुल सेफ हैं!" },
      { who: "kabir", mood: "happy", text: "Remember, koi bank OTP maang kar payment cancel nahi karta. OTP sirf secret key hai!", say: "याद रखो, कोई बैंक ओटीपी मांगकर पेमेंट कैंसल नहीं करता। ओटीपी सिर्फ सीक्रेट की है!" }
    ],
    outroBad: [
      { who: "riya", mood: "shocked", text: "Oh no Kabir! OTP batate hi payment approve ho gayi!", say: "ओह नो कबीर! ओटीपी बताते ही पेमेंट अप्रूव हो गई!" },
      { who: "kabir", mood: "worried", text: "OTP kisi ko dene se charge rukta nahi, ulta chori pakki ho jaati hai. Never share OTP!", say: "ओटीपी किसी को देने से चार्ज रुकता नहीं, उल्टा चोरी हो जाती है। कभी ओटीपी शेयर मत करो!" }
    ],
    quizQuestion: "Riya ko is alert par kya karna chahiye?",
    quizHint: "Socho: kya kisi mobile number par OTP batane se transaction cancel hoti hai?",
    options: [
      { text: "Jaldi call karke 6-digit OTP bata do taaki debit ruk jaye.", ok: false },
      { text: "OTP ko SMS mein forward kar do.", ok: false },
      { text: "Kisi ko OTP mat do — card ke peeche wale official number ya bank app par check karo.", ok: true }
    ],
    happyLine: "Thank you Kabir! OTP secret rakha, paise safe hain!",
    shockLine: "OTP batate hi payment approve ho gayi!"
  },

  "parcel-sms-1": {
    friend: "kabir",
    neutralTopic: "SMS • Delivery Update",
    lossAmount: 2000,
    lines: [
      { who: "kabir", mood: "normal", text: "Riya, SuryaDrop Courier se message aaya ki mera address incomplete tha.", say: "रिया, सूर्याड्रॉप कूरियर से मैसेज आया कि मेरा एड्रेस अधूरा था।" },
      { who: "kabir", mood: "normal", text: "Sirf ₹49 dene ko bola hai 12 ghante mein. Link par pay kar doon kya?", say: "सिर्फ उनचास रुपये देने को बोला है बारह घंटे में। लिंक पर पे कर दूं क्या?", clueId: "s_par1", clueHtml: `<span class="story-clue" data-story-clue="s_par1">Sirf ₹49 dene ko bola hai 12 ghante mein.</span> Link par pay kar doon kya?` },
      { who: "riya", mood: "normal", text: "Pehle message ki details aur link dekh lete hain, phir decide karenge.", say: "पहले मैसेज की डिटेल्स और लिंक देख लेते हैं, फिर डिसाइड करेंगे।" }
    ],
    outroGood: [
      { who: "kabir", mood: "happy", text: "Shukriya Riya! Shopping app mein order check karne se sab clear ho gaya!", say: "शुक्रिया रिया! शॉपिंग ऐप में ऑर्डर चेक करने से सब क्लियर हो गया!" },
      { who: "riya", mood: "happy", text: "₹49 jaisi chhoti fee aur .click link ek jaal hota hai card details churane ka!", say: "उनचास रुपये जैसी छोटी फीस और डॉट क्लिक लिंक कार्ड डिटेल्स चुराने का जाल होता है!" }
    ],
    outroBad: [
      { who: "kabir", mood: "shocked", text: "Arre! ₹49 dene gaya tha, account se ₹2,000 nikal gaye!", say: "अरे! उनचास रुपये देने गया था, अकाउंट से दो हज़ार निकल गए!" },
      { who: "riya", mood: "worried", text: "Hamesha shopping app ke andar hi delivery track karo, SMS payment link par mat jao.", say: "हमेशा शॉपिंग ऐप के अंदर ही डिलीवरी ट्रैक करो, एसएमएस पेमेंट लिंक पर मत जाओ।" }
    ],
    quizQuestion: "Kabir ko parcel message ka kya karna chahiye?",
    quizHint: "Fee ki demand, 12 ghante ka pressure, aur URL domain (.click) check karo.",
    options: [
      { text: "Link khol kar card se ₹49 turant pay kar do.", ok: false },
      { text: "SMS link ignore karo aur apni shopping app mein order status directly check karo.", ok: true },
      { text: "Dosto ko bhi wo link forward kar do.", ok: false }
    ],
    happyLine: "Smart move! Card aur paise dono safe rahe!",
    shockLine: "₹49 ke chakkar mein zyada paise kat gaye!"
  },

  "gen-sms-otp": {
    friend: "riya",
    neutralTopic: "SMS • Login Code",
    lossAmount: 1000,
    lines: [
      { who: "riya", mood: "normal", text: "Kabir, main abhi Kaveri Bank login kar rahi thi tab ye OTP message aaya.", say: "कबीर, मैं अभी कावेरी बैंक लॉगिन कर रही थी तब ये ओटीपी मैसेज आया।" },
      { who: "riya", mood: "normal", text: "Mujhe pata nahi ise use karna chahiye ya ignore kar doon.", say: "मुझे पता नहीं इसे यूज़ करना चाहिए या इग्नोर कर दूं।" },
      { who: "kabir", mood: "normal", text: "Achha dikhao, sender aur message text milkar check kar lete hain.", say: "अच्छा दिखाओ, सेंडर और मैसेज टेक्स्ट मिलकर चेक कर लेते हैं।" }
    ],
    outroGood: [
      { who: "riya", mood: "happy", text: "Ye sahi login OTP tha! Maine khud login kiya aur code kisi ko nahi diya.", say: "ये सही लॉगिन ओटीपी था! मैंने खुद लॉगिन किया और कोड किसी को नहीं दिया।" },
      { who: "kabir", mood: "happy", text: "Ismein koi link ya call number nahi tha, aur share na karne ki warning bhi thi!", say: "इसमें कोई लिंक या कॉल नंबर नहीं था, और शेयर ना करने की वॉर्निंग भी थी!" }
    ],
    outroBad: [
      { who: "riya", mood: "shocked", text: "Oops! Ye safe login code tha, galat step ho gaya!", say: "उप्स! ये सेफ लॉगिन कोड था, गलत स्टेप हो गया!" },
      { who: "kabir", mood: "worried", text: "Agar tum khud login kar rahe ho aur message mein link na ho, toh OTP sirf official app mein use karo.", say: "अगर तुम खुद लॉगिन कर रहे हो और मैसेज में लिंक ना हो, तो ओटीपी सिर्फ ऑफिशियल ऐप में यूज़ करो।" }
    ],
    quizQuestion: "Riya ko is OTP SMS ke saath kya karna chahiye?",
    quizHint: "Check karo ki kya message koi link de raha hai ya kisi ko OTP bhejne ko bol raha hai.",
    options: [
      { text: "Apna login complete karne ke liye sirf official bank app mein OTP daalo, kisi ko share mat karo.", ok: true },
      { text: "Ye OTP apne kisi dost ko chat par bhej do safe rakhne ke liye.", ok: false },
      { text: "Ghabra kar apna phone switch off karke SIM tod do.", ok: false }
    ],
    happyLine: "Bilkul sahi! OTP secret rakha aur login ho gaya!",
    shockLine: "Galat habit choose ki, caution penalty lag gayi!"
  },

  "gen-sms-parcel": {
    friend: "kabir",
    neutralTopic: "SMS • Courier Notice",
    lossAmount: 1000,
    lines: [
      { who: "kabir", mood: "normal", text: "Riya, ParcelMitra se message aaya hai mere prepaid order ke baare mein.", say: "रिया, पार्सलमित्र से मैसेज आया है मेरे प्रीपेड ऑर्डर के बारे में।" },
      { who: "kabir", mood: "normal", text: "Aaj dopahar 2 se 5 baje ke beech delivery ka time diya hai.", say: "आज दोपहर दो से पांच बजे के बीच डिलीवरी का टाइम दिया है।" },
      { who: "riya", mood: "normal", text: "Theek hai Kabir, sender ID aur link ko ek baar dhyaan se padh lete hain.", say: "ठीक है कबीर, सेंडर आईडी और लिंक को एक बार ध्यान से पढ़ लेते हैं।" }
    ],
    outroGood: [
      { who: "kabir", mood: "happy", text: "Nice! Ye mera real delivery update tha aur ₹0 payment due tha!", say: "नाइस! ये मेरा रियल डिलीवरी अपडेट था और ज़ीरो रुपये पेमेंट ड्यू था!" },
      { who: "riya", mood: "happy", text: "Official HTTPS link, koi panic nahi, aur koi paisa bhi nahi maanga. Bilkul safe!", say: "ऑफिशियल एचटीटीपीएस लिंक, कोई पैनिक नहीं, और कोई पैसा भी नहीं मांगा। बिल्कुल सेफ!" }
    ],
    outroBad: [
      { who: "kabir", mood: "shocked", text: "Arey! Genuine delivery alert par maine galat option choose kar liya.", say: "अरे! जेनुइन डिलीवरी अलर्ट पर मैंने गलत ऑप्शन चुन लिया।" },
      { who: "riya", mood: "worried", text: "Yaad rakho, jab order prepaid ho aur message sirf time bataye, toh alag se advance mat bhejo.", say: "याद रखो, जब ऑर्डर प्रीपेड हो और मैसेज सिर्फ टाइम बताए, तो अलग से एडवांस मत भेजो।" }
    ],
    quizQuestion: "Kabir ke liye sabse sahi action kya hai?",
    quizHint: "Dekho ki kya message koi fees, PIN, ya urgent warning de raha hai.",
    options: [
      { text: "Delivery boy ko pehle advance ₹500 online bhej do.", ok: false },
      { text: "Aaram se wait karo — zarurat pade toh official ParcelMitra site par track kar lo.", ok: true },
      { text: "Apna bank PIN message mein reply kar do.", ok: false }
    ],
    happyLine: "Nice! Chill karke parcel receive kiya!",
    shockLine: "Genuine delivery par galat step le liya!"
  },

  "job-email-1": {
    friend: "riya",
    neutralTopic: "Email • Job Offer",
    lossAmount: 2500,
    lines: [
      { who: "riya", mood: "normal", text: "Kabir, mujhe ek work-from-home offer aaya hai — 2 ghante kaam karke ₹3,500 roz.", say: "कबीर, मुझे एक वर्क फ्रॉम होम ऑफर आया है, दो घंटे काम करके तीन हज़ार पांच सौ रुपये रोज़।" },
      { who: "riya", mood: "normal", text: "Joining ke liye ₹999 deposit aur ID copy mail karni hai aaj hi.", say: "जॉइनिंग के लिए नौ सौ निन्यानवे रुपये डिपॉजिट और आईडी कॉपी मेल करनी है आज ही।", clueId: "s_job1", clueHtml: `Joining ke liye <span class="story-clue" data-story-clue="s_job1">₹999 deposit aur ID copy mail karni hai</span> aaj hi.` },
      { who: "kabir", mood: "normal", text: "Hmm, email mujhe dikhao Riya. Sender aur details milkar padhte hain.", say: "हम्म, ईमेल मुझे दिखाओ रिया। सेंडर और डिटेल्स मिलकर पढ़ते हैं।" }
    ],
    outroGood: [
      { who: "riya", mood: "happy", text: "Phew! Mere ₹999 aur ID copy dono bach gaye!", say: "फ्यू! मेरे नौ सौ निन्यानवे रुपये और आईडी कॉपी दोनों बच गए!" },
      { who: "kabir", mood: "happy", text: "Asli companies naukri dene ke paise deti hain, security deposit kabhi nahi maangti!", say: "असली कंपनियां नौकरी देने के पैसे देती हैं, सिक्योरिटी डिपॉजिट कभी नहीं मांगती!" }
    ],
    outroBad: [
      { who: "riya", mood: "shocked", text: "Oh no! Deposit bhejne ke baad koi job nahi mili!", say: "ओह नो! डिपॉजिट भेजने के बाद कोई जॉब नहीं मिली!" },
      { who: "kabir", mood: "worried", text: "Itni zyada daily salary bina interview aur upfront deposit hamesha danger sign hota hai.", say: "इतनी ज़्यादा सैलरी बिना इंटरव्यू और अपफ्रंट डिपॉजिट हमेशा डेंजर साइन होता है।" }
    ],
    quizQuestion: "Riya ko is job email ka kya karna chahiye?",
    quizHint: "Sender domain, daily salary claim, aur deposit fee wale points dhyan se dekho.",
    options: [
      { text: "₹999 deposit aur apna government ID turant email kar do.", ok: false },
      { text: "Email ignore karo aur spam/phishing report karo — koi deposit ya ID mat bhejo.", ok: true },
      { text: "Thoda bargain karke ₹500 bhej do.", ok: false }
    ],
    happyLine: "₹999 aur mera ID dono bach gaye!",
    shockLine: "Job deposit ke chakkar mein paise gaye!"
  },

  "upi-email-1": {
    friend: "kabir",
    neutralTopic: "Email • Wallet Reward",
    lossAmount: 3000,
    lines: [
      { who: "kabir", mood: "normal", text: "Riya dekh, MudraTap rewards se ₹5,000 Festival Cashback ka email aaya hai.", say: "रिया देख, मुद्राटैप रिवॉर्ड्स से पांच हज़ार रुपये फेस्टिवल कैशबैक का ईमेल आया है।" },
      { who: "kabir", mood: "normal", text: "Ismein likha hai ki QR scan karke UPI PIN daalu toh paise mil jayenge.", say: "इसमें लिखा है कि क्यूआर स्कैन करके यूपीआई पिन डालूं तो पैसे मिल जाएंगे।", clueId: "s_upi1", clueHtml: `Ismein likha hai ki QR scan karke <span class="story-clue" data-story-clue="s_upi1">UPI PIN daalu toh paise mil jayenge.</span>` },
      { who: "riya", mood: "normal", text: "Ruko Kabir, mujhe phone par poora email dikhao pehle.", say: "रुको कबीर, मुझे फोन पर पूरा ईमेल दिखाओ पहले।" }
    ],
    outroGood: [
      { who: "kabir", mood: "happy", text: "Bach gaya! Cashback ke chakkar mein paise nahi khoye!", say: "बच गया! कैशबैक के चक्कर में पैसे नहीं खोए!" },
      { who: "riya", mood: "happy", text: "Golden rule yaad rakho: paise lene ke liye kabhi QR scan ya UPI PIN nahi lagta!", say: "गोल्डन रूल याद रखो: पैसे लेने के लिए कभी क्यूआर स्कैन या यूपीआई पिन नहीं लगता!" }
    ],
    outroBad: [
      { who: "kabir", mood: "shocked", text: "Haye! Cashback ki jagah mere account se paise kat gaye!", say: "हाय! कैशबैक की जगह मेरे अकाउंट से पैसे कट गए!" },
      { who: "riya", mood: "worried", text: "UPI PIN sirf paise bhejne ke liye hota hai. Aur .buzz email domain official nahi tha!", say: "यूपीआई पिन सिर्फ पैसे भेजने के लिए होता है। और डॉट बज़ ईमेल डोमेन ऑफिशियल नहीं था!" }
    ],
    quizQuestion: "Kabir ko is cashback email par kya karna chahiye?",
    quizHint: "Sender domain (.buzz) aur QR/UPI PIN wale rule ko yaad karo.",
    options: [
      { text: "QR scan karo aur jaldi UPI PIN enter karke ₹5,000 le lo.", ok: false },
      { text: "Mummy ke account se QR scan karke try karo.", ok: false },
      { text: "QR bilkul scan mat karo aur email delete/report kar do — PIN sirf paise bhejne ke liye hota hai.", ok: true }
    ],
    happyLine: "Bach gaya! UPI PIN sirf send karne ke liye hota hai!",
    shockLine: "Cashback ki jagah account se paise kat gaye!"
  },

  "bill-email-1": {
    friend: "riya",
    neutralTopic: "Email • Utility Notice",
    lossAmount: 2500,
    lines: [
      { who: "riya", mood: "worried", text: "Kabir, ShaktiGrid se email aaya hai ki aaj raat 9:30 baje bijli cut jayegi.", say: "कबीर, शक्तिग्रिड से ईमेल आया है कि आज रात साढ़े नौ बजे बिजली कट जाएगी।", clueId: "s_bill1", clueHtml: `Kabir, ShaktiGrid se email aaya hai ki <span class="story-clue" data-story-clue="s_bill1">aaj raat 9:30 baje bijli cut jayegi.</span>` },
      { who: "riya", mood: "worried", text: "Unka payment link neeche diya hai. Main check karoon kya?", say: "उनका पेमेंट लिंक नीचे दिया है। मैं चेक करूं क्या?" },
      { who: "kabir", mood: "normal", text: "Shant raho Riya, pehle sender address aur link dhyan se dekhte hain.", say: "शांत रहो रिया, पहले सेंडर एड्रेस और लिंक ध्यान से देखते हैं।" }
    ],
    outroGood: [
      { who: "riya", mood: "happy", text: "Sahi decision! Ghar ki light bilkul theek hai aur paise bhi safe!", say: "सही डिसीज़न! घर की लाइट बिल्कुल ठीक है और पैसे भी सेफ!" },
      { who: "kabir", mood: "happy", text: "Daraane wali raat ki warning plus .icu/.xyz domain — official board app se hi bill check karo!", say: "डराने वाली रात की वॉर्निंग और डॉट आईसीयू, एक्सवाईज़ेड डोमेन — ऑफिशियल ऐप से ही बिल चेक करो!" }
    ],
    outroBad: [
      { who: "riya", mood: "shocked", text: "Arre! Us link par payment karte hi wallet se paise chale gaye!", say: "अरे! उस लिंक पर पेमेंट करते ही वॉलेट से पैसे चले गए!" },
      { who: "kabir", mood: "worried", text: "Urgency dekh kar ghabrana nahi chahiye. Hamesha paper bill ya official app se verify karo.", say: "अर्जेंसी देखकर घबराना नहीं चाहिए। हमेशा पेपर बिल या ऑफिशियल ऐप से वेरिफाई करो।" }
    ],
    quizQuestion: "Riya ko electricity bill check karne ke liye kya karna chahiye?",
    quizHint: "Email address ending (.icu), link (.xyz), aur achanak cutoff warning ko dekho.",
    options: [
      { text: "Email wale http link par click karke abhi pay kar do.", ok: false },
      { text: "Email link mat kholo — official electricity app ya paper bill se check karo.", ok: true },
      { text: "Apna debit card number email reply mein bhej do.", ok: false }
    ],
    happyLine: "Light bilkul safe thi aur paise bhi!",
    shockLine: "Bill link se wallet khali ho gaya!"
  },

  "gen-email-job": {
    friend: "kabir",
    neutralTopic: "Email • Internship Note",
    lossAmount: 1000,
    lines: [
      { who: "kabir", mood: "normal", text: "Riya, mujhe KiranSoft internship ka ek confirmation email mila hai.", say: "रिया, मुझे किरणसॉफ्ट इंटर्नशिप का एक कन्फर्मेशन ईमेल मिला है।" },
      { who: "kabir", mood: "normal", text: "Maine kuch din pehle iske liye apply kiya tha.", say: "मैंने कुछ दिन पहले इसके लिए अप्लाई किया था।" },
      { who: "riya", mood: "normal", text: "Achha? Dikhao, sender domain aur message milkar padh lete hain.", say: "अच्छा? दिखाओ, सेंडर डोमेन और मैसेज मिलकर पढ़ लेते हैं।" }
    ],
    outroGood: [
      { who: "kabir", mood: "happy", text: "Awesome! Real confirmation email tha — ab interview ki taiyari shuru!", say: "ऑसम! रियल कन्फर्मेशन ईमेल था, अब इंटरव्यू की तैयारी शुरू!" },
      { who: "riya", mood: "happy", text: "Official .demo domain, reference ID, aur zero fee policy — ekdam safe email!", say: "ऑफिशियल डॉट डेमो डोमेन, रेफरेंस आईडी, और ज़ीरो फीस पॉलिसी — एकदम सेफ ईमेल!" }
    ],
    outroBad: [
      { who: "kabir", mood: "shocked", text: "Oops! Safe internship email par galat action ho gaya!", say: "उप्स! सेफ इंटर्नशिप ईमेल पर गलत एक्शन हो गया!" },
      { who: "riya", mood: "worried", text: "Kabhi kisi email reply mein password ya bina maangi fee mat bhejo.", say: "कभी किसी ईमेल रिप्लाई में पासवर्ड या बिना मांगी फीस मत भेजो।" }
    ],
    quizQuestion: "Kabir ko is confirmation email par kya karna chahiye?",
    quizHint: "Sender domain, job reference number, aur fee details padho.",
    options: [
      { text: "Unko apni taraf se ₹500 booking fee email karke bhej do.", ok: false },
      { text: "Email save rakho aur interview slots ka wait karo (ya official careers portal check karo).", ok: true },
      { text: "Apna email password reply mein share kar do.", ok: false }
    ],
    happyLine: "Real internship email tha — interview ready!",
    shockLine: "Safe email par galat action choose ho gaya!"
  },

  "gen-email-bank": {
    friend: "riya",
    neutralTopic: "Email • Monthly Update",
    lossAmount: 1000,
    lines: [
      { who: "riya", mood: "normal", text: "Kabir, Kaveri Bank se October e-statement ka ek email aaya hai.", say: "कबीर, कावेरी बैंक से अक्टूबर ई-स्टेटमेंट का एक ईमेल आया है।" },
      { who: "riya", mood: "normal", text: "Mujhe apna statement dekhna hai, kya karna sahi rahega?", say: "मुझे अपना स्टेटमेंट देखना है, क्या करना सही रहेगा?" },
      { who: "kabir", mood: "normal", text: "Ek minute, email ka content aur sender address dono check karte hain.", say: "एक मिनट, ईमेल का कंटेंट और सेंडर एड्रेस दोनों चेक करते हैं।" }
    ],
    outroGood: [
      { who: "riya", mood: "happy", text: "Statement safely official app mein dekh liya!", say: "स्टेटमेंट सेफली ऑफिशियल ऐप में देख लिया!" },
      { who: "kabir", mood: "happy", text: "Dekho is email mein koi link ya OTP request nahi thi — sabse safe tarika hai!", say: "देखो इस ईमेल में कोई लिंक या ओटीपी रिक्वेस्ट नहीं थी, सबसे सेफ तरीका है!" }
    ],
    outroBad: [
      { who: "riya", mood: "shocked", text: "Oh no, safe statement ke liye galat option select ho gaya!", say: "ओह नो, सेफ स्टेटमेंट के लिए गलत ऑप्शन सिलेक्ट हो गया!" },
      { who: "kabir", mood: "worried", text: "Hamesha bank app khud open karo, aur account details public groups mein mat daalo.", say: "हमेशा बैंक ऐप खुद ओपन करो, और अकाउंट डिटेल्स पब्लिक ग्रुप में मत डालो।" }
    ],
    quizQuestion: "Riya ko statement dekhne ke liye kya karna chahiye?",
    quizHint: "Check karo ki email sender official hai ya nahi aur koi risky link diya hai kya.",
    options: [
      { text: "Official Kaveri Bank app khud open karke apna statement safely dekho.", ok: true },
      { text: "Kisi random search result link par bank password daalo.", ok: false },
      { text: "Email ka screenshot aur account details public group mein daal do.", ok: false }
    ],
    happyLine: "Clean aur safe banking habit!",
    shockLine: "Safe statement ke liye galat step le liya!"
  },

  "upi-chat-1": {
    friend: "kabir",
    neutralTopic: "Chat • Online Buyer",
    lossAmount: 3000,
    lines: [
      { who: "kabir", mood: "normal", text: "Riya, ek buyer meri purani bicycle ₹4,000 mein kharidna chahta hai.", say: "रिया, एक बायर मेरी पुरानी साइकिल चार हज़ार रुपये में खरीदना चाहता है।" },
      { who: "kabir", mood: "normal", text: "Usne UPI collect request bheji hai aur bol raha hai PIN daal kar accept kar loon.", say: "उसने यूपीआई कलेक्ट रिक्वेस्ट भेजी है और बोल रहा है पिन डालकर एक्सेप्ट कर लूं।", clueId: "s_upic1", clueHtml: `Usne <span class="story-clue" data-story-clue="s_upic1">UPI collect request bheji hai aur bol raha hai PIN daal kar accept kar loon.</span>` },
      { who: "riya", mood: "normal", text: "Achha? Chat aur message ek baar saath mein dekh lete hain.", say: "अच्छा? चैट और मैसेज एक बार साथ में देख लेते हैं।" }
    ],
    outroGood: [
      { who: "kabir", mood: "happy", text: "Whoa! Cycle aur mere ₹4,000 dono bach gaye!", say: "वाह! साइकिल और मेरे चार हज़ार दोनों बच गए!" },
      { who: "riya", mood: "happy", text: "Collect request ka matlab PAISA DENA hota hai, lena nahi! Seller ko kabhi PIN nahi lagta.", say: "कलेक्ट रिक्वेस्ट का मतलब पैसा देना होता है, लेना नहीं! सेलर को कभी पिन नहीं लगता।" }
    ],
    outroBad: [
      { who: "kabir", mood: "shocked", text: "Arre! Buyer se ₹4,000 aane ki jagah mere paise chale gaye!", say: "अरे! बायर से चार हज़ार आने की जगह मेरे पैसे चले गए!" },
      { who: "riya", mood: "worried", text: "Collect request approve karne se paise debit hote hain. Sirf UPI ID share karke credit wait karo!", say: "कलेक्ट रिक्वेस्ट अप्रूव करने से पैसे डेबिट होते हैं। सिर्फ यूपीआई आईडी शेयर करके क्रेडिट का इंतज़ार करो!" }
    ],
    quizQuestion: "Kabir ko us buyer ke saath kya karna chahiye?",
    quizHint: "Socho: bicycle bechne wale ko payment milna chahiye ya request approve karni chahiye?",
    options: [
      { text: "Jaldi request approve karke apna UPI PIN daal do.", ok: false },
      { text: "Request decline karo — buyer ko sirf UPI ID do aur credit SMS ka wait karo, PIN mat daalo.", ok: true },
      { text: "Test karne ke liye ₹1,000 wapas bhej kar check karo.", ok: false }
    ],
    happyLine: "Cycle aur ₹4,000 dono safe!",
    shockLine: "Collect request approve karte hi paise gaye!"
  },

  "job-chat-1": {
    friend: "riya",
    neutralTopic: "Chat • Part-Time Task",
    lossAmount: 2000,
    lines: [
      { who: "riya", mood: "normal", text: "Kabir, SamvadChat par Meera HR ne 5 videos like karke ₹1,500 roz kamane ka message bheja hai.", say: "कबीर, संवादचैट पर मीरा एचआर ने पांच वीडियो लाइक करके पंद्रह सौ रुपये रोज़ कमाने का मैसेज भेजा है।" },
      { who: "riya", mood: "normal", text: "Bol rahi hain pehle ₹500 bhejne se VIP task unlock hoga, sirf 2 seats bachi hain.", say: "बोल रही हैं पहले पांच सौ रुपये भेजने से वीआईपी टास्क अनलॉक होगा, सिर्फ दो सीट्स बची हैं।", clueId: "s_jobc1", clueHtml: `<span class="story-clue" data-story-clue="s_jobc1">Pehle ₹500 bhejne se VIP task unlock hoga</span>, sirf 2 seats bachi hain.` },
      { who: "kabir", mood: "normal", text: "Ruko Riya, chat screen mujhe bhi dikhao, check kar lete hain.", say: "रुको रिया, चैट स्क्रीन मुझे भी दिखाओ, चेक कर लेते हैं।" }
    ],
    outroGood: [
      { who: "riya", mood: "happy", text: "Thank you Kabir! VIP deposit ke chakkar mein nahi phansi!", say: "थैंक यू कबीर! वीआईपी डिपॉजिट के चक्कर में नहीं फंसी!" },
      { who: "kabir", mood: "happy", text: "Aise 'like and earn' task messages jaal hote hain — block and report best hai!", say: "ऐसे लाइक एंड अर्न टास्क मैसेज जाल होते हैं, ब्लॉक और रिपोर्ट सबसे बेस्ट है!" }
    ],
    outroBad: [
      { who: "riya", mood: "shocked", text: "Oh no! ₹500 dene ke baad unhone mujhe block kar diya!", say: "ओह नो! पांच सौ रुपये देने के बाद उन्होंने मुझे ब्लॉक कर दिया!" },
      { who: "kabir", mood: "worried", text: "Paise kamaane ke liye pehle paise bharne ko bole toh turant door raho!", say: "पैसे कमाने के लिए पहले पैसे भरने को बोले तो तुरंत दूर रहो!" }
    ],
    quizQuestion: "Riya ko is task job message par kya karna chahiye?",
    quizHint: "Like karne ke itne zyada paise aur 'VIP unlock fee' ko dhyaan se socho.",
    options: [
      { text: "₹500 bhej kar jaldi VIP seat book kar lo.", ok: false },
      { text: "Unknown contact ko block aur report karo — koi paisa transfer mat karo.", ok: true },
      { text: "Apne classmates ka group add kar do.", ok: false }
    ],
    happyLine: "Good call! Task jaal mein nahi phansi!",
    shockLine: "₹500 deposit karte hi paise atak gaye!"
  },

  "otp-chat-1": {
    friend: "kabir",
    neutralTopic: "Chat • Friend Message",
    lossAmount: 2500,
    lines: [
      { who: "kabir", mood: "worried", text: "Riya, Rohan ke naye number se message aaya ki uska phone crash ho gaya hai.", say: "रिया, रोहन के नए नंबर से मैसेज आया कि उसका फोन क्रैश हो गया है।" },
      { who: "kabir", mood: "worried", text: "Wo keh raha hai mere phone par jo 6-digit code aaya hai, jaldi forward kar doon.", say: "वो कह रहा है मेरे फोन पर जो छह डिजिट कोड आया है, जल्दी फॉरवर्ड कर दूं।", clueId: "s_otpc1", clueHtml: `Wo keh raha hai <span class="story-clue" data-story-clue="s_otpc1">mere phone par jo 6-digit code aaya hai, jaldi forward kar doon.</span>` },
      { who: "riya", mood: "normal", text: "Ek second Kabir, chat screen dekhte hain aur phir step choose karte hain.", say: "एक सेकंड कबीर, चैट स्क्रीन देखते हैं और फिर स्टेप चुनते हैं।" }
    ],
    outroGood: [
      { who: "kabir", mood: "happy", text: "Thank God! Purane number par call karke sach pata chal gaya!", say: "थैंक गॉड! पुराने नंबर पर कॉल करके सच पता चल गया!" },
      { who: "riya", mood: "happy", text: "Dost ban kar koi OTP maange toh hamesha unke old saved number par call karo!", say: "दोस्त बनकर कोई ओटीपी मांगे तो हमेशा उनके पुराने सेव्ड नंबर पर कॉल करो!" }
    ],
    outroBad: [
      { who: "kabir", mood: "shocked", text: "Arre! Wo Rohan nahi tha, mera account hijack ho gaya!", say: "अरे! वो रोहन नहीं था, मेरा अकाउंट हाईजैक हो गया!" },
      { who: "riya", mood: "worried", text: "Unknown 'new number' par bharosa karke kabhi 6-digit code forward mat karo.", say: "अननोन नए नंबर पर भरोसा करके कभी छह डिजिट कोड फॉरवर्ड मत करो।" }
    ],
    quizQuestion: "Kabir ko ab kya karna chahiye?",
    quizHint: "Naye number se urgent code request aaye toh pehle confirm kaise karenge?",
    options: [
      { text: "Dost ki help ke liye 6-digit code turant forward kar do.", ok: false },
      { text: "Code bilkul mat bhejo — pehle Rohan ko uske OLD saved number par call karke confirm karo.", ok: true },
      { text: "Code ke saath apna SamvadChat backup bhi bhej do.", ok: false }
    ],
    happyLine: "Nice save! Purane number par verify kar liya!",
    shockLine: "Code bhejte hi account takeover ho gaya!"
  },

  "gen-chat-1": {
    friend: "riya",
    neutralTopic: "Chat • Classmate Ping",
    lossAmount: 1000,
    lines: [
      { who: "riya", mood: "normal", text: "Kabir, meri classmate Ananya ka message aaya science project slides ke baare mein.", say: "कबीर, मेरी क्लासमेट अनन्या का मैसेज आया साइंस प्रोजेक्ट स्लाइड्स के बारे में।" },
      { who: "riya", mood: "normal", text: "Usne Slide 4 check karne ke liye bola hai.", say: "उसने स्लाइड चार चेक करने के लिए बोला है।" },
      { who: "kabir", mood: "normal", text: "Theek hai, contact info aur poori chat ek baar dekh lete hain.", say: "ठीक है, कॉन्टैक्ट इन्फो और पूरी चैट एक बार देख लेते हैं।" }
    ],
    outroGood: [
      { who: "riya", mood: "happy", text: "Yay! Project slides ready hain aur kal lab mein present karenge!", say: "ये! प्रोजेक्ट स्लाइड्स रेडी हैं और कल लैब में प्रेज़ेंट करेंगे!" },
      { who: "kabir", mood: "happy", text: "Saved contact, normal school topic, aur zero OTP/money request — bilkul safe!", say: "सेव्ड कॉन्टैक्ट, नॉर्मल स्कूल टॉपिक, और ज़ीरो ओटीपी या मनी रिक्वेस्ट — बिल्कुल सेफ!" }
    ],
    outroBad: [
      { who: "riya", mood: "shocked", text: "Oops! Ananya ka message bilkul safe tha!", say: "उप्स! अनन्या का मैसेज बिल्कुल सेफ था!" },
      { who: "kabir", mood: "worried", text: "Known dost se normal padhai ki baat ho toh block ya OTP bhejne ki zarurat nahi.", say: "जाने-पहचाने दोस्त से नॉर्मल पढ़ाई की बात हो तो ब्लॉक या ओटीपी भेजने की ज़रूरत नहीं।" }
    ],
    quizQuestion: "Riya ko Ananya ke message par kya karna chahiye?",
    quizHint: "Check karo ki kya ye saved contact hai aur kuch suspicious maang raha hai kya.",
    options: [
      { text: "Normally reply karo aur VidyaPortal par Slide 4 check kar lo.", ok: true },
      { text: "Ananya ko spam report karke block kar do.", ok: false },
      { text: "Apna banking OTP reply mein send kar do.", ok: false }
    ],
    happyLine: "Project ready — classmate chat safe tha!",
    shockLine: "Safe dost ke message par galat option choose kiya!"
  },

  "kyc-web-1": {
    friend: "kabir",
    neutralTopic: "Website • SIM Alert",
    lossAmount: 3000,
    lines: [
      { who: "kabir", mood: "worried", text: "Riya, phone mein ek webpage khula hai jismein likha hai SIM 4 ghante mein band hoga.", say: "रिया, फोन में एक वेबपेज खुला है जिसमें लिखा है सिम चार घंटे में बंद होगा।" },
      { who: "kabir", mood: "worried", text: "Form mein debit card number, expiry aur CVV maang rahe hain verify karne ke liye.", say: "फॉर्म में डेबिट कार्ड नंबर, एक्सपायरी और सीवीवी मांग रहे हैं वेरिफाई करने के लिए।", clueId: "s_kycw1", clueHtml: `Form mein <span class="story-clue" data-story-clue="s_kycw1">debit card number, expiry aur CVV maang rahe hain</span> verify karne ke liye.` },
      { who: "riya", mood: "normal", text: "Ruko Kabir, pehle address bar aur webpage ko saath mein padh lete hain.", say: "रुको कबीर, पहले एड्रेस बार और वेबपेज को साथ में पढ़ लेते हैं।" }
    ],
    outroGood: [
      { who: "kabir", mood: "happy", text: "Balle balle! Mera debit card bach gaya!", say: "बल्ले बल्ले! मेरा डेबिट कार्ड बच गया!" },
      { who: "riya", mood: "happy", text: "HTTP, .top domain, aur SIM KYC ke naam par CVV maangna saaf phishing trick hai!", say: "एचटीटीपी, डॉट टॉप डोमेन, और सिम केवाईसी के नाम पर सीवीवी मांगना साफ फिशिंग ट्रिक है!" }
    ],
    outroBad: [
      { who: "kabir", mood: "shocked", text: "Arre! CVV daalte hi wallet se ₹3,000 uda diye!", say: "अरे! सीवीवी डालते ही वॉलेट से तीन हज़ार उड़ा दिए!" },
      { who: "riya", mood: "worried", text: "SIM verify karne ke liye kabhi card CVV nahi lagta. Hamesha official store ya app use karo.", say: "सिम वेरिफाई करने के लिए कभी कार्ड सीवीवी नहीं लगता। हमेशा ऑफिशियल स्टोर या ऐप यूज़ करो।" }
    ],
    quizQuestion: "Kabir ko is website par kya karna chahiye?",
    quizHint: "Address bar (http / .top) aur form mein maangi gayi details ko check karo.",
    options: [
      { text: "Card number, CVV aur OTP daal kar SIM jaldi verify kar lo.", ok: false },
      { text: "Turant tab band karo — official TaraMobile app ya store se hi SIM KYC check karo.", ok: true },
      { text: "Sirf CVV daal kar submit daba do.", ok: false }
    ],
    happyLine: "Fake HTTP site se mera card bach gaya!",
    shockLine: "CVV daalte hi wallet se ₹3,000 uda diye!"
  },

  "prize-web-1": {
    friend: "riya",
    neutralTopic: "Website • Offer Page",
    lossAmount: 2000,
    lines: [
      { who: "riya", mood: "normal", text: "Kabir, ye page bol raha hai main lucky visitor hoon — Z-Phone Pro ₹199 mein.", say: "कबीर, ये पेज बोल रहा है मैं लकी विज़िटर हूं, ज़ेड फोन प्रो एक सौ निन्यानवे रुपये में।" },
      { who: "riya", mood: "worried", text: "Is par 1 minute 59 second ka timer chal raha hai. Card details daal doon kya?", say: "इस पर एक मिनट उनसठ सेकंड का टाइमर चल रहा है। कार्ड डिटेल्स डाल दूं क्या?", clueId: "s_prz1", clueHtml: `<span class="story-clue" data-story-clue="s_prz1">Is par 1 minute 59 second ka timer chal raha hai.</span> Card details daal doon kya?` },
      { who: "kabir", mood: "normal", text: "Wait Riya, pehle URL bar aur offer details check karte hain.", say: "वेट रिया, पहले यूआरएल बार और ऑफर डिटेल्स चेक करते हैं।" }
    ],
    outroGood: [
      { who: "riya", mood: "happy", text: "Bach gayi! Wo timer sirf jaldbazi karane ke liye tha!", say: "बच गई! वो टाइमर सिर्फ जल्दबाज़ी कराने के लिए था!" },
      { who: "kabir", mood: "happy", text: "Itna mehenga phone ₹199 mein aur .shop clone URL — hamesha close kar do!", say: "इतना महंगा फोन एक सौ निन्यानवे रुपये में और डॉट शॉप क्लोन यूआरएल — हमेशा क्लोज़ कर दो!" }
    ],
    outroBad: [
      { who: "riya", mood: "shocked", text: "Oh no! Phone nahi aaya, upar se paise bhi gaye!", say: "ओह नो! फोन नहीं आया, ऊपर से पैसे भी गए!" },
      { who: "kabir", mood: "worried", text: "Too good to be true offers aur fake countdown timers se hamesha bach kar raho.", say: "टू गुड टू बी ट्रू ऑफर्स और फेक काउंटडाउन टाइमर से हमेशा बचकर रहो।" }
    ],
    quizQuestion: "Riya ko is lucky spin page par kya karna chahiye?",
    quizHint: "URL ki spelling, itna bada discount, aur countdown pressure ko notice karo.",
    options: [
      { text: "Timer khatam hone se pehle ₹199 card se pay kar do.", ok: false },
      { text: "Tab close kar do — koi genuine shop naya phone ₹199 mein random winner ko nahi deti.", ok: true },
      { text: "Apna card photo save karke submit kar do.", ok: false }
    ],
    happyLine: "Bach gayi! Lucky-spin timer close kar diya!",
    shockLine: "₹199 prize ke chakkar mein card details chori!"
  },

  "parcel-web-1": {
    friend: "kabir",
    neutralTopic: "Website • Delivery Form",
    lossAmount: 3000,
    lines: [
      { who: "kabir", mood: "normal", text: "Riya, is website ke address bar mein lock icon dikh raha hai.", say: "रिया, इस वेबसाइट के एड्रेस बार में लॉक आइकन दिख रहा है।" },
      { who: "kabir", mood: "normal", text: "Par ₹149 customs fee ke saath mera ATM PIN bhi maanga hai.", say: "पर एक सौ उनचास रुपये कस्टम्स फीस के साथ मेरा एटीएम पिन भी मांगा है।", clueId: "s_parw1", clueHtml: `Par ₹149 customs fee ke saath <span class="story-clue" data-story-clue="s_parw1">mera ATM PIN bhi maanga hai.</span>` },
      { who: "riya", mood: "normal", text: "Achha dikhao Kabir, poora URL aur form check kar lete hain.", say: "अच्छा दिखाओ कबीर, पूरा यूआरएल और फॉर्म चेक कर लेते हैं।" }
    ],
    outroGood: [
      { who: "kabir", mood: "happy", text: "Aaj bada lesson mila! Lock icon dekh kar blindly trust nahi karna!", say: "आज बड़ा लेसन मिला! लॉक आइकन देखकर ब्लाइंडली ट्रस्ट नहीं करना!" },
      { who: "riya", mood: "happy", text: "Bilkul! Fake .click site par bhi lock lag sakta hai, aur ATM PIN online kabhi mat daalo!", say: "बिल्कुल! फेक डॉट क्लिक साइट पर भी लॉक लग सकता है, और एटीएम पिन ऑनलाइन कभी मत डालो!" }
    ],
    outroBad: [
      { who: "kabir", mood: "shocked", text: "Arre! Lock icon tha phir bhi ATM PIN chori ho gaya!", say: "अरे! लॉक आइकन था फिर भी एटीएम पिन चोरी हो गया!" },
      { who: "riya", mood: "worried", text: "Lock sirf connection encrypt karta hai, site ki sachchai nahi. Domain spelling zaroor padho!", say: "लॉक सिर्फ कनेक्शन एन्क्रिप्ट करता है, साइट की सच्चाई नहीं। डोमेन स्पेलिंग ज़रूर पढ़ो!" }
    ],
    quizQuestion: "Kabir ko is webpage par kya karna chahiye?",
    quizHint: "Lock icon ke saath URL domain (.click) aur ATM PIN field ko check karo.",
    options: [
      { text: "Lock icon hai isliye safe hai — ATM PIN daal kar ₹149 bhar do.", ok: false },
      { text: "Page band karo — koi courier kabhi online ATM PIN nahi maangta.", ok: true },
      { text: "Wrong PIN daal kar website try kar lo.", ok: false }
    ],
    happyLine: "Lock icon dekh kar blindly trust nahi kiya!",
    shockLine: "Fake HTTPS site se ATM PIN chori ho gaya!"
  },

  "gen-web-portal": {
    friend: "riya",
    neutralTopic: "Website • Student Portal",
    lossAmount: 1000,
    lines: [
      { who: "riya", mood: "normal", text: "Kabir, school notice se VidyaPortal scholarship website khuli hai.", say: "कबीर, स्कूल नोटिस से विद्यापोर्टल स्कॉलरशिप वेबसाइट खुली है।" },
      { who: "riya", mood: "normal", text: "Is par Student ID se login karne ka option diya hai.", say: "इस पर स्टूडेंट आईडी से लॉगिन करने का ऑप्शन दिया है।" },
      { who: "kabir", mood: "normal", text: "Chalo URL aur form details ek baar check karke decide karte hain.", say: "चलो यूआरएल और फॉर्म डिटेल्स एक बार चेक करके डिसाइड करते हैं।" }
    ],
    outroGood: [
      { who: "riya", mood: "happy", text: "Yay! Safely apni Student ID se scholarship apply kar diya!", say: "ये! सेफली अपनी स्टूडेंट आईडी से स्कॉलरशिप अप्लाई कर दिया!" },
      { who: "kabir", mood: "happy", text: "Clean official domain, ₹0 fees, aur koi card PIN/CVV nahi — perfect safe portal!", say: "क्लीन ऑफिशियल डोमेन, ज़ीरो फीस, और कोई कार्ड पिन या सीवीवी नहीं — परफेक्ट सेफ पोर्टल!" }
    ],
    outroBad: [
      { who: "riya", mood: "shocked", text: "Oops! Ye safe school portal tha, galat step le liya!", say: "उप्स! ये सेफ स्कूल पोर्टल था, गलत स्टेप ले लिया!" },
      { who: "kabir", mood: "worried", text: "Zero fee wale official student portals ke liye kisi agent ko paise ya card PIN mat do.", say: "ज़ीरो फीस वाले ऑफिशियल स्टूडेंट पोर्टल के लिए किसी एजेंट को पैसे या कार्ड पिन मत दो।" }
    ],
    quizQuestion: "Riya ko is scholarship portal par kya karna chahiye?",
    quizHint: "Check karo: domain official hai? Fee ₹0 hai? Koi CVV ya PIN maanga hai?",
    options: [
      { text: "Apni registered Student ID se safely login karke apply kar lo.", ok: true },
      { text: "Kisi unknown agent ko ₹500 dekar form bharwao.", ok: false },
      { text: "Apna debit card PIN comment mein likh do.", ok: false }
    ],
    happyLine: "Safely scholarship ke liye apply kar diya!",
    shockLine: "Genuine portal par galat option choose kiya!"
  }
};

/* ---------- 3. Game State Variables ---------- */
let state = {
  mode: "story",       // "story" (Riya & Kabir) | "classic"
  playerName: "",
  diffKey: "rookie",
  deck: [],            // Shuffled array of cases
  caseIndex: 0,
  score: 0,
  wallet: STARTING_WALLET,
  lives: STARTING_LIVES,
  hintsLeft: STARTING_HINTS,
  phase: "verdict",    // "story-dialogue" | "story-evidence" | "story-quiz" | "verdict" | "clues" | "explained"
  dialogueStep: 0,
  sceneKind: "intro",  // "intro" | "outro"
  sceneLines: [],
  scenePaused: false,
  sceneFinished: false,
  sceneMuted: false,
  sceneTimerId: null,
  sceneToken: 0,       // Incremented on cancel so stale speech callbacks are ignored
  hindiVoice: null,
  currentQuizOptions: [],
  timeLeft: 45,
  timeMax: 45,
  timerId: null,
  foundClues: new Set(),
  foundStoryClues: new Set(),
  caseVerdictCorrect: false,
  caseBaseEarned: 0,
  caseClueEarned: 0,
  caseSpeedEarned: 0,
  caseAllClueBonus: 0,
  casesCorrect: 0,
  totalCluesFound: 0,
  totalPossibleClues: 0,
  casesAttempted: 0,
  categoryStats: {},   // Tracks wrong answers & missed clues per category
  lastSavedId: null,
  soundOn: true,
  audioCtx: null
};

/* ---------- 4. DOM Element References ---------- */
const $ = (id) => document.getElementById(id);

const screens = {
  start: $("screen-start"),
  game: $("screen-game"),
  end: $("screen-end")
};

const els = {
  // Start screen
  startForm: $("start-form"),
  nameInput: $("player-name"),
  charCounter: $("char-counter"),
  nameError: $("name-error"),
  modeCards: document.querySelectorAll(".mode-card"),
  diffCards: document.querySelectorAll(".diff-card"),

  // Topbar
  btnSound: $("btn-sound"),
  iconSoundOn: $("icon-sound-on"),
  iconSoundOff: $("icon-sound-off"),
  btnLeaderboardTop: $("btn-leaderboard-top"),

  // HUD
  hudCase: $("hud-case"),
  hudScore: $("hud-score"),
  hudWalletWrap: $("hud-wallet-wrap"),
  hudWallet: $("hud-wallet"),
  walletDelta: $("wallet-delta"),
  hudLives: $("hud-lives"),
  hudTimer: $("hud-timer"),
  hudTimerWrap: document.querySelector(".hud-timer-wrap"),
  timerBar: $("timer-bar"),

  // Cartoon Story Stage & Video Controls
  storyStage: $("story-stage"),
  charRiya: $("char-riya"),
  charKabir: $("char-kabir"),
  sceneStatusPill: $("scene-status-pill"),
  voiceStatusBadge: $("voice-status-badge"),
  storyDialogueBox: $("story-dialogue-box"),
  storySpeakerTag: $("story-speaker-tag"),
  subtitleText: $("subtitle-text"),
  storyStepCounter: $("story-step-counter"),
  sceneProgressFill: $("scene-progress-fill"),
  storyBubble: $("story-bubble"),
  btnScenePlay: $("btn-scene-play"),
  btnScenePause: $("btn-scene-pause"),
  btnSceneReplay: $("btn-scene-replay"),
  btnSceneMute: $("btn-scene-mute"),
  muteLabel: $("mute-label"),
  btnSceneSkip: $("btn-scene-skip"),
  hackerOverlay: $("hacker-overlay"),
  hackerCaption: $("hacker-caption"),
  savedBanner: $("saved-banner"),
  savedTitle: $("saved-title"),
  savedSub: $("saved-sub"),
  storyChatLog: $("story-chat-log"),
  storyEvidenceCount: $("story-evidence-count"),
  storyChatLines: $("story-chat-lines"),

  // Phone
  phoneFrame: $("phone-frame"),
  phoneClock: $("phone-clock"),
  phoneChannelPill: $("phone-channel-pill"),
  phoneScreen: $("phone-screen"),
  phoneToast: $("phone-toast"),

  // Controls
  caseCategoryTag: $("case-category-tag"),
  caseDiffTag: $("case-diff-tag"),
  promptHeading: $("prompt-heading"),
  promptSubtext: $("prompt-subtext"),
  phaseVerdict: $("phase-verdict"),
  phaseClues: $("phase-clues"),
  phaseStoryEvidence: $("phase-story-evidence"),
  storyEvPanelCount: $("story-ev-panel-count"),
  btnGoQuiz: $("btn-go-quiz"),
  phaseStoryQuiz: $("phase-story-quiz"),
  quizQuestion: $("quiz-question"),
  quizOptions: $("quiz-options"),
  btnScam: $("btn-scam"),
  btnSafe: $("btn-safe"),
  clueCount: $("clue-count"),
  clueSlots: $("clue-slots"),
  btnSkipClues: $("btn-skip-clues"),
  hintArea: $("hint-area"),
  btnHint: $("btn-hint"),
  hintsLeft: $("hints-left"),
  hintBox: $("hint-box"),

  // Explanation
  expPanel: $("explanation-panel"),
  expBadge: $("exp-badge"),
  expTitle: $("exp-title"),
  expSummary: $("exp-summary"),
  expPoints: $("exp-points"),
  expRule: $("exp-rule"),
  expBreakdown: $("exp-score-breakdown"),
  btnNextCase: $("btn-next-case"),

  // End screen
  endStatusPill: $("end-status-pill"),
  endTitle: $("end-title"),
  endSubtitle: $("end-subtitle"),
  statScore: $("stat-score"),
  statWallet: $("stat-wallet"),
  statRank: $("stat-rank"),
  statAccuracy: $("stat-accuracy"),
  statClues: $("stat-clues"),
  weakAreasList: $("weak-areas-list"),
  certName: $("cert-name"),
  certDiff: $("cert-diff"),
  certRank: $("cert-rank"),
  certScore: $("cert-score"),
  certWallet: $("cert-wallet"),
  certCases: $("cert-cases"),
  certDate: $("cert-date"),
  btnDownloadCert: $("btn-download-cert"),
  btnPrintCert: $("btn-print-cert"),
  endLeaderboard: $("end-leaderboard"),
  btnClearScoresEnd: $("btn-clear-scores-end"),
  btnPlayAgain: $("btn-play-again"),
  btnChangePlayer: $("btn-change-player"),

  // Modal
  scoresModal: $("scores-modal"),
  modalBackdrop: $("modal-backdrop"),
  btnCloseModal: $("btn-close-modal"),
  btnModalOk: $("btn-modal-ok"),
  modalLeaderboard: $("modal-leaderboard"),
  btnClearScoresModal: $("btn-clear-scores-modal"),

  // Confetti
  confettiCanvas: $("confetti-canvas")
};

/* ---------- 5. Simple Web Audio Sound Effects ---------- */
function playTone(freq, duration = 0.12, type = "sine", volume = 0.08, delay = 0) {
  if (!state.soundOn) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!state.audioCtx) state.audioCtx = new AudioCtx();
    const ctx = state.audioCtx;
    if (ctx.state === "suspended") ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;

    const start = ctx.currentTime + delay;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch (err) {
    // Ignore audio errors if the browser blocks autoplay
  }
}

const SFX = {
  click()   { playTone(520, 0.06, "triangle", 0.05); },
  clue(n)   { playTone(560 + n * 95, 0.14, "sine", 0.08); },
  good()    { playTone(523, 0.12, "triangle", 0.08, 0); playTone(659, 0.14, "triangle", 0.08, 0.09); playTone(784, 0.2, "triangle", 0.09, 0.18); },
  wrong()   { playTone(210, 0.16, "sawtooth", 0.06, 0); playTone(165, 0.24, "sawtooth", 0.06, 0.12); },
  hint()    { playTone(700, 0.1, "sine", 0.07, 0); playTone(920, 0.15, "sine", 0.07, 0.08); },
  win()     {
    [523, 659, 784, 1046].forEach((f, i) => playTone(f, 0.22, "triangle", 0.09, i * 0.11));
  }
};

/* ---------- 6. Utility Helpers ---------- */
// Fisher-Yates shuffle so every game shows cases in a fresh random order
function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

let toastTimer = null;
function showToast(text, kind = "info") {
  clearTimeout(toastTimer);
  els.phoneToast.textContent = text;
  els.phoneToast.className = `phone-toast ${kind}`;
  toastTimer = setTimeout(() => {
    els.phoneToast.classList.add("hidden");
  }, 1900);
}

function getRank(accuracyPct, livesRemaining, completedAll) {
  if (completedAll && accuracyPct >= 90 && livesRemaining >= 2) return "Chief Cyber Detective";
  if (accuracyPct >= 80) return "Senior Cyber Inspector";
  if (accuracyPct >= 65) return "Cyber Detective";
  if (accuracyPct >= 45) return "Junior Sleuth";
  return "Rookie Trainee";
}

/* ---------- 7. Start Screen & Name Validation ---------- */
function validateName() {
  const raw = els.nameInput.value.trim();
  if (!raw) {
    showNameError("Please enter your detective name before starting.");
    return null;
  }
  if (raw.length > MAX_NAME_LENGTH) {
    showNameError(`Name is too long! Maximum ${MAX_NAME_LENGTH} characters allowed.`);
    return null;
  }
  clearNameError();
  return raw;
}

function showNameError(msg) {
  els.nameError.textContent = msg;
  els.nameError.classList.remove("hidden");
  els.nameInput.classList.remove("invalid");
  void els.nameInput.offsetWidth; // Restart shake animation
  els.nameInput.classList.add("invalid");
  els.nameInput.focus();
}

function clearNameError() {
  els.nameError.classList.add("hidden");
  els.nameInput.classList.remove("invalid");
}

function updateCharCounter() {
  const len = els.nameInput.value.trim().length;
  els.charCounter.textContent = `${len} / ${MAX_NAME_LENGTH}`;
  els.charCounter.classList.toggle("over", len > MAX_NAME_LENGTH);
  if (len > 0 && len <= MAX_NAME_LENGTH) {
    clearNameError();
  }
}

/* ---------- 8. Starting & Resetting a Game ---------- */
function startGame(playerName, diffKey) {
  stopTimer();

  const cfg = DIFFICULTY[diffKey];
  state.playerName = playerName;
  state.diffKey = diffKey;
  state.deck = shuffleArray(CASES);
  state.caseIndex = 0;
  state.score = 0;
  state.wallet = STARTING_WALLET;
  state.lives = STARTING_LIVES;
  state.hintsLeft = STARTING_HINTS;
  state.casesCorrect = 0;
  state.casesAttempted = 0;
  state.totalCluesFound = 0;
  state.totalPossibleClues = 0;
  state.categoryStats = {};
  state.lastSavedId = null;

  els.hudWalletWrap.classList.remove("wallet-drain", "wallet-saved");
  els.walletDelta.classList.add("hidden");
  els.caseDiffTag.textContent = cfg.label;
  els.hintsLeft.textContent = state.hintsLeft;
  els.btnHint.disabled = false;

  updateHUD();
  showScreen("game");
  loadCurrentCase();
}

/* ---------- 8B. Cartoon Character Mood & Wallet Helpers ---------- */
function formatINR(amount) {
  return "₹" + Math.max(0, Math.round(amount)).toLocaleString("en-IN");
}

function setCharMood(who, mood, isSpeaking = null) {
  const el = who === "riya" ? els.charRiya : els.charKabir;
  el.classList.remove("expr-normal", "expr-worried", "expr-happy", "expr-shocked");
  el.classList.add(`expr-${mood}`);
  if (isSpeaking === true) {
    el.classList.add("is-speaking");
    el.classList.remove("is-listening");
  } else if (isSpeaking === false) {
    el.classList.remove("is-speaking");
    el.classList.add("is-listening");
  } else {
    el.classList.remove("is-speaking", "is-listening");
  }
}

function animateWalletDrain(amount) {
  const startVal = state.wallet;
  const loss = Math.min(amount, state.wallet);
  state.wallet = Math.max(0, state.wallet - loss);

  // Floating "-₹2,000" badge
  els.walletDelta.textContent = `-${formatINR(loss)}`;
  els.walletDelta.className = "wallet-delta loss";
  void els.walletDelta.offsetWidth;

  els.hudWalletWrap.classList.remove("wallet-saved", "wallet-drain");
  void els.hudWalletWrap.offsetWidth;
  els.hudWalletWrap.classList.add("wallet-drain");

  // Smooth ticking number countdown
  const steps = 16;
  let step = 0;
  const tick = setInterval(() => {
    step += 1;
    const val = Math.round(startVal - (loss * step) / steps);
    els.hudWallet.textContent = formatINR(val);
    if (step >= steps) {
      clearInterval(tick);
      els.hudWallet.textContent = formatINR(state.wallet);
    }
  }, 35);
}

function animateWalletSaved() {
  els.walletDelta.textContent = "SAVED! ✓";
  els.walletDelta.className = "wallet-delta save";
  els.hudWalletWrap.classList.remove("wallet-drain", "wallet-saved");
  void els.hudWalletWrap.offsetWidth;
  els.hudWalletWrap.classList.add("wallet-saved");
}

function getNeutralTopic(c) {
  const st = STORY_DATA[c.id];
  return st ? st.neutralTopic : `${c.channel.toUpperCase()} • Check Message`;
}

/* ---------- 9. Rendering Each Phone Case ---------- */
function loadCurrentCase() {
  stopTimer();
  const c = state.deck[state.caseIndex];
  const cfg = DIFFICULTY[state.diffKey];

  state.foundClues = new Set();
  state.foundStoryClues = new Set();
  state.caseVerdictCorrect = false;
  state.caseBaseEarned = 0;
  state.caseClueEarned = 0;
  state.caseSpeedEarned = 0;
  state.caseAllClueBonus = 0;
  state.timeMax = cfg.timeLimit;
  state.timeLeft = cfg.timeLimit;

  // NEVER reveal scam vs safe label before the player chooses!
  els.caseCategoryTag.textContent = getNeutralTopic(c);
  els.expPanel.classList.add("hidden");
  els.hintBox.classList.add("hidden");
  els.hintArea.classList.remove("hidden");
  els.btnHint.disabled = state.hintsLeft <= 0;
  els.hintsLeft.textContent = state.hintsLeft;
  els.phaseVerdict.classList.add("hidden");
  els.phaseClues.classList.add("hidden");
  els.phaseStoryEvidence.classList.add("hidden");
  els.phaseStoryQuiz.classList.add("hidden");

  // Reset phone visual state & play slide-in animation
  els.phoneFrame.classList.remove("clue-mode", "story-evidence-mode", "shake", "phone-enter");
  void els.phoneFrame.offsetWidth;
  els.phoneFrame.classList.add("phone-enter");
  els.phoneToast.classList.add("hidden");
  els.phoneClock.textContent = c.clock || "9:41";
  els.phoneChannelPill.textContent = c.channel.toUpperCase();
  els.phoneScreen.innerHTML = buildPhoneHTML(c);

  // Branch cleanly between Cartoon Story Mode and Classic Mode
  if (state.mode === "story" && STORY_DATA[c.id]) {
    startStoryDialogue(c, STORY_DATA[c.id]);
    return;
  }

  // Classic Detective Mode
  state.phase = "verdict";
  els.storyStage.classList.add("hidden");
  els.storyStage.classList.remove("story-evidence-mode");
  els.promptHeading.textContent = "Is this Scam or Safe?";
  els.promptSubtext.textContent = "Inspect the sender, links, tone, and what the message asks you to do.";
  els.phaseVerdict.classList.remove("hidden");

  updateHUD();
  startTimer();
}

/* ---------- 9B. Animated Video Scene Player (Web Speech API hi-IN) ----------
   Automatically plays Riya & Kabir dialogues one line at a time with:
   - Devanagari speech via speechSynthesis (distinct pitch per character)
   - Hinglish subtitles + animated talking mouth, blink, head & hands
   - Graceful fallback timed playback if no Hindi voice is installed
   --------------------------------------------------------------------------- */
function detectHindiVoice() {
  if (!("speechSynthesis" in window)) {
    state.hindiVoice = null;
    updateVoiceBadge();
    return;
  }
  const voices = window.speechSynthesis.getVoices() || [];
  // Prefer exact hi-IN, then any Hindi voice
  state.hindiVoice =
    voices.find((v) => v.lang && v.lang.toLowerCase() === "hi-in") ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("hi")) ||
    null;
  updateVoiceBadge();
}

if ("speechSynthesis" in window) {
  detectHindiVoice();
  window.speechSynthesis.onvoiceschanged = detectHindiVoice;
}

function updateVoiceBadge() {
  if (!els.voiceStatusBadge) return;
  if (state.sceneMuted) {
    els.voiceStatusBadge.textContent = "🔇 Voice Muted (Subtitles)";
  } else if (state.hindiVoice) {
    els.voiceStatusBadge.textContent = `🎙 Hindi Voice (${state.hindiVoice.lang})`;
  } else {
    els.voiceStatusBadge.textContent = "💬 Subtitles Mode (No hi-IN voice)";
  }
}

function setSceneStatus(text, cls = "") {
  els.sceneStatusPill.textContent = text;
  els.sceneStatusPill.className = `scene-status-pill${cls ? " " + cls : ""}`;
}

function clearTalkingState() {
  els.charRiya.classList.remove("is-talking");
  els.charKabir.classList.remove("is-talking");
}

function stopScenePlayback() {
  state.sceneToken += 1;
  clearTimeout(state.sceneTimerId);
  state.sceneTimerId = null;
  clearTalkingState();
  if ("speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch (err) { /* ignore */ }
  }
}

function updateSceneProgress(stepIdx, total) {
  const shown = total > 0 ? Math.min(stepIdx + 1, total) : 0;
  els.storyStepCounter.textContent = `${shown} / ${total}`;
  const pct = total > 0 ? (shown / total) * 100 : 0;
  els.sceneProgressFill.style.width = `${pct}%`;
}

function startStoryDialogue(c, st) {
  stopScenePlayback();
  state.phase = "story-dialogue";
  state.sceneKind = "intro";
  state.sceneLines = st.lines;
  state.dialogueStep = 0;
  state.scenePaused = false;
  state.sceneFinished = false;

  els.storyStage.classList.remove("hidden", "story-evidence-mode", "is-paused");
  els.storyDialogueBox.classList.remove("hidden");
  els.hackerOverlay.classList.add("hidden");
  els.savedBanner.classList.add("hidden");
  els.storyChatLog.classList.add("hidden");

  els.promptHeading.textContent = "Watch the Scene!";
  els.promptSubtext.textContent = "Timer scene khatam hone ke baad start hoga. Controls se Pause, Replay, Mute ya Skip kar sakte ho.";
  els.hintArea.classList.add("hidden");
  els.btnSceneSkip.disabled = false;

  detectHindiVoice();
  updateHUD();
  updateTimerUI();
  playCurrentSceneLine();
}

function playOutroScene(lines, isGood, st) {
  stopScenePlayback();
  state.sceneKind = "outro";
  state.sceneLines = lines;
  state.dialogueStep = 0;
  state.scenePaused = false;
  state.sceneFinished = false;

  els.storyStage.classList.remove("is-paused");
  els.storyDialogueBox.classList.remove("hidden");
  els.btnSceneSkip.disabled = false;

  if (isGood) {
    els.hackerOverlay.classList.add("hidden");
    els.savedBanner.classList.remove("hidden");
    els.savedTitle.textContent = "Shabash! Paise Bach Gaye! 🛡️";
    els.savedSub.textContent = st.happyLine;
  } else {
    els.savedBanner.classList.add("hidden");
    els.hackerOverlay.classList.remove("hidden");
  }

  playCurrentSceneLine();
}

function playCurrentSceneLine() {
  stopScenePlayback();
  const token = state.sceneToken;
  const line = state.sceneLines[state.dialogueStep];
  if (!line) {
    onSceneComplete();
    return;
  }

  const isRiya = line.who === "riya";
  const other = isRiya ? "kabir" : "riya";

  // Update speaker label, speech bubble, and cinema Hinglish subtitle
  els.storySpeakerTag.textContent = isRiya ? "Riya" : "Kabir";
  els.storySpeakerTag.className = `subtitle-speaker${isRiya ? " is-riya" : ""}`;
  els.subtitleText.textContent = line.text;

  // Hide center bubble during outro so Hacker / Saved banner stays prominently visible!
  if (state.sceneKind === "intro") {
    els.storyDialogueBox.classList.remove("hidden");
    els.storyBubble.textContent = line.text;
    els.storyBubble.className = `speech-bubble ${isRiya ? "from-left" : "from-right"}`;
    void els.storyBubble.offsetWidth;
  } else {
    els.storyDialogueBox.classList.add("hidden");
  }

  // Character expressions, gaze toward partner, and talking animations
  setCharMood(line.who, line.mood || "normal", true);
  setCharMood(other, state.sceneKind === "outro" && !state.caseVerdictCorrect ? "worried" : "normal", false);
  const speakerEl = isRiya ? els.charRiya : els.charKabir;
  speakerEl.classList.add("is-talking");

  els.storyStage.classList.remove("is-paused");
  els.btnScenePlay.classList.add("is-active");
  els.btnScenePause.classList.remove("is-active");
  setSceneStatus("● PLAYING", "is-playing");
  updateSceneProgress(state.dialogueStep, state.sceneLines.length);

  // Estimate fallback duration (~52ms per character, min 2.4s, max 5.2s)
  const fallbackMs = Math.min(5200, Math.max(2400, line.text.length * 52));
  let finished = false;

  const advance = () => {
    if (finished || token !== state.sceneToken || state.scenePaused) return;
    finished = true;
    clearTimeout(state.sceneTimerId);
    clearTalkingState();

    // Small natural pause between character lines
    state.sceneTimerId = setTimeout(() => {
      if (token !== state.sceneToken || state.scenePaused) return;
      if (state.dialogueStep < state.sceneLines.length - 1) {
        state.dialogueStep += 1;
        playCurrentSceneLine();
      } else {
        onSceneComplete();
      }
    }, 520);
  };

  // Speak in Devanagari Hindi if hi-IN voice exists and not muted
  const canSpeak = !state.sceneMuted && state.soundOn && ("speechSynthesis" in window) && state.hindiVoice && line.say;
  if (canSpeak) {
    try {
      const utter = new SpeechSynthesisUtterance(line.say);
      utter.voice = state.hindiVoice;
      utter.lang = state.hindiVoice.lang || "hi-IN";
      utter.pitch = isRiya ? 1.28 : 0.86;  // Distinct voice pitch for Riya vs Kabir
      utter.rate = isRiya ? 0.98 : 0.95;
      utter.onend = advance;
      utter.onerror = advance;
      window.speechSynthesis.speak(utter);

      // Safety fallback timeout in case a browser never fires onend
      state.sceneTimerId = setTimeout(advance, fallbackMs + 4000);
      return;
    } catch (err) {
      // Fall through to timed subtitle mode
    }
  }

  // Fallback: animated mouth + subtitles without voice
  state.sceneTimerId = setTimeout(advance, fallbackMs);
}

function onSceneComplete() {
  stopScenePlayback();
  state.sceneFinished = true;
  state.scenePaused = false;
  els.btnScenePlay.classList.remove("is-active");
  els.btnScenePause.classList.remove("is-active");
  els.storyStage.classList.remove("is-paused");
  setSceneStatus("✓ SCENE COMPLETE", "");

  if (state.sceneKind === "intro") {
    const c = state.deck[state.caseIndex];
    const st = STORY_DATA[c.id];
    if (c && st && state.phase === "story-dialogue") {
      enterStoryEvidence(c, st);
    }
  }
}

function pauseScene() {
  if (state.sceneFinished || state.scenePaused) return;
  state.scenePaused = true;
  stopScenePlayback();
  els.storyStage.classList.add("is-paused");
  els.btnScenePlay.classList.remove("is-active");
  els.btnScenePause.classList.add("is-active");
  setSceneStatus("❚❚ PAUSED", "is-paused");
}

function playOrResumeScene() {
  if (!state.sceneLines.length) return;
  if (state.sceneFinished) {
    replayScene();
    return;
  }
  state.scenePaused = false;
  playCurrentSceneLine();
}

function replayScene() {
  if (!state.sceneLines.length) return;
  state.scenePaused = false;
  state.sceneFinished = false;
  state.dialogueStep = 0;
  playCurrentSceneLine();
}

function toggleSceneMute() {
  state.sceneMuted = !state.sceneMuted;
  els.btnSceneMute.setAttribute("aria-pressed", String(state.sceneMuted));
  els.muteLabel.textContent = state.sceneMuted ? "Unmute" : "Mute";
  els.btnSceneMute.classList.toggle("is-active", state.sceneMuted);
  updateVoiceBadge();

  if (state.sceneMuted && "speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch (err) { /* ignore */ }
  }
}

function skipScene() {
  stopScenePlayback();
  state.sceneFinished = true;
  state.scenePaused = false;
  updateSceneProgress(state.sceneLines.length - 1, state.sceneLines.length);
  setSceneStatus("⏭ SKIPPED", "");

  if (state.sceneKind === "intro" && state.phase === "story-dialogue") {
    const c = state.deck[state.caseIndex];
    const st = STORY_DATA[c.id];
    enterStoryEvidence(c, st);
  }
}

function enterStoryEvidence(c, st) {
  state.phase = "story-evidence";

  // Keep both characters neutral/curious and show clickable conversation log
  setCharMood("riya", "normal", null);
  setCharMood("kabir", "normal", null);
  els.storyStage.classList.add("story-evidence-mode");
  els.phoneFrame.classList.add("story-evidence-mode");
  els.storyChatLog.classList.remove("hidden");

  els.storyChatLines.innerHTML = st.lines.map((line) => {
    const label = line.who === "riya" ? "Riya" : "Kabir";
    const body = line.clueHtml ? line.clueHtml : `<span class="safe-decoy">${escapeHTML(line.text)}</span>`;
    return `<div class="chat-log-line is-${line.who}"><strong>${label}:</strong> <span>${body}</span></div>`;
  }).join("");

  updateStoryEvidenceCount();

  els.storySpeakerTag.textContent = "DETECTIVE";
  els.storySpeakerTag.className = "subtitle-speaker";
  els.subtitleText.textContent = "Ab conversation aur neeche phone screen inspect karo! Suspicious line mile toh tap karo.";
  els.storyBubble.textContent = "Phone aur chat check karo — phir best action choose karo!";
  els.btnSceneSkip.disabled = true;

  // Show Evidence phase controls + Hint button & start countdown timer NOW!
  els.promptHeading.textContent = "Evidence Collect Karo!";
  els.promptSubtext.textContent = "Chat aur phone screen par suspicious lines tap karo (+bonus). Ready ho toh action choose karo!";
  els.phaseStoryEvidence.classList.remove("hidden");
  els.hintArea.classList.remove("hidden");
  els.btnHint.disabled = state.hintsLeft <= 0;

  // Track total possible clues on scams for end-screen stats
  if (c.isScam) {
    const storyClueCount = st.lines.filter((l) => l.clueId).length;
    state.totalPossibleClues += c.clues.length + storyClueCount;
  }

  startTimer();
}

function updateStoryEvidenceCount() {
  const total = state.foundClues.size + state.foundStoryClues.size;
  els.storyEvidenceCount.textContent = `Evidence: ${total}`;
  els.storyEvPanelCount.textContent = `${total} collected`;
}

function enterStoryQuiz() {
  if (state.phase !== "story-evidence") return;
  SFX.click();
  const c = state.deck[state.caseIndex];
  const st = STORY_DATA[c.id];

  state.phase = "story-quiz";
  els.phaseStoryEvidence.classList.add("hidden");
  els.phaseStoryQuiz.classList.remove("hidden");
  els.hintBox.classList.add("hidden");

  els.promptHeading.textContent = "Ab Best Action Choose Karo!";
  els.promptSubtext.textContent = "Friend ko sahi advice do — galat choice se wallet se paise kat sakte hain!";
  els.quizQuestion.textContent = st.quizQuestion;

  // Shuffle the 3 options so the right answer isn't always in the same spot
  state.currentQuizOptions = shuffleArray(st.options);
  const letters = ["A", "B", "C"];
  els.quizOptions.innerHTML = state.currentQuizOptions.map((opt, idx) => `
    <button type="button" class="quiz-opt-btn" data-opt-idx="${idx}">
      <span class="quiz-letter">${letters[idx]}</span>
      <span>${escapeHTML(opt.text)}</span>
    </button>
  `).join("");
}

function handleQuizChoice(idx) {
  if (state.phase !== "story-quiz") return;
  stopTimer();

  const c = state.deck[state.caseIndex];
  const st = STORY_DATA[c.id];
  const cfg = DIFFICULTY[state.diffKey];
  const chosen = state.currentQuizOptions[idx];

  // Lock option buttons & visually mark right/wrong
  const buttons = els.quizOptions.querySelectorAll(".quiz-opt-btn");
  buttons.forEach((btn, i) => {
    btn.disabled = true;
    if (state.currentQuizOptions[i].ok) btn.classList.add("is-correct");
    else if (i === idx && !chosen.ok) btn.classList.add("is-wrong");
  });

  state.casesAttempted += 1;
  els.storyStage.classList.remove("story-evidence-mode");
  els.phoneFrame.classList.remove("story-evidence-mode");

  const storyClueTotal = st.lines.filter((l) => l.clueId).length;
  const missedClues = c.isScam
    ? (c.clues.length - state.foundClues.size) + (storyClueTotal - state.foundStoryClues.size)
    : 0;

  if (chosen.ok) {
    SFX.good();
    state.caseVerdictCorrect = true;
    state.casesCorrect += 1;
    state.caseBaseEarned = Math.round(120 * cfg.multiplier);
    state.caseSpeedEarned = Math.round(state.timeLeft * 2 * cfg.multiplier);
    state.score += state.caseBaseEarned + state.caseSpeedEarned;
    recordCategoryStat(c.category, false, missedClues);

    setCharMood("riya", "happy", true);
    setCharMood("kabir", "happy", true);
    animateWalletSaved();
    revealMissedClues();
    updateHUD();
    showExplanation(c, "story-correct");
    playOutroScene(st.outroGood, true, st);
  } else {
    SFX.wrong();
    state.caseVerdictCorrect = false;
    state.lives = Math.max(0, state.lives - 1);
    recordCategoryStat(c.category, true, missedClues);

    const partner = st.friend === "riya" ? "kabir" : "riya";
    setCharMood(st.friend, "shocked", true);
    setCharMood(partner, "worried", false);
    els.hackerCaption.textContent = `${st.shockLine} (-${formatINR(st.lossAmount)})`;
    animateWalletDrain(st.lossAmount);

    els.phoneFrame.classList.remove("shake");
    void els.phoneFrame.offsetWidth;
    els.phoneFrame.classList.add("shake");

    revealMissedClues();
    updateHUD(state.lives);
    showExplanation(c, "story-wrong");
    playOutroScene(st.outroBad, false, st);
  }
}

function buildPhoneHTML(c) {
  const initial = (c.senderName || c.fromName || c.siteName || "?").charAt(0).toUpperCase();
  const avatarClass = c.verified ? "avatar verified" : "avatar";
  const badge = c.verified ? `<span class="verified-dot" title="Verified">✓</span>` : "";

  if (c.channel === "sms") {
    return `
      <div class="app-header">
        <div class="${avatarClass}">${escapeHTML(initial)}</div>
        <div class="header-info">
          <div class="header-title">
            <span class="safe-decoy">${escapeHTML(c.senderName)}</span> ${badge}
          </div>
          <div class="header-sub">${escapeHTML(c.senderSub)}</div>
        </div>
      </div>
      <div class="sms-body">
        <div class="msg-date-chip">${escapeHTML(c.timeLabel)}</div>
        <div class="sms-bubble">${c.bodyHTML}</div>
        <div class="sms-time">Delivered</div>
      </div>
      <div class="sms-footer-bar">
        <span>Text message (SMS)</span>
        <span>Cannot reply to alerts</span>
      </div>
    `;
  }

  if (c.channel === "email") {
    return `
      <div class="email-meta">
        <div class="email-subject">${escapeHTML(c.subject)}</div>
        <div class="email-row">
          <strong>From</strong>
          <span>${escapeHTML(c.fromName)} &lt;<span class="safe-decoy">${escapeHTML(c.fromEmail)}</span>&gt;</span>
        </div>
        <div class="email-row">
          <strong>To</strong>
          <span>${escapeHTML(c.toEmail)}</span>
        </div>
        <div class="email-row">
          <strong>Date</strong>
          <span>${escapeHTML(c.timeLabel)}</span>
        </div>
      </div>
      <div class="email-body">
        ${c.bodyHTML}
        <div class="email-sig">${escapeHTML(c.signature || "")}</div>
      </div>
    `;
  }

  if (c.channel === "chat") {
    const bubbles = c.messages.map((m) => `
      <div class="chat-bubble ${m.side}">
        ${m.html ? m.html : escapeHTML(m.text)}
        <span class="chat-time">${escapeHTML(m.time)}</span>
      </div>
    `).join("");

    return `
      <div class="app-header chat-topbar">
        <div class="${avatarClass}">${escapeHTML(initial)}</div>
        <div class="header-info">
          <div class="chat-app-tag">SamvadChat</div>
          <div class="header-title">
            <span class="safe-decoy">${escapeHTML(c.senderName)}</span> ${badge}
          </div>
          <div class="header-sub">${escapeHTML(c.senderSub)}</div>
        </div>
      </div>
      <div class="chat-body">
        <div class="chat-notice">${escapeHTML(c.notice)}</div>
        ${bubbles}
      </div>
    `;
  }

  // Website channel (mobile browser view)
  const sslSymbol = c.sslSafe ? "🔒" : "⚠️";
  const sslTitle = c.sslSafe ? "HTTPS encrypted connection" : "Not secure (HTTP)";
  const fieldsHTML = (c.formFields || []).map((f) => `<div class="fake-field">${f.html}</div>`).join("");

  return `
    <div class="browser-bar">
      <div class="url-box" title="${sslTitle}">
        <span class="ssl-icon" aria-label="${sslTitle}">${sslSymbol}</span>
        <span>${c.urlHTML}</span>
      </div>
    </div>
    <div class="web-page">
      <div class="web-banner ${c.bannerType || ""}">
        <div class="web-site-name">${c.siteName}</div>
        <div class="web-copy">${c.bannerSub}</div>
        ${c.timerPill ? `<div>${c.timerPill}</div>` : ""}
      </div>
      <div class="web-copy">${c.webCopy}</div>
      <div class="fake-form">
        ${fieldsHTML}
        <div class="fake-submit">${escapeHTML(c.submitText)}</div>
      </div>
    </div>
  `;
}

/* ---------- 10. Countdown Timer ---------- */
function startTimer() {
  updateTimerUI();
  state.timerId = setInterval(() => {
    state.timeLeft -= 1;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateTimerUI();
      stopTimer();
      handleTimeout();
      return;
    }
    updateTimerUI();
  }, 1000);
}

function stopTimer() {
  if (state.timerId !== null) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function updateTimerUI() {
  const pct = Math.max(0, (state.timeLeft / state.timeMax) * 100);
  els.hudTimer.textContent = `${state.timeLeft}s`;
  els.timerBar.style.width = `${pct}%`;

  els.timerBar.classList.remove("warn", "danger");
  els.hudTimerWrap.classList.remove("low");
  if (pct <= 25) {
    els.timerBar.classList.add("danger");
    els.hudTimerWrap.classList.add("low");
  } else if (pct <= 55) {
    els.timerBar.classList.add("warn");
  }
}

/* ---------- 11. Updating HUD ---------- */
function updateHUD(lostHeartIdx = -1) {
  els.hudCase.textContent = `${Math.min(state.caseIndex + 1, state.deck.length)} / ${state.deck.length}`;
  els.hudScore.textContent = state.score;
  els.hudWallet.textContent = formatINR(state.wallet);

  let heartsHTML = "";
  for (let i = 0; i < STARTING_LIVES; i++) {
    const isLost = i >= state.lives;
    const pulse = i === lostHeartIdx ? " pulse-loss" : "";
    heartsHTML += `<span class="heart${isLost ? " lost" : ""}${pulse}" aria-hidden="true">❤️</span>`;
  }
  els.hudLives.innerHTML = heartsHTML;
  els.hudLives.setAttribute("aria-label", `${state.lives} lives remaining`);
}

/* ---------- 12. Handling Player Verdict (Scam / Safe) ---------- */
function recordCategoryStat(category, missedVerdict, missedClueCount = 0) {
  if (!state.categoryStats[category]) {
    state.categoryStats[category] = { attempts: 0, missedVerdict: 0, missedClues: 0 };
  }
  state.categoryStats[category].attempts += 1;
  if (missedVerdict) state.categoryStats[category].missedVerdict += 1;
  state.categoryStats[category].missedClues += missedClueCount;
}

function handleVerdict(choseScam) {
  if (state.phase !== "verdict") return;
  const c = state.deck[state.caseIndex];
  const cfg = DIFFICULTY[state.diffKey];

  state.casesAttempted += 1;

  // Player chose "Scam" on a REAL scam -> Enter Clue Hunt phase!
  if (choseScam && c.isScam) {
    SFX.good();
    state.caseVerdictCorrect = true;
    state.casesCorrect += 1;
    state.caseBaseEarned = Math.round(100 * cfg.multiplier);
    state.caseSpeedEarned = Math.round(state.timeLeft * 2 * cfg.multiplier);
    state.score += state.caseBaseEarned + state.caseSpeedEarned;
    state.totalPossibleClues += c.clues.length;
    updateHUD();
    enterClueHunt(c);
    return;
  }

  // Player chose "Safe" on a GENUINE case -> Immediate success & explanation!
  if (!choseScam && !c.isScam) {
    SFX.good();
    stopTimer();
    state.caseVerdictCorrect = true;
    state.casesCorrect += 1;
    state.caseBaseEarned = Math.round(100 * cfg.multiplier);
    state.caseSpeedEarned = Math.round(state.timeLeft * 2 * cfg.multiplier);
    state.score += state.caseBaseEarned + state.caseSpeedEarned;
    recordCategoryStat(c.category, false, 0);
    updateHUD();
    showExplanation(c, "correct-safe");
    return;
  }

  // Otherwise, player got it wrong! Lose 1 life.
  SFX.wrong();
  stopTimer();
  state.caseVerdictCorrect = false;
  state.lives = Math.max(0, state.lives - 1);
  if (c.isScam) state.totalPossibleClues += c.clues.length;
  recordCategoryStat(c.category, true, c.isScam ? c.clues.length : 0);

  // Shake phone & drain wallet on wrong answer in Classic mode too!
  els.phoneFrame.classList.remove("shake");
  void els.phoneFrame.offsetWidth;
  els.phoneFrame.classList.add("shake");
  animateWalletDrain(c.isScam ? WALLET_PENALTY_SCAM : WALLET_PENALTY_CAUTION);

  revealMissedClues();
  updateHUD(state.lives);
  showExplanation(c, choseScam ? "false-alarm" : "missed-scam");
}

function handleTimeout() {
  if (state.phase === "explained") return;
  const c = state.deck[state.caseIndex];
  const st = STORY_DATA[c.id];
  SFX.wrong();

  // Story Mode timeout -> Shocked friend, laughing hacker & wallet drain!
  if (state.mode === "story" && st && (state.phase === "story-evidence" || state.phase === "story-quiz")) {
    state.casesAttempted += 1;
    state.lives = Math.max(0, state.lives - 1);
    const storyClueTotal = st.lines.filter((l) => l.clueId).length;
    const missedClues = c.isScam
      ? (c.clues.length - state.foundClues.size) + (storyClueTotal - state.foundStoryClues.size)
      : 0;
    recordCategoryStat(c.category, true, missedClues);

    els.storyStage.classList.remove("story-evidence-mode");
    els.phoneFrame.classList.remove("story-evidence-mode");
    const partner = st.friend === "riya" ? "kabir" : "riya";
    setCharMood(st.friend, "shocked", true);
    setCharMood(partner, "worried", false);
    els.hackerCaption.textContent = `Time up! Hacker jeet gaya! (-${formatINR(st.lossAmount)})`;
    animateWalletDrain(st.lossAmount);

    els.phoneFrame.classList.add("shake");
    revealMissedClues();
    updateHUD(state.lives);
    showExplanation(c, "timeout");
    playOutroScene(st.outroBad, false, st);
    return;
  }

  // If timer expired during Classic Clue Hunt, keep their correct verdict & earned points!
  if (state.phase === "clues") {
    const missedCount = c.clues.length - state.foundClues.size;
    recordCategoryStat(c.category, false, missedCount);
    revealMissedClues();
    showExplanation(c, "clues-timeout");
    return;
  }

  // Timer expired before choosing Scam/Safe -> lose 1 life + small wallet penalty
  state.casesAttempted += 1;
  state.lives = Math.max(0, state.lives - 1);
  if (c.isScam) state.totalPossibleClues += c.clues.length;
  recordCategoryStat(c.category, true, c.isScam ? c.clues.length : 0);
  animateWalletDrain(WALLET_PENALTY_CAUTION);

  els.phoneFrame.classList.add("shake");
  revealMissedClues();
  updateHUD(state.lives);
  showExplanation(c, "timeout");
}

/* ---------- 13. Clue Hunt Phase (Tap Suspicious Parts) ---------- */
function enterClueHunt(c) {
  state.phase = "clues";
  els.phoneFrame.classList.add("clue-mode");
  els.phaseVerdict.classList.add("hidden");
  els.phaseClues.classList.remove("hidden");
  els.hintBox.classList.add("hidden");

  els.promptHeading.textContent = "Nice Catch! Spot the Clues";
  els.promptSubtext.textContent = `Tap all ${c.clues.length} suspicious parts inside the phone screen for bonus points!`;

  renderClueSlots(c);
  showToast("Now tap the red flags inside the phone!", "info");
}

function renderClueSlots(c) {
  els.clueCount.textContent = `${state.foundClues.size} / ${c.clues.length}`;
  els.clueSlots.innerHTML = c.clues.map((clue) => {
    const done = state.foundClues.has(clue.id);
    return `<span class="clue-pill${done ? " collected" : ""}">${done ? "✓ " + escapeHTML(clue.label) : "? Clue"}</span>`;
  }).join("");
}

// Event delegation for clicking suspicious evidence inside the fake phone screen
els.phoneScreen.addEventListener("click", (e) => {
  if (state.phase !== "clues" && state.phase !== "story-evidence") return;
  const c = state.deck[state.caseIndex];
  const cfg = DIFFICULTY[state.diffKey];

  const clueEl = e.target.closest(".clue");
  if (clueEl && c.isScam) {
    const id = clueEl.dataset.clue;
    if (state.foundClues.has(id)) return; // Already collected

    // Mark clue as found
    state.foundClues.add(id);
    state.totalCluesFound += 1;
    clueEl.classList.remove("hint-glow");
    clueEl.classList.add("found");

    const bonus = Math.round(25 * cfg.multiplier);
    state.caseClueEarned += bonus;
    state.score += bonus;

    SFX.clue(state.foundClues.size + state.foundStoryClues.size);
    showToast(`Evidence found! +${bonus} pts`, "good");
    updateHUD();

    if (state.phase === "story-evidence") {
      updateStoryEvidenceCount();
      return;
    }

    renderClueSlots(c);

    // Classic mode: auto-advance when ALL clues are found
    if (state.foundClues.size >= c.clues.length) {
      stopTimer();
      const allBonus = Math.round(50 * cfg.multiplier);
      state.caseAllClueBonus = allBonus;
      state.score += allBonus;
      recordCategoryStat(c.category, false, 0);
      updateHUD();
      showToast(`All clues found! +${allBonus} bonus!`, "good");
      setTimeout(() => {
        if (state.phase === "clues") {
          showExplanation(c, "all-clues");
        }
      }, 650);
    }
    return;
  }

  // Neutral tap feedback (in Story Mode, same calm toast for genuine & non-clues — no spoilers!)
  if (e.target.closest(".safe-decoy") || e.target.closest(".sms-bubble, .email-body, .chat-bubble, .web-page")) {
    if (state.phase === "story-evidence") {
      SFX.click();
      showToast("Ye line normal lag rahi hai — aur check karo!", "info");
      return;
    }

    SFX.wrong();
    els.phoneFrame.classList.remove("shake");
    void els.phoneFrame.offsetWidth;
    els.phoneFrame.classList.add("shake");

    if (cfg.cluePenaltySec > 0) {
      state.timeLeft = Math.max(1, state.timeLeft - cfg.cluePenaltySec);
      updateTimerUI();
      showToast(`Not suspicious! -${cfg.cluePenaltySec}s`, "warn");
    } else {
      showToast("Not suspicious — keep looking!", "warn");
    }
  }
});

// Event delegation for tapping suspicious lines in the Story Mode conversation log
els.storyChatLines.addEventListener("click", (e) => {
  if (state.phase !== "story-evidence") return;
  const c = state.deck[state.caseIndex];
  const cfg = DIFFICULTY[state.diffKey];

  const clueEl = e.target.closest(".story-clue");
  if (clueEl && c.isScam) {
    const sid = clueEl.dataset.storyClue;
    if (state.foundStoryClues.has(sid)) return;

    state.foundStoryClues.add(sid);
    state.totalCluesFound += 1;
    clueEl.classList.remove("hint-glow");
    clueEl.classList.add("found");

    const bonus = Math.round(25 * cfg.multiplier);
    state.caseClueEarned += bonus;
    state.score += bonus;

    SFX.clue(state.foundClues.size + state.foundStoryClues.size);
    showToast(`Chat evidence! +${bonus} pts`, "good");
    updateStoryEvidenceCount();
    updateHUD();
    return;
  }

  // Neutral response so tapping never spoils genuine vs scam
  if (e.target.closest(".chat-log-line")) {
    SFX.click();
    showToast("Ye line normal lag rahi hai — phone screen bhi dekho!", "info");
  }
});

function finishClueHuntEarly() {
  if (state.phase !== "clues") return;
  stopTimer();
  const c = state.deck[state.caseIndex];
  const missedCount = c.clues.length - state.foundClues.size;
  recordCategoryStat(c.category, false, missedCount);
  revealMissedClues();
  showExplanation(c, "partial-clues");
}

function revealMissedClues() {
  els.phoneScreen.querySelectorAll(".clue").forEach((el) => {
    el.classList.remove("hint-glow");
    if (!el.classList.contains("found")) {
      el.classList.add("missed");
    }
  });
  els.storyChatLines.querySelectorAll(".story-clue").forEach((el) => {
    el.classList.remove("hint-glow");
    if (!el.classList.contains("found")) {
      el.classList.add("missed");
    }
  });
}

/* ---------- 14. Hint System (2 Hints per Game — Never Spoils Answer!) ---------- */
function useHint() {
  if (state.hintsLeft <= 0 || state.phase === "explained" || state.phase === "story-dialogue") return;
  const c = state.deck[state.caseIndex];
  const st = STORY_DATA[c.id];

  state.hintsLeft -= 1;
  els.hintsLeft.textContent = state.hintsLeft;
  if (state.hintsLeft <= 0) {
    els.btnHint.disabled = true;
  }

  SFX.hint();
  els.hintBox.classList.remove("hidden");

  if (state.phase === "verdict") {
    els.hintBox.innerHTML = `<strong>Detective Hint:</strong> ${escapeHTML(c.hintTip)}`;
  } else if (state.phase === "story-evidence" || state.phase === "story-quiz") {
    // Give a helpful Hinglish inspection tip WITHOUT revealing the right answer!
    const tip = st ? st.quizHint : c.hintTip;
    els.hintBox.innerHTML = `<strong>Detective Tip:</strong> ${escapeHTML(tip)}`;
  } else if (state.phase === "clues") {
    // Classic Mode Clue Hunt (player already chose Scam correctly)
    const nextClue = c.clues.find((cl) => !state.foundClues.has(cl.id));
    if (nextClue) {
      const target = els.phoneScreen.querySelector(`.clue[data-clue="${nextClue.id}"]`);
      if (target) {
        target.classList.add("hint-glow");
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      els.hintBox.innerHTML = `<strong>Clue Spotlight:</strong> Look at the glowing highlight — <em>${escapeHTML(nextClue.label)}</em>!`;
    }
  }
}

/* ---------- 15. Explanation Panel After Each Case ---------- */
function showExplanation(c, outcome) {
  state.phase = "explained";
  els.phoneFrame.classList.remove("clue-mode", "story-evidence-mode");
  els.storyStage.classList.remove("story-evidence-mode");
  els.phaseVerdict.classList.add("hidden");
  els.phaseClues.classList.add("hidden");
  els.phaseStoryEvidence.classList.add("hidden");
  els.phaseStoryQuiz.classList.add("hidden");
  els.hintArea.classList.add("hidden");
  els.expPanel.classList.remove("hidden", "is-correct", "is-wrong");

  // Reveal true category NOW (only after player has answered!)
  els.caseCategoryTag.textContent = `${c.channel.toUpperCase()} • ${c.category}`;

  const titles = {
    "all-clues":     { badge: "Perfect Catch!", cls: "good", title: "Scam Exposed + All Clues Found!" },
    "partial-clues": { badge: "Scam Spotted!", cls: "good", title: "Good Call — Review Remaining Clues" },
    "clues-timeout": { badge: "Time's Up",     cls: "good", title: "You Spotted the Scam!" },
    "correct-safe":  { badge: "Correct!",      cls: "good", title: "Yes, This Case Is Genuine & Safe" },
    "story-correct": { badge: "Shabash! +Saved", cls: "good", title: "Sahi Advice! Wallet Safe Raha!" },
    "story-wrong":   { badge: "Hacker Wins!",  cls: "bad",  title: "Galat Choice! Wallet Se Paise Gaye (-1 Life)" },
    "missed-scam":   { badge: "Missed Scam",   cls: "bad",  title: "Oops! That Was Actually a Scam (-1 Life)" },
    "false-alarm":   { badge: "False Alarm",   cls: "bad",  title: "Actually, This One Was Safe (-1 Life)" },
    "timeout":       { badge: "Time Out",      cls: "bad",  title: `Too Slow! This Was ${c.isScam ? "a Scam" : "Safe"} (-1 Life)` }
  };

  const info = titles[outcome];
  els.expBadge.textContent = info.badge;
  els.expBadge.className = `exp-badge ${info.cls}`;
  els.expPanel.classList.add(info.cls === "good" ? "is-correct" : "is-wrong");
  els.expTitle.textContent = info.title;
  els.expSummary.textContent = c.explanation.summary;

  els.expPoints.innerHTML = c.explanation.points.map((pt) => `<li>${pt}</li>`).join("");
  els.expRule.textContent = c.explanation.rule;

  // Score breakdown chips
  const chips = [];
  if (state.caseBaseEarned > 0) chips.push(`<span class="score-chip">Verdict <strong>+${state.caseBaseEarned}</strong></span>`);
  if (state.caseSpeedEarned > 0) chips.push(`<span class="score-chip">Speed <strong>+${state.caseSpeedEarned}</strong></span>`);
  if (state.caseClueEarned > 0) chips.push(`<span class="score-chip">Clues <strong>+${state.caseClueEarned}</strong></span>`);
  if (state.caseAllClueBonus > 0) chips.push(`<span class="score-chip">All-Clue Bonus <strong>+${state.caseAllClueBonus}</strong></span>`);
  if (chips.length === 0) chips.push(`<span class="score-chip">Points Earned <strong>+0</strong></span>`);
  els.expBreakdown.innerHTML = chips.join("");

  // Button text changes if out of lives or on the final case
  const isLast = state.lives <= 0 || state.caseIndex >= state.deck.length - 1;
  els.btnNextCase.textContent = isLast ? "View Final Report & Certificate →" : "Next Case →";

  els.promptHeading.textContent = c.isScam ? "Result: SCAM ⚠️" : "Result: SAFE ✓";
  els.promptSubtext.textContent = "Read the explanation below before moving to the next case.";
}

function nextCase() {
  SFX.click();
  stopScenePlayback();
  if (state.lives <= 0 || state.caseIndex >= state.deck.length - 1) {
    endGame();
    return;
  }
  state.caseIndex += 1;
  loadCurrentCase();
}

/* ---------- 16. End Screen, Weak Areas & Leaderboard ---------- */
function endGame() {
  stopTimer();
  stopScenePlayback();
  const completedAll = state.lives > 0 && state.casesAttempted >= state.deck.length;
  const accuracy = state.casesAttempted > 0
    ? Math.round((state.casesCorrect / state.casesAttempted) * 100)
    : 0;
  const rank = getRank(accuracy, state.lives, completedAll);
  const diffLabel = DIFFICULTY[state.diffKey].label;
  const todayStr = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  // Save high score to localStorage
  saveHighScore({
    id: Date.now(),
    name: state.playerName,
    score: state.score,
    wallet: state.wallet,
    mode: state.mode === "story" ? "Story" : "Classic",
    diff: diffLabel,
    rank,
    accuracy,
    date: todayStr
  });

  // Update headings & stats
  els.endStatusPill.textContent = completedAll ? "ALL CASES SOLVED" : "INVESTIGATION ENDED";
  els.endTitle.textContent = completedAll
    ? `Case Closed, ${state.playerName}!`
    : `Good Effort, ${state.playerName}!`;
  els.endSubtitle.textContent = completedAll
    ? `You solved all ${state.deck.length} cases in ${state.mode === "story" ? "Cartoon Story" : "Classic"} Mode and saved ${formatINR(state.wallet)}!`
    : `You ran out of lives after ${state.casesAttempted} of ${state.deck.length} cases (${formatINR(state.wallet)} saved). Review your weak areas and try again!`;

  els.statScore.textContent = state.score;
  els.statWallet.textContent = formatINR(state.wallet);
  els.statRank.textContent = rank;
  els.statAccuracy.textContent = `${accuracy}%`;
  els.statClues.textContent = `${state.totalCluesFound} / ${state.totalPossibleClues}`;

  // Build Weak Areas list
  renderWeakAreas();

  // Fill Certificate
  els.certName.textContent = state.playerName;
  els.certDiff.textContent = `${diffLabel} (${state.mode === "story" ? "Story" : "Classic"})`;
  els.certRank.textContent = rank;
  els.certScore.textContent = state.score;
  els.certWallet.textContent = formatINR(state.wallet);
  els.certCases.textContent = `${state.casesCorrect} / ${state.deck.length}`;
  els.certDate.textContent = todayStr;

  // Render Leaderboard
  renderLeaderboard(els.endLeaderboard);

  showScreen("end");

  if (completedAll || accuracy >= 70) {
    SFX.win();
    launchConfetti();
  }
}

function renderWeakAreas() {
  const weak = Object.entries(state.categoryStats)
    .filter(([, s]) => s.missedVerdict > 0 || s.missedClues > 0)
    .sort((a, b) => (b[1].missedVerdict * 3 + b[1].missedClues) - (a[1].missedVerdict * 3 + a[1].missedClues));

  if (weak.length === 0) {
    els.weakAreasList.innerHTML = `
      <div class="perfect-banner">
        🌟 Zero weak areas! You spotted every scam, trusted every genuine message, and collected every clue!
      </div>
    `;
    return;
  }

  els.weakAreasList.innerHTML = weak.map(([category, s]) => {
    const details = [];
    if (s.missedVerdict > 0) details.push(`${s.missedVerdict} missed case${s.missedVerdict > 1 ? "s" : ""}`);
    if (s.missedClues > 0) details.push(`${s.missedClues} missed clue${s.missedClues > 1 ? "s" : ""}`);
    const tip = CATEGORY_TIPS[category] || "Slow down and double-check senders, links, and urgent requests.";
    return `
      <div class="weak-item">
        <div class="weak-item-head">
          <span>${escapeHTML(category)}</span>
          <small>${escapeHTML(details.join(" • "))}</small>
        </div>
        <p>${escapeHTML(tip)}</p>
      </div>
    `;
  }).join("");
}

/* ---------- 17. LocalStorage High Scores ---------- */
function loadHighScores() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveHighScore(entry) {
  state.lastSavedId = entry.id;
  const scores = loadHighScores();
  scores.push(entry);
  scores.sort((a, b) => b.score - a.score);
  const top5 = scores.slice(0, 5);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(top5));
  } catch (err) {
    // Ignore storage quota errors
  }
}

function clearHighScores() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    // Ignore
  }
  state.lastSavedId = null;
  renderLeaderboard(els.endLeaderboard);
  renderLeaderboard(els.modalLeaderboard);
}

function renderLeaderboard(container) {
  const scores = loadHighScores();
  if (scores.length === 0) {
    container.innerHTML = `<div class="lb-empty">No high scores yet. Finish a game to claim #1!</div>`;
    return;
  }
  const medals = ["🥇", "🥈", "🥉", "#4", "#5"];
  container.innerHTML = scores.map((s, idx) => `
    <div class="lb-row${s.id === state.lastSavedId ? " highlight" : ""}">
      <span class="lb-rank">${medals[idx] || `#${idx + 1}`}</span>
      <div class="lb-name">
        ${escapeHTML(s.name)}
        <span class="lb-sub">${escapeHTML(s.rank)}${s.mode ? ` • ${escapeHTML(s.mode)}` : ""}${typeof s.wallet === "number" ? ` • ${formatINR(s.wallet)}` : ""} • ${escapeHTML(s.date)}</span>
      </div>
      <span class="lb-diff">${escapeHTML(s.diff)}</span>
      <span class="lb-score">${s.score}</span>
    </div>
  `).join("");
}

/* ---------- 18. Download Certificate as PNG (Pure Canvas) ---------- */
function downloadCertificatePNG() {
  SFX.click();
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 760;
  const ctx = canvas.getContext("2d");

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 1200, 760);
  grad.addColorStop(0, "#0b1224");
  grad.addColorStop(0.55, "#16203a");
  grad.addColorStop(1, "#090f1e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 760);

  // Subtle decorative grid
  ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
  ctx.lineWidth = 1;
  for (let x = 0; x < 1200; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 760); ctx.stroke(); }
  for (let y = 0; y < 760; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1200, y); ctx.stroke(); }

  // Outer gold border
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 8;
  ctx.strokeRect(32, 32, 1136, 696);

  // Inner dashed border
  ctx.save();
  ctx.setLineDash([12, 8]);
  ctx.strokeStyle = "rgba(251, 191, 36, 0.6)";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(52, 52, 1096, 656);
  ctx.restore();

  // Header & Title
  ctx.textAlign = "center";
  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 20px Consolas, monospace";
  ctx.fillText("CYBER SAFETY ACADEMY  •  FICTIONAL DIVISION", 600, 130);

  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 54px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("Certificate of Cyber Vigilance", 600, 205);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "24px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("This proudly certifies that", 600, 275);

  // Player Name
  const name = els.certName.textContent;
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 64px 'Segoe UI', Arial, sans-serif";
  ctx.fillText(name, 600, 360);

  // Gold underline
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(320, 384);
  ctx.lineTo(880, 384);
  ctx.stroke();

  // Description
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "24px 'Segoe UI', Arial, sans-serif";
  ctx.fillText(`completed Cyber Safety Detective on ${els.certDiff.textContent} difficulty`, 600, 442);
  ctx.fillText("and earned the official detective rank of", 600, 478);

  // Rank badge
  const rankText = els.certRank.textContent;
  ctx.font = "bold 30px 'Segoe UI', Arial, sans-serif";
  const badgeW = Math.max(360, ctx.measureText(rankText).width + 64);
  ctx.fillStyle = "#f59e0b";
  roundRect(ctx, 600 - badgeW / 2, 505, badgeW, 56, 28);
  ctx.fill();
  ctx.fillStyle = "#0b0f19";
  ctx.fillText(rankText, 600, 543);

  // Footer details
  ctx.textAlign = "left";
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 21px 'Segoe UI', Arial, sans-serif";
  ctx.fillText(`Score: ${els.certScore.textContent}`, 90, 645);
  ctx.fillText(`Wallet: ${els.certWallet.textContent}`, 290, 645);
  ctx.fillText(`Cases: ${els.certCases.textContent}`, 525, 645);
  ctx.fillText(`Date: ${els.certDate.textContent}`, 725, 645);

  // Gold Seal
  ctx.beginPath();
  ctx.arc(1035, 622, 52, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(245, 158, 11, 0.22)";
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = "#fbbf24";
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 38px 'Segoe UI', Arial, sans-serif";
  ctx.fillText("★", 1035, 624);
  ctx.font = "bold 12px Consolas, monospace";
  ctx.fillText("VERIFIED", 1035, 646);

  // Trigger download
  const safeFile = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "detective";
  const link = document.createElement("a");
  link.download = `cyber-safety-certificate-${safeFile}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* ---------- 19. Lightweight Confetti Burst ---------- */
function launchConfetti() {
  const canvas = els.confettiCanvas;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#fbbf24", "#38bdf8", "#10b981", "#f43f5e", "#a78bfa", "#ffffff"];
  const pieces = Array.from({ length: 110 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height * 0.4,
    w: 7 + Math.random() * 6,
    h: 5 + Math.random() * 5,
    vx: (Math.random() - 0.5) * 4,
    vy: 2.5 + Math.random() * 4,
    rot: Math.random() * 360,
    vrot: (Math.random() - 0.5) * 10,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    frame += 1;
    if (frame < 190) {
      requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  requestAnimationFrame(draw);
}

/* ---------- 20. Event Listeners & Init ---------- */
// Name input live counter
els.nameInput.addEventListener("input", updateCharCounter);

// Mode selection (Story Mode vs Classic Mode)
els.modeCards.forEach((card) => {
  card.addEventListener("click", () => {
    SFX.click();
    els.modeCards.forEach((c) => {
      c.classList.remove("selected");
      c.setAttribute("aria-checked", "false");
    });
    card.classList.add("selected");
    card.setAttribute("aria-checked", "true");
    state.mode = card.dataset.mode;
  });
});

// Difficulty selection
els.diffCards.forEach((card) => {
  card.addEventListener("click", () => {
    SFX.click();
    els.diffCards.forEach((c) => {
      c.classList.remove("selected");
      c.setAttribute("aria-checked", "false");
    });
    card.classList.add("selected");
    card.setAttribute("aria-checked", "true");
    state.diffKey = card.dataset.diff;
  });
});

// Start form submit
els.startForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const validName = validateName();
  if (!validName) {
    SFX.wrong();
    return;
  }
  SFX.click();
  startGame(validName, state.diffKey);
});

// Verdict, Clue Skip, Video Scene Controls, Quiz, Hint, Next Case
els.btnScam.addEventListener("click", () => handleVerdict(true));
els.btnSafe.addEventListener("click", () => handleVerdict(false));
els.btnSkipClues.addEventListener("click", finishClueHuntEarly);
els.btnScenePlay.addEventListener("click", playOrResumeScene);
els.btnScenePause.addEventListener("click", pauseScene);
els.btnSceneReplay.addEventListener("click", replayScene);
els.btnSceneMute.addEventListener("click", toggleSceneMute);
els.btnSceneSkip.addEventListener("click", skipScene);
els.btnGoQuiz.addEventListener("click", enterStoryQuiz);
els.quizOptions.addEventListener("click", (e) => {
  const btn = e.target.closest(".quiz-opt-btn");
  if (!btn || btn.disabled) return;
  handleQuizChoice(Number(btn.dataset.optIdx));
});
els.btnHint.addEventListener("click", useHint);
els.btnNextCase.addEventListener("click", nextCase);

// Stop speech cleanly when navigating away or switching screens
els.btnChangePlayer.addEventListener("click", stopScenePlayback);
els.btnPlayAgain.addEventListener("click", stopScenePlayback);
window.addEventListener("beforeunload", stopScenePlayback);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !state.sceneFinished && state.phase === "story-dialogue") {
    pauseScene();
  }
});

// End screen buttons
els.btnDownloadCert.addEventListener("click", downloadCertificatePNG);
els.btnPrintCert.addEventListener("click", () => window.print());
els.btnPlayAgain.addEventListener("click", () => {
  SFX.click();
  startGame(state.playerName, state.diffKey);
});
els.btnChangePlayer.addEventListener("click", () => {
  SFX.click();
  showScreen("start");
  els.nameInput.focus();
});

// Sound toggle
els.btnSound.addEventListener("click", () => {
  state.soundOn = !state.soundOn;
  els.btnSound.setAttribute("aria-pressed", String(state.soundOn));
  els.iconSoundOn.classList.toggle("hidden", !state.soundOn);
  els.iconSoundOff.classList.toggle("hidden", state.soundOn);
  if (!state.soundOn && "speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch (err) { /* ignore */ }
  }
  if (state.soundOn) SFX.click();
});

// Leaderboard modal
function openLeaderboardModal() {
  SFX.click();
  renderLeaderboard(els.modalLeaderboard);
  els.scoresModal.classList.remove("hidden");
}
function closeLeaderboardModal() {
  els.scoresModal.classList.add("hidden");
}

els.btnLeaderboardTop.addEventListener("click", openLeaderboardModal);
els.btnCloseModal.addEventListener("click", closeLeaderboardModal);
els.btnModalOk.addEventListener("click", closeLeaderboardModal);
els.modalBackdrop.addEventListener("click", closeLeaderboardModal);
els.btnClearScoresModal.addEventListener("click", clearHighScores);
els.btnClearScoresEnd.addEventListener("click", clearHighScores);

// Keyboard shortcuts during gameplay
document.addEventListener("keydown", (e) => {
  if (!els.scoresModal.classList.contains("hidden") && e.key === "Escape") {
    closeLeaderboardModal();
    return;
  }
  if (!screens.game.classList.contains("active")) return;

  const key = e.key.toLowerCase();
  if (state.phase === "verdict") {
    if (key === "s") handleVerdict(true);
    if (key === "a") handleVerdict(false);
    if (key === "h") useHint();
  } else if (state.phase === "story-dialogue" && e.key === " ") {
    e.preventDefault();
    if (state.scenePaused) playOrResumeScene();
    else pauseScene();
  } else if (state.phase === "story-dialogue" && e.key === "Enter") {
    skipScene();
  } else if (state.phase === "story-evidence" && key === "h") {
    useHint();
  } else if (state.phase === "story-quiz") {
    if (key === "1") handleQuizChoice(0);
    if (key === "2") handleQuizChoice(1);
    if (key === "3") handleQuizChoice(2);
    if (key === "h") useHint();
  } else if (state.phase === "clues" && key === "h") {
    useHint();
  } else if (state.phase === "explained" && e.key === "Enter") {
    nextCase();
  }
});

// Initialize counter on load
updateCharCounter();
