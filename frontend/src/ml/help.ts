// Lazy 1-nearest-neighbour classifier on character trigram sets.
const examples = [
  [
    "book a slot",
    "reserve a visit",
    "slot booking",
    "स्लॉट बुक करें",
    "समय बुक",
    "ಸ್ಲಾಟ್ ಬುಕ್ ಮಾಡಿ",
    "ಸಮಯ ಕಾಯ್ದಿರಿಸಿ",
  ],
  [
    "queue position",
    "waiting time",
    "check my queue",
    "कतार में स्थान",
    "कितना इंतजार",
    "ಸರದಿ ಸ್ಥಾನ",
    "ಕಾಯುವ ಸಮಯ",
  ],
  [
    "payment status",
    "money received",
    "check payment",
    "भुगतान की स्थिति",
    "पैसे कब",
    "ಪಾವತಿ ಸ್ಥಿತಿ",
    "ಹಣ ಯಾವಾಗ",
  ],
  [
    "cancel booking",
    "reschedule my visit",
    "change slot",
    "बुकिंग रद्द",
    "समय बदलें",
    "ಬುಕಿಂಗ್ ರದ್ದು",
    "ಸಮಯ ಬದಲಿಸಿ",
  ],
  [
    "email login",
    "sign in",
    "phone otp",
    "लॉग इन",
    "ईमेल प्रवेश",
    "ಲಾಗಿನ್ ಮಾಡಿ",
    "ಇಮೇಲ್ ಪ್ರವೇಶ",
  ],
  [
    "sms alerts",
    "notifications",
    "message alerts",
    "एसएमएस सूचना",
    "संदेश",
    "ಸಂದೇಶ",
    "ಅಧಿಸೂಚನೆ",
  ],
];
function grams(text: string) {
  const s = text
    .normalize()
    .toLowerCase()
    .replace(/[^\p{L}\p{M} ]/gu, "")
    .trim();
  return new Set(
    Array.from({ length: s.length - 2 }, (_, i) => s.slice(i, i + 3)),
  );
}
const training = examples.flatMap((row, id) =>
  row.map((s) => ({ id, x: grams(s) })),
);
export function classify(text: string) {
  const q = grams(text);
  let best = 0.32,
    result = -1;
  for (const { id, x } of training) {
    const similarity =
      (2 * [...q].filter((g) => x.has(g)).length) / (q.size + x.size);
    if (similarity > best) {
      best = similarity;
      result = id;
    }
  }
  return result;
}
