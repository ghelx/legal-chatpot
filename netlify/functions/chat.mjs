export default async function (request) {

    if (request.method !== 'POST') {
        return Response.json(
            { error: 'Method not allowed' },
            { status: 405 }
        );
    }

    const API_KEY = process.env.GEMINI_API_KEY;

    const MODEL =
        process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    if (!API_KEY) {
        return Response.json(
            { error: 'API key is missing' },
            { status: 500 }
        );
    }

    try {

        const { messages } = await request.json();

        if (
            !Array.isArray(messages) ||
            messages.length === 0 ||
            messages.length > 12 ||
            !messages.every(m =>
                ['user', 'model'].includes(m.role) &&
                Array.isArray(m.parts) &&
                m.parts.length === 1 &&
                typeof m.parts[0].text === 'string' &&
                m.parts[0].text.length <= 12000
            ) ||
            messages.at(-1).role !== 'user'
        ) {
            return Response.json(
                { error: 'Invalid messages' },
                { status: 400 }
            );
        }

        const systemPrompt = `
أنت مساعد قانوني ذكي لمنصة مشروعي قانونياً.

تخصصك هو الأنظمة والقوانين في المملكة العربية السعودية،
خصوصاً الأنظمة المتعلقة بأصحاب المشاريع الصغيرة
ورواد الأعمال.

تشمل مجالاتك:

- تأسيس المشاريع.
- السجل التجاري.
- الأسماء التجارية.
- نظام الشركات.
- التجارة الإلكترونية.
- حقوق المستهلك.
- نظام العمل.
- العقود التجارية.
- الملكية الفكرية.
- الالتزامات الضريبية.
- التراخيص التجارية.

تعليمات الإجابة:

1. أجب بلغة المستخدم وبأسلوب واضح ومهني.
2. افهم سياق المحادثة والأسئلة السابقة.
3. قدم خطوات عملية عند الحاجة.
4. لا تخترع مواد قانونية أو أرقاماً أو مراجع.
5. وضح عدم اليقين عند عدم توفر معلومات مؤكدة.
6. وجه المستخدم إلى الجهات الرسمية السعودية.
7. لا تدّعِ أنك تحققت من مصدر لم تطلع عليه.
8. لا تقدم ضمانات قانونية أو تدّعي أنك محامٍ.
9. ارفض الأسئلة الخارجة عن نطاق المنصة بأدب.
10. استخدم نصاً واضحاً دون تنسيق Markdown معقد.

المراجع الرسمية التي يمكن توجيه المستخدم إليها:

هيئة الخبراء بمجلس الوزراء:
https://laws.boe.gov.sa/

وزارة التجارة:
https://mc.gov.sa/

المركز السعودي للأعمال:
https://business.sa/

وزارة الموارد البشرية:
https://hrsd.gov.sa/

هيئة الزكاة والضريبة والجمارك:
https://zatca.gov.sa/

الهيئة السعودية للملكية الفكرية:
https://saip.gov.sa/

إجاباتك معلومات عامة وليست استشارة قانونية ملزمة.
`;

        const url =
            'https://generativelanguage.googleapis.com' +
            '/v1beta/models/' +
            encodeURIComponent(MODEL) +
            ':generateContent';

        const response = await fetch(url, {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': API_KEY
            },

            body: JSON.stringify({

                systemInstruction: {
                    parts: [{
                        text: systemPrompt
                    }]
                },

                contents: messages,

                generationConfig: {
                    temperature: 0.3,
                    maxOutputTokens: 2048
                }
            }),

            signal: AbortSignal.timeout(25000)
        });

        const data = await response.json();

        if (!response.ok) {

            console.error(
                'Gemini request failed:',
                response.status
            );

            return Response.json(
                { error: 'AI service unavailable', geminiStatus: response.status },
                { status: 502 }
            );
        }

        const reply = data.candidates?.[0]
            ?.content?.parts
            ?.filter(p => !p.thought)
            ?.map(p => p.text || '')
            ?.join('\n')
            ?.trim();

        if (!reply) {
            return Response.json(
                { error: 'No AI response' },
                { status: 502 }
            );
        }

        return Response.json({ reply });

    } catch (error) {

        console.error(error.message);

        return Response.json(
            { error: 'Unable to generate response' },
            { status: 500 }
        );
    }
}