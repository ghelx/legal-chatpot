const $ = (selector) => document.querySelector(selector);

// ========================================
// WEBSITE NAVIGATION
// ========================================

const pages = [
    ['home', 'الرئيسية'],
    ['guide', 'دليل التأسيس'],
    ['rights', 'الحقوق والواجبات'],
    ['problems', 'المشكلات الشائعة'],
    ['assistant', 'المساعد الذكي'],
    ['about', 'عن المنصة']
];

$('#nav').innerHTML = pages.map(([id, name]) =>
    `<a href="#${id}">${name}</a>`
).join('');

function route() {
    let id = location.hash.slice(1);

    if (!pages.some(p => p[0] === id)) {
        id = 'home';
    }

    document.querySelectorAll('.page').forEach(page => {
        page.hidden = page.id !== id;
    });

    document.querySelectorAll('nav a').forEach(a => {
        const active = a.hash === '#' + id;

        a.classList.toggle('active', active);

        if (active) {
            a.setAttribute('aria-current', 'page');
        } else {
            a.removeAttribute('aria-current');
        }
    });

    window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);

route();

// ========================================
// LOCAL STORAGE
// ========================================

function read(key, fallback) {
    try {
        const value = localStorage.getItem(key);

        return value === null
            ? fallback
            : JSON.parse(value);

    } catch (error) {
        return fallback;
    }
}

function save(key, value) {
    try {
        localStorage.setItem(
            key,
            JSON.stringify(value)
        );
    } catch (error) {
        console.error(error);
    }
}

// ========================================
// DARK MODE
// ========================================

document.body.classList.toggle(
    'dark',
    read('legal-theme', false)
);

$('#theme').onclick = function () {

    const darkMode =
        document.body.classList.toggle('dark');

    save('legal-theme', darkMode);
};

// ========================================
// HOMEPAGE SERVICES
// ========================================

const serviceDescriptions = [
    'خطوات منظمة لتأسيس مشروعك',
    'تعرف على حقوقك والتزاماتك',
    'إرشادات للتعامل مع المواقف الشائعة',
    'اطرح أسئلتك على المساعد القانوني الذكي'
];

$('#services').innerHTML = pages.slice(1, 5)
    .map(([id, name], i) => `
        <a class="panel service" href="#${id}">
            <b>0${i + 1} /</b>
            <h2>${name}</h2>
            <p>${serviceDescriptions[i]}</p>
            <span>استكشف ←</span>
        </a>
    `).join('');

// ========================================
// BUSINESS CATEGORIES
// ========================================

const groups = {

    'طعام وضيافة': [
        'عربة طعام (فود ترك)',
        'مطعم أو مقهى صغير',
        'أسر منتجة (طبخ، حلويات، منتجات منزلية)'
    ],

    'تجارة': [
        'متجر إلكتروني'
    ],

    'خدمات': [
        'خدمات منزلية (نظافة، صيانة، تجميل متنقل...)',
        'عمل حر (تصميم، برمجة، كتابة، تدريس...)'
    ],

    'إبداع وإنتاج': [
        'استديو صغير (تصوير، إنتاج مرئي ومسموع)',
        'ورشة حرف يدوية أو تفصيل وخياطة'
    ]
};

const types = Object.values(groups).flat();

$('#types').innerHTML = Object.entries(groups)
    .map(([name, items]) => `
        <div class="group">

            <h3>${name}</h3>

            <div class="chips">

                ${items.map(type => `
                    <button
                        type="button"
                        data-type="${types.indexOf(type)}"
                    >
                        ${type}
                    </button>
                `).join('')}

            </div>

        </div>
    `).join('');

// ========================================
// ESTABLISHMENT REQUIREMENTS
// ========================================

const specific = [

    'تحقق من اشتراطات ترخيص عربة الطعام وموقعها',

    'تحقق من اشتراطات البلدية والسلامة للمطعم أو المقهى',

    'تحقق من متطلبات الأسر المنتجة وسلامة الغذاء',

    'تحقق من متطلبات التجارة الإلكترونية وسياسة الاسترجاع',

    'تحقق من تراخيص الخدمة والاشتراطات المهنية',

    'تحقق من أهلية وثيقة العمل الحر أو الترخيص المناسب',

    'تحقق من التراخيص الإعلامية والمهنية المناسبة',

    'تحقق من اشتراطات الورشة والموقع والسلامة'
];

// ========================================
// ESTABLISHMENT CHECKLIST
// ========================================

