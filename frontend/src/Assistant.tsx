import { useState } from "react";
import { classify } from "./ml/help";
export function Assistant({
  t,
}: {
  t: (a: string, b: string, c: string) => string;
}) {
  const [question, set] = useState("");
  const [id, answer] = useState<number>();
  const responses = [
    t(
      "Open Farmer, choose a centre, crop and date, then select a time and confirm the quantity.",
      "किसान में केंद्र, फसल, तारीख और समय चुनें और मात्रा की पुष्टि करें।",
      "ರೈತ ವಿಭಾಗದಲ್ಲಿ ಕೇಂದ್ರ, ಬೆಳೆ, ದಿನಾಂಕ ಮತ್ತು ಸಮಯ ಆಯ್ಕೆ ಮಾಡಿ ಪ್ರಮಾಣ ದೃಢೀಕರಿಸಿ.",
    ),
    t(
      "Open your ticket in Farmer. After check-in, it shows how many people are ahead and your estimated wait.",
      "किसान में टिकट खोलें। चेक-इन के बाद कतार और समय दिखेंगे।",
      "ರೈತ ವಿಭಾಗದಲ್ಲಿ ಟಿಕೆಟ್ ತೆರೆಯಿರಿ. ಚೆಕ್ ಇನ್ ನಂತರ ಸರದಿ ಮತ್ತು ಸಮಯ ಕಾಣುತ್ತದೆ.",
    ),
    t(
      "In Farmer, open Procurement & payments to check your recorded status and receipt.",
      "किसान में खरीद और भुगतान खोलें। वहाँ स्थिति और रसीद देखें।",
      "ರೈತ ವಿಭಾಗದಲ್ಲಿ ಖರೀದಿ ಮತ್ತು ಪಾವತಿ ತೆರೆಯಿರಿ. ಸ್ಥಿತಿ ಮತ್ತು ರಸೀದಿ ನೋಡಿ.",
    ),
    t(
      "Open a booked ticket and choose Reschedule or Cancel before check-in.",
      "चेक-इन से पहले टिकट खोलकर समय बदलें या रद्द करें।",
      "ಚೆಕ್ ಇನ್ ಮೊದಲು ಟಿಕೆಟ್ ತೆರೆದು ಸಮಯ ಬದಲಿಸಿ ಅಥವಾ ರದ್ದು ಮಾಡಿ.",
    ),
    t(
      "Choose Phone for OTP or Email for password sign-in. Confirm a new email from your inbox first.",
      "फ़ोन पर OTP या ईमेल और पासवर्ड चुनें। पहले नया ईमेल सत्यापित करें।",
      "ಫೋನ್ OTP ಅಥವಾ ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಆಯ್ಕೆ ಮಾಡಿ. ಹೊಸ ಇಮೇಲ್ ದೃಢೀಕರಿಸಿ.",
    ),
    t(
      "Check your farmer inbox. SMS also requires a verified phone and an enabled provider.",
      "किसान इनबॉक्स देखें। SMS के लिए सत्यापित फ़ोन और सक्रिय सेवा चाहिए।",
      "ರೈತ ಇನ್‌ಬಾಕ್ಸ್ ನೋಡಿ. SMS ಗೆ ದೃಢೀಕೃತ ಫೋನ್ ಮತ್ತು ಸಕ್ರಿಯ ಸೇವೆ ಅಗತ್ಯ.",
    ),
  ];
  return (
    <form
      className="card auth help"
      onSubmit={(e) => {
        e.preventDefault();
        answer(classify(question));
      }}
    >
      <small>
        {t(
          "Offline help · No account access",
          "ऑफ़लाइन मदद · खाता नहीं पढ़ता",
          "ಆಫ್‌ಲೈನ್ ಸಹಾಯ · ಖಾತೆ ಪ್ರವೇಶವಿಲ್ಲ",
        )}
      </small>
      <h2>{t("Ask KisanQ", "KisanQ से पूछें", "KisanQ ಕೇಳಿ")}</h2>
      <label>
        {t(
          "Ask about a visit or payment",
          "यात्रा या भुगतान पर सवाल",
          "ಭೇಟಿ ಅಥವಾ ಪಾವತಿ ಪ್ರಶ್ನೆ",
        )}
        <input
          required
          maxLength={120}
          value={question}
          onChange={(e) => {
            set(e.target.value);
            answer(undefined);
          }}
          placeholder={t(
            "How do I book a slot?",
            "स्लॉट बुक कैसे करें?",
            "ಸ್ಲಾಟ್ ಬುಕ್ ಹೇಗೆ?",
          )}
        />
      </label>
      <button className="btn">{t("Get help", "मदद लें", "ಸಹಾಯ ಪಡೆಯಿರಿ")}</button>
      {id !== undefined && (
        <p role="status">
          {responses[id] ??
            t(
              "Try booking, queue, payment, cancellation, login or SMS.",
              "बुकिंग, कतार, भुगतान, रद्द, लॉग इन या SMS पूछें।",
              "ಬುಕಿಂಗ್, ಸರದಿ, ಪಾವತಿ, ರದ್ದು, ಲಾಗಿನ್ ಅಥವಾ SMS ಕೇಳಿ.",
            )}
        </p>
      )}
    </form>
  );
}
