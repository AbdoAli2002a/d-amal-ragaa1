import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface TeacherPreferences {
  time: string;
  effort: string;
  studentLevel: string;
  subjectNature: string;
  classSize: string;
  additionalNotes?: string;
}

export async function getTeachingMethods(prefs: TeacherPreferences) {
  const prompt = `
    أنت خبير تربوي ومستشار في طرق التدريس الحديثة. 
    بناءً على المعطيات التالية للمعلم، اقترح 3-4 طرق تدريس مناسبة جداً مع شرح مفصل لكل منها:
    
    - الوقت المتاح: ${prefs.time}
    - المجهود الذي يرغب المعلم في بذله: ${prefs.effort}
    - مستوى الطلاب: ${prefs.studentLevel}
    - طبيعة المادة: ${prefs.subjectNature}
    - حجم الفصل: ${prefs.classSize}
    ${prefs.additionalNotes ? `- ملاحظات إضافية: ${prefs.additionalNotes}` : ""}

    لكل طريقة تدريس، يرجى ذكر:
    1. اسم الطريقة.
    2. لماذا هي مناسبة لهذه المعطيات؟
    3. خطوات التنفيذ العملية.
    4. نصيحة ذهبية لنجاح هذه الطريقة.

    اجعل الرد بصيغة Markdown منظمة وجميلة وباللغة العربية الفصحى.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating teaching methods:", error);
    throw new Error("فشل في الحصول على الاقتراحات. يرجى المحاولة مرة أخرى.");
  }
}