function showSteps(index) {

    const steps = [

        'حدد النشاط والشكل القانوني المناسب',

        'تحقق من متطلبات التسجيل والاسم التجاري',

        specific[index],

        'تحقق من الالتزامات الضريبية والمالية حسب نشاطك',

        'نظم العقود والفواتير والسجلات'
    ];

    const key = 'legal-progress-' + index;

    let done = read(key, []);

    if (!Array.isArray(done)) {
        done = [];
    }

    document.querySelectorAll('[data-type]')
        .forEach(button => {

            button.classList.toggle(
                'active',
                Number(button.dataset.type) === index
            );
        });

    $('#steps').innerHTML = `
        <div class="panel">

            <h2>${types[index]}</h2>

            <p>
                قائمة استرشادية أولية؛ تحقق من المتطلبات
                الرسمية قبل البدء.
            </p>

            <p id="count"></p>

            <div class="progress">
                <div id="bar"></div>
            </div>

            ${steps.map((step, number) => `
                <label class="step">

                    <input
                        type="checkbox"
                        data-step="${number}"
                        ${done.includes(number) ? 'checked' : ''}
                    >

                    ${step}

                </label>
            `).join('')}

            <p>
                <a
                    href="https://business.sa/"
                    target="_blank"
                    rel="noopener"
                >
                    راجع المركز السعودي للأعمال ←
                </a>
            </p>

        </div>
    `;

    function updateProgress() {

        $('#count').textContent =
            `تم إنجاز ${done.length} من ${steps.length}`;

        $('#bar').style.width =
            (done.length / steps.length * 100) + '%';
    }

    updateProgress();

    document.querySelectorAll('[data-step]')
        .forEach(checkbox => {

            checkbox.onchange = function () {

                done = Array.from(
                    document.querySelectorAll(
                        '[data-step]:checked'
                    )
                ).map(item => Number(item.dataset.step));

                save(key, done);

                updateProgress();
            };
        });
}

document.querySelectorAll('[data-type]')
    .forEach(button => {

        button.onclick = function () {

            showSteps(
                Number(button.dataset.type)
            );
        };
    });

// ========================================
// LEGAL RIGHTS
// ========================================

const rights = [

    [
        'حجز الاسم التجاري وضوابط تكوينه',

        'حق حجز اسم تجاري مؤقتاً بأولوية التقديم، وفق الضوابط النظامية.',

        'نظام الأسماء التجارية الجديد (المواد 3 إلى 6)'
    ],

    [
        'الحماية النظامية للاسم التجاري والتصرف فيه',

        'حظر استعمال الغير للاسم التجاري المقيد، وحق المطالبة بوقف الاستعمال والتعويض عن الضرر وفق النظام.',

        'نظام الأسماء التجارية الجديد (المواد 8 إلى 10 و14)'
    ],

    [
        'التظلم من قرارات السجل التجاري',

        'حق التظلم أمام المحكمة المختصة من القرارات أو العقوبات الصادرة وفق النظام خلال 30 يوماً من تاريخ الإبلاغ بالقرار.',

        'نظام السجل التجاري الجديد (المادة 25)'
    ],

    [
        'إجراءات تقديم الطلب',

        'البت في طلب القيد المستوفي للبيانات، وتصحيح النقص أو الخطأ، وتسبيب الرفض والتظلم وفق الإجراءات النظامية.',

        'نظام السجل التجاري الجديد (المادة 7)'
    ],

    [
        'حقوق الشركاء والمساهمين وتنظيم العلاقة بينهم',

        'نصيب الشريك في الربح والخسارة، والمشاركة في المداولات والتصويت والاطلاع على وثائق الشركة وفق النظام.',

        'نظام الشركات'
    ],

    [
        'حرية التسعير والحماية من الممارسات الاحتكارية',

        'حرية التسعير وفق قواعد السوق والمنافسة الحرة، والحماية من الاتفاقات المخلة بالمنافسة أو إساءة استغلال الوضع المهيمن.',

        'نظام المنافسة (المواد 4 إلى 6)'
    ]
];

// ========================================
// LEGAL DUTIES
// ========================================

const duties = [

    [
        'التسجيل والتراخيص',

        'التحقق من التسجيل والتراخيص المطلوبة للنشاط وتحديث البيانات.',

        'وزارة التجارة'
    ],

    [
        'الالتزامات المالية والضريبية',

        'التحقق من الالتزامات المنطبقة على المنشأة ومواعيدها.',

        'هيئة الزكاة والضريبة والجمارك'
    ],

    [
        'حقوق المستهلك',

        'توضيح الأسعار والشروط وسياسة الاسترجاع والالتزام بالأنظمة ذات الصلة.',

        'وزارة التجارة'
    ],

    [
        'حقوق العاملين',

        'تنظيم عقود العمل والأجور والالتزامات وفق الأنظمة ذات الصلة.',

        'وزارة الموارد البشرية'
    ]
];

