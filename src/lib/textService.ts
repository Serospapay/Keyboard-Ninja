import { Language } from './keyboardLayout';

const QUOTABLE_API_URL = 'https://api.quotable.io/random';

const UKRAINIAN_TEXTS = [
    "З'їж ще цих м'яких французьких булок, та випий чаю. Жебракують філософи при ґанку церкви в Гадячі, ще й шатро їхнє знаємо.",
    "Реве та стогне Дніпр широкий, сердитий вітер завива, додолу верби гне високі, горами хвилю підійма.",
    "Борітеся – поборете! Вам Бог помагає! За вас правда, за вас слава і воля святая!",
    "Світає, край неба палає, соловейко в темнім гаї сонце зустрічає. Тихесенько вітер віє, степи, лани мріють.",
    "Наша дума, наша пісня не вмре, не загине... От де, люде, наша слава, слава України!",
    "Любіть Україну, як сонце, любіть, як вітер, і трави, і води… В годину щасливу і в радості мить, любіть у годину негоди.",
    "В своїй хаті своя й правда, і сила, і воля. Нема на світі України, немає другого Дніпра.",
    "Заповіт: Як умру, то поховайте мене на могилі серед степу широкого на Вкраїні милій.",
    "І чужому научайтесь, й свого не цурайтесь. Бо хто матір забуває, того Бог карає.",
    "Страшні слова, коли вони мовчать, коли вони зненацька причаїлись, коли не знаєш, з чого їх почать, бо всі слова вже були чиїмись."
];

const ENGLISH_FALLBACKS = [
    "The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs.",
    "Programming is the art of telling another human what one wants the computer to do.",
    "Clean code always looks like it was written by someone who cares.",
    "Simplicity is the soul of efficiency.",
    "Make it work, make it right, make it fast.",
    "First, solve the problem. Then, write the code.",
    "Experience is the name everyone gives to their mistakes.",
    "Java is to JavaScript what car is to Carpet.",
    "Knowledge is power.",
    "Code is like humor. When you have to explain it, it’s bad."
];

export const fetchText = async (language: Language): Promise<string> => {
    if (language === 'en') {
        try {
            const response = await fetch(QUOTABLE_API_URL);
            if (!response.ok) throw new Error('API Error');
            const data = await response.json();
            // Clean up quotes that might have weird characters
            return data.content.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
        } catch (error) {
            console.warn('Failed to fetch quote, using fallback', error);
            return ENGLISH_FALLBACKS[Math.floor(Math.random() * ENGLISH_FALLBACKS.length)];
        }
    } else {
        // Ukrainian (Local only for now)
        return UKRAINIAN_TEXTS[Math.floor(Math.random() * UKRAINIAN_TEXTS.length)];
    }
};