// ========================================
// DISPLAY RIGHTS AND DUTIES
// ========================================

function showRights(tab) {

    document.querySelectorAll('[data-tab]')
        .forEach(button => {

            button.classList.toggle(
                'active',
                button.dataset.tab === tab
            );
        });

    const selectedData =
        tab === 'rights' ? rights : duties;

    $('#rightsList').innerHTML = selectedData
        .map(([title, body, reference], index) => `
            <article class="legal-card">

                <span class="number">
                    ${index + 1}
                </span>

                <div>

                    <h3>${title}</h3>

                    <p>${body}</p>

                    <span class="reference">
                        المرجع: ${reference}
                    </span>

                </div>

            </article>
        `).join('');
}

document.querySelectorAll('[data-tab]')
    .forEach(button => {

        button.onclick = function () {

            showRights(button.dataset.tab);
        };
    });

showRights('rights');

// ========================================
// COMMON LEGAL PROBLEMS
// ========================================

const issues = [

    [
        'إشعار بمخالفة من جهة رقابية',

        'مثل عدم إصدار فاتورة أو ممارسة نشاط غير مطابق للسجل.',

        [
            'راجع الإشعار وحدد سبب المخالفة والمهلة.',
            'اجمع المستندات وصحح المخالفة إن أمكن.',
            'تحقق من إجراءات الاعتراض لدى الجهة المختصة.'
        ],

        'الجهة الرقابية المختصة'
    ],

    [
        'تأخر المورد في التسليم',

        'المورد لم يسلم البضاعة أو الخدمة في الموعد المتفق عليه.',

        [
            'راجع العقد والموعد المتفق عليه.',
            'وثق التأخير وتواصل مع المورد كتابياً.',
            'راجع خيارات التسوية أو المطالبة وفق العقد.'
        ],

        'الجهة المختصة'
    ],

    [
        'عميل لم يسدد المستحقات',

        'فاتورة مستحقة تأخر سدادها.',

        [
            'اجمع العقد والفواتير وإثبات التسليم.',
            'أرسل مطالبة مكتوبة بالسداد.',
            'تحقق من إجراءات التسوية والمطالبة النظامية.'
        ],

        'وزارة العدل'
    ],

    [
        'شكوى عميل أو طلب استرجاع',

        'عميل يريد إرجاع منتج أو يشتكي من خدمة.',

        [
            'راجع تفاصيل الشكوى وسياسة الاسترجاع.',
            'تحقق من حقوق المستهلك المنطبقة.',
            'وثق الحل والتواصل مع العميل.'
        ],

        'وزارة التجارة'
    ],

    [
        'تأخر الإقرار الضريبي أو السداد',

        'فاتك موعد تقديم الإقرار أو سداد المستحق.',

        [
            'قدم الإقرار وسدد المستحق في أقرب وقت.',
            'راجع إشعار الهيئة لمعرفة سبب الغرامة وطريقة حسابها.',
            'قدم تظلماً إذا كانت الغرامة غير صحيحة.',
            'استعن بمحاسب قانوني لتصحيح الإقرارات السابقة.'
        ],

        'هيئة الزكاة والضريبة والجمارك'
    ],

    [
        'تقليد اسمك أو علامتك التجارية',

        'منافس يستخدم اسماً أو شعاراً مشابهاً لك.',

        [
            'تحقق من إجراءات تسجيل العلامة التجارية وحمايتها.',
            'وثق التقليد بصور وروابط وتواريخ.',
            'استشر مختصاً بشأن إرسال إنذار رسمي.',
            'قدم شكوى لدى الجهة المختصة عند الحاجة.'
        ],

        'الهيئة السعودية للملكية الفكرية'
    ],

    [
        'خلاف مع موظف',

        'نزاع حول الأجر أو إنهاء العقد أو مستحقات نهاية الخدمة.',

        [
            'راجع عقد العمل وسجلات الأجور.',
            'وثق تفاصيل الخلاف وحاول التسوية.',
            'تحقق من الإجراءات لدى الجهة المختصة.'
        ],

        'وزارة الموارد البشرية'
    ]
];

// ========================================
// DISPLAY COMMON PROBLEMS
// ========================================

$('#issues').innerHTML = issues.map(
    ([title, description, steps, reference]) => `

        <details>

            <summary>

                <span>

                    ${title}

                    <small>
                        ${description}
                    </small>

                </span>

            </summary>

            <h3>ماذا تفعل؟</h3>

            <ol>

                ${steps.map(step => `
                    <li>${step}</li>
                `).join('')}

            </ol>

            <span class="reference">
                الجهة المختصة: ${reference}
            </span>

        </details>

    `
).join('');

// ========================================
// REAL AI LEGAL ASSISTANT
// GEMINI API INTEGRATION
// ========================================

const API_URL = '/.netlify/functions/chat';

let conversation = [];

let isLoading = false;

// ========================================
// DISPLAY CHAT MESSAGES
// ========================================

function message(text, user = false) {

    const messageElement =
        document.createElement('div');

    messageElement.className =
        user ? 'message user' : 'message';

    messageElement.textContent = text;

    $('#messages').appendChild(messageElement);

    $('#messages').scrollTop =
        $('#messages').scrollHeight;

    return messageElement;
}

// ========================================
// RESET CHAT
// ========================================

function resetChat() {

    if (isLoading) {
        return;
    }

    conversation = [];

    $('#messages').innerHTML = '';

    message(
        'مرحباً بك في مشروعي قانونياً!\n\n' +
        'أنا مساعدك القانوني الذكي، يمكنني مساعدتك في فهم الأنظمة السعودية المتعلقة بالمشاريع وريادة الأعمال.\n\n' +
        'كيف يمكنني مساعدتك اليوم؟'
    );
}

resetChat();

$('#reset').onclick = resetChat;

// ========================================
// SUGGESTED QUESTIONS
// ========================================

const suggestions = [

    'كيف أبدأ مشروعي قانونياً؟',

    'كيف أحمي علامتي التجارية؟',

    'ما حقوقي كصاحب مشروع؟',

    'ما شروط فتح متجر إلكتروني؟'
];

$('#suggestions').innerHTML = suggestions
    .map(question => `

        <button type="button">
            ${question}
        </button>

    `).join('');

// ========================================
// ENABLE OR DISABLE CHAT INPUT
// ========================================

function setLoading(status) {

    isLoading = status;

    $('#question').disabled = status;

    $('#reset').disabled = status;

    const sendButton = $('#chatForm button');

    sendButton.disabled = status;

    sendButton.textContent =
        status ? 'جارٍ الإرسال...' : 'إرسال';

    document.querySelectorAll(
        '#suggestions button'
    ).forEach(button => {

        button.disabled = status;
    });
}

// ========================================
// SEND QUESTION TO GEMINI AI
// ========================================

async function answer(question) {

    question = question.trim();

    if (!question || isLoading) {
        return;
    }

    setLoading(true);

    message(question, true);

    conversation.push({

        role: 'user',

        parts: [
            {
                text: question
            }
        ]
    });

    const loadingMessage = message(
        'جارٍ تحليل سؤالك وإعداد الإجابة...'
    );

    try {

        // Keep recent messages for conversation context.

        const recentMessages =
            conversation.slice(-11);

        const response = await fetch(API_URL, {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                messages: recentMessages
            })
        });

        // Check whether the server is available.

        if (!response.ok) {

            throw new Error(
                'Server error: ' + response.status
            );
        }

        const data = await response.json();

        if (
            typeof data.reply !== 'string' ||
            !data.reply.trim()
        ) {

            throw new Error(
                'No response received from AI'
            );
        }

        const reply = data.reply.trim();

        loadingMessage.remove();

        // Display the actual AI-generated answer.

        message(reply);

        // Save the answer for follow-up questions.

        conversation.push({

            role: 'model',

            parts: [
                {
                    text: reply
                }
            ]
        });

    } catch (error) {

        loadingMessage.remove();

        // Remove the failed question from AI history.

        conversation.pop();

        message(
            'عذراً، تعذر الاتصال بالمساعد الذكي حالياً. ' +
            'يرجى المحاولة مرة أخرى.'
        );

        console.error(
            'AI connection error:',
            error
        );

    } finally {

        setLoading(false);

        $('#question').focus();
    }
}

// ========================================
// SUGGESTED QUESTION EVENTS
// ========================================

$('#suggestions').addEventListener(
    'click',
    function (event) {

        const button =
            event.target.closest('button');

        if (!button || isLoading) {
            return;
        }

        answer(
            button.textContent.trim()
        );
    }
);

// ========================================
// CHAT FORM SUBMISSION
// ========================================

$('#chatForm').addEventListener(
    'submit',
    function (event) {

        event.preventDefault();

        if (isLoading) {
            return;
        }

        const question =
            $('#question').value.trim();

        if (!question) {
            return;
        }

        $('#question').value = '';

        answer(question);
    }
);

// ========================================
// END OF JAVASCRIPT
// ========================================