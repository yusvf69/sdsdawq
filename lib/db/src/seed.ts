import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL not set");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

function id(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

async function main() {
  console.log("Seeding IEP database...");

  // TOPICS
  const topics = [
    { id: "topic_quran", title: "Quran Studies", titleAr: "علوم القرآن", description: "Explore the meanings, tafsir, and sciences of the Holy Quran", descriptionAr: "استكشف معاني وتفسير وعلوم القرآن الكريم", icon: "book-open", color: "#2D6B5E", difficulty: "beginner", contentCount: 12 },
    { id: "topic_fiqh", title: "Islamic Jurisprudence", titleAr: "الفقه الإسلامي", description: "Learn Islamic law and its practical applications in daily life", descriptionAr: "تعلم الفقه الإسلامي وتطبيقاته في الحياة اليومية", icon: "scale", color: "#1F7A6E", difficulty: "intermediate", contentCount: 10 },
    { id: "topic_seerah", title: "Prophetic Biography", titleAr: "السيرة النبوية", description: "The life and teachings of Prophet Muhammad (peace be upon him)", descriptionAr: "حياة وتعاليم النبي محمد صلى الله عليه وسلم", icon: "star", color: "#B5863A", difficulty: "beginner", contentCount: 15 },
    { id: "topic_aqeedah", title: "Islamic Theology", titleAr: "العقيدة الإسلامية", description: "Foundations of Islamic belief and the pillars of faith", descriptionAr: "أسس العقيدة الإسلامية وأركان الإيمان", icon: "heart", color: "#7A4E2D", difficulty: "intermediate", contentCount: 8 },
    { id: "topic_hadith", title: "Hadith Sciences", titleAr: "علوم الحديث", description: "Authentic sayings and traditions of the Prophet (PBUH)", descriptionAr: "أحاديث وسنن النبي الكريم صلى الله عليه وسلم", icon: "scroll", color: "#2D5F6B", difficulty: "advanced", contentCount: 11 },
    { id: "topic_history", title: "Islamic History", titleAr: "التاريخ الإسلامي", description: "The rich tapestry of Islamic civilization from its dawn to today", descriptionAr: "الحضارة الإسلامية من فجرها حتى يومنا هذا", icon: "clock", color: "#5A2D6B", difficulty: "beginner", contentCount: 9 },
  ];

  await db.delete(schema.topicsTable);
  await db.insert(schema.topicsTable).values(topics);
  console.log("✓ Topics");

  // STORIES
  const stories = [
    {
      id: "story_hijra", title: "The Blessed Migration", titleAr: "الهجرة المباركة",
      topicId: "topic_seerah", topicTitle: "Prophetic Biography",
      difficulty: "beginner", readTimeMin: 8,
      content: `The Hijra — the migration of Prophet Muhammad (peace be upon him) from Mecca to Medina — marks one of the most transformative moments in Islamic history. In 622 CE, facing increasing persecution from the Quraysh, the Prophet received divine permission to migrate.\n\nThe journey itself was fraught with danger. The Quraysh had placed a bounty on the Prophet's head. Yet, guided by divine protection and accompanied by his closest companion Abu Bakr Al-Siddiq, the Prophet set out under cover of night.\n\nThey took refuge in the Cave of Thawr for three days. When their pursuers came close, a spider had spun a web across the cave entrance and a pigeon had nested there — signs that led the searchers to conclude no one could have entered recently.\n\nThe Prophet arrived in Medina on the 12th of Rabi' al-Awwal, welcomed with overwhelming joy by the Ansar — the "helpers" of Medina. Children sang "Tala'a al-Badr Alayna" — "The full moon has risen upon us."\n\nThis event was so significant that the Islamic calendar begins from the year of the Hijra. It marks not just a physical journey, but the birth of the Muslim community (Ummah) as a united, practicing body.`,
      contentAr: `الهجرة النبوية الشريفة من مكة المكرمة إلى المدينة المنورة تمثل واحدة من أعظم اللحظات في التاريخ الإسلامي. في عام 622م، وبعد أن اشتد الأذى من قريش، أذن الله تعالى لنبيه الكريم بالهجرة.\n\nكانت الرحلة محفوفة بالمخاطر، إذ وضعت قريش مكافأة لمن يأتي بالنبي حياً أو ميتاً. لكن بحفظ الله ورفقة صاحبه الصديق أبي بكر رضي الله عنه، خرج النبي صلى الله عليه وسلم في جنح الليل.\n\nلجأا إلى غار ثور ثلاثة أيام، فنسج العنكبوت بيته على باب الغار وعشّش الحمام عنده، فلما رأى المشركون ذلك أيقنوا أنه لم يدخله أحد.\n\nوصل النبي إلى المدينة في الثاني عشر من ربيع الأول، فاستقبله الأنصار بفرحة عارمة يرددون: "طلع البدر علينا".`,
      excerpt: "The story of the Prophet's blessed migration from Mecca to Medina — a journey that shaped Islamic civilization.", xpReward: 60, imageUrl: null,
    },
    {
      id: "story_badr", title: "The Battle of Badr", titleAr: "غزوة بدر الكبرى",
      topicId: "topic_seerah", topicTitle: "Prophetic Biography",
      difficulty: "beginner", readTimeMin: 10,
      content: `The Battle of Badr, fought on the 17th of Ramadan, 2 AH (624 CE), was the first major military engagement between the early Muslim community and the Quraysh of Mecca. It was a defining moment that demonstrated divine support for the believers.\n\nThe Muslim army numbered only 313 fighters, while the Quraysh fielded nearly 1,000 well-equipped soldiers. Despite the overwhelming odds, the Muslims achieved a decisive victory. The Quran refers to this battle in Surah Al-Anfal, reminding believers that the angels fought alongside them.\n\nAmong those captured was Abu Jahl, one of the fiercest enemies of Islam. Seventy Quraysh leaders were killed, and seventy were captured. The victory established the Muslim community's position in Arabia and gave the believers confidence in divine promise.\n\nThe Prophet (PBUH) wept with gratitude after the battle, saying: "O Allah! If this band perishes, You will be worshipped no more on earth." This battle is called the Furqan — the criterion between truth and falsehood.`,
      contentAr: `غزوة بدر الكبرى في السابع عشر من رمضان في السنة الثانية للهجرة، كانت أول معركة كبرى بين المسلمين وقريش. عدد المسلمين 313 مقاتلاً في مواجهة قرابة الألف من المشركين المسلحين. لكن بنصر الله انتصر المسلمون نصراً مبيناً، وقد ذكرها القرآن الكريم في سورة الأنفال.`,
      excerpt: "The first major battle of Islam — 313 believers against 1,000, with angels fighting alongside the faithful.", xpReward: 70, imageUrl: null,
    },
    {
      id: "story_salah", title: "The Gift of Prayer", titleAr: "هبة الصلاة",
      topicId: "topic_fiqh", topicTitle: "Islamic Jurisprudence",
      difficulty: "beginner", readTimeMin: 6,
      content: `Among the Five Pillars of Islam, Salah — the daily prayer — holds a unique position. Unlike Zakat, Sawm, or Hajj, the obligation of Salah was not revealed through Jibreel but was received directly by the Prophet (PBUH) during the miraculous Night Journey (Al-Isra wal-Miraj).\n\nThe original command was for fifty prayers daily. As the Prophet descended through the heavens, Prophet Musa (Moses) urged him to return and ask for a reduction. This continued until the prayers were reduced to five — yet carrying the reward of fifty.\n\nThe five daily prayers are Fajr (dawn), Dhuhr (midday), Asr (afternoon), Maghrib (sunset), and Isha (night). Each prayer consists of specific units (raka'at) with prescribed recitations and movements.\n\nThe Prophet (PBUH) said: "The first thing a person will be questioned about on the Day of Judgment is the prayer. If it is sound, then the rest of his deeds will be sound." Prayer is not merely ritual — it is a direct conversation between the servant and the Creator, five times every day.`,
      contentAr: `الصلاة من أركان الإسلام الخمسة لها مكانة فريدة، فهي لم تُفرض عبر جبريل بل أُهديت للنبي صلى الله عليه وسلم مباشرة في رحلة الإسراء والمعراج. فرضت خمسون صلاة ثم خُففت إلى خمس بثواب الخمسين. الصلوات الخمس: الفجر والظهر والعصر والمغرب والعشاء.`,
      excerpt: "How the five daily prayers became an obligation — the divine gift received during the Night Journey to the heavens.", xpReward: 50, imageUrl: null,
    },
    {
      id: "story_quran_revelation", title: "The First Revelation", titleAr: "أول وحي",
      topicId: "topic_quran", topicTitle: "Quran Studies",
      difficulty: "beginner", readTimeMin: 7,
      content: `In the year 610 CE, in the Cave of Hira near Mecca, a 40-year-old man named Muhammad received the first words of divine revelation. The Angel Jibreel (Gabriel) appeared and commanded: "Read!" (Iqra!).\n\nThe Prophet replied trembling: "I cannot read." The angel embraced him tightly three times, then revealed the first verses of what would become the Quran: "Read in the name of your Lord who created — Created man from a clinging substance. Read, and your Lord is the most Generous — Who taught by the pen — Taught man that which he knew not." (Al-Alaq 1-5)\n\nThe Prophet returned home trembling and asked his wife Khadijah to cover him. She comforted him and took him to her cousin Waraqah ibn Nawfal, a Christian scholar, who recognized the description of the revelation as the same that came to Moses.\n\nThis moment began a 23-year period of revelation that produced the Quran — a book that 1.8 billion Muslims regard as the direct word of God, perfectly preserved to this day.`,
      contentAr: `في عام 610م في غار حراء نزل الوحي على النبي محمد صلى الله عليه وسلم وعمره أربعون عاماً. جاءه جبريل عليه السلام وقال: "اقرأ". فقال: "ما أنا بقارئ". فغطّه جبريل ثلاث مرات ثم أنزل عليه أول آيات من سورة العلق.`,
      excerpt: "The night Muhammad received the first words of the Quran in Cave Hira — the beginning of a 23-year divine revelation.", xpReward: 55, imageUrl: null,
    },
    {
      id: "story_pillars", title: "The Five Pillars of Islam", titleAr: "أركان الإسلام الخمسة",
      topicId: "topic_aqeedah", topicTitle: "Islamic Theology",
      difficulty: "beginner", readTimeMin: 9,
      content: `Islam is built upon five pillars, as the Prophet Muhammad (peace be upon him) declared: "Islam is built on five things: testifying that there is no god but Allah and that Muhammad is His messenger; establishing the prayer; paying zakat; making pilgrimage to the House; and fasting Ramadan." (Bukhari and Muslim)\n\n1. SHAHADA — The Declaration of Faith: "Ash-hadu an la ilaha ill-Allah, wa ash-hadu anna Muhammadan rasul-Allah" (I bear witness that there is no god but Allah, and I bear witness that Muhammad is the Messenger of Allah). This is the door through which one enters Islam.\n\n2. SALAH — The Prayer: Five daily prayers that connect the believer to Allah throughout the day.\n\n3. ZAKAT — Purifying Alms: An annual 2.5% wealth tax on savings above the nisab (minimum threshold), distributed to the poor and needy.\n\n4. SAWM — Fasting: Abstaining from food, drink, and intimate relations from Fajr to Maghrib throughout the month of Ramadan.\n\n5. HAJJ — Pilgrimage: A once-in-a-lifetime journey to Mecca for those who are able, reenacting the actions of Ibrahim and his family.`,
      contentAr: `الإسلام مبني على خمسة أركان كما أخبر النبي صلى الله عليه وسلم: الشهادتان، وإقام الصلاة، وإيتاء الزكاة، وحج البيت، وصوم رمضان. هذه الأركان الخمسة هي أساس حياة المسلم وعبادته لربه.`,
      excerpt: "A comprehensive journey through the Five Pillars of Islam — the foundations that every Muslim's life is built upon.", xpReward: 65, imageUrl: null,
    },
  ];

  await db.delete(schema.storiesTable);
  await db.insert(schema.storiesTable).values(stories);
  console.log("✓ Stories");

  // QUIZZES
  const quizId1 = "quiz_seerah_basics";
  const quizId2 = "quiz_pillars";
  const quizId3 = "quiz_quran_basics";

  const quizzes = [
    { id: quizId1, title: "Prophetic Biography Basics", titleAr: "أساسيات السيرة النبوية", topicId: "topic_seerah", topicTitle: "Prophetic Biography", difficulty: "beginner", questionCount: 5, timeMinutes: 8, xpReward: 100 },
    { id: quizId2, title: "Pillars of Islam", titleAr: "أركان الإسلام", topicId: "topic_aqeedah", topicTitle: "Islamic Theology", difficulty: "beginner", questionCount: 5, timeMinutes: 6, xpReward: 80 },
    { id: quizId3, title: "Introduction to the Quran", titleAr: "مقدمة في القرآن الكريم", topicId: "topic_quran", topicTitle: "Quran Studies", difficulty: "beginner", questionCount: 5, timeMinutes: 7, xpReward: 90 },
  ];

  const questions = [
    // Quiz 1
    { id: id("q"), quizId: quizId1, question: "In which city was Prophet Muhammad (PBUH) born?", questionAr: "في أي مدينة وُلد النبي محمد صلى الله عليه وسلم؟", type: "mcq", options: JSON.stringify(["Medina", "Mecca", "Jerusalem", "Taif"]), correctIndex: 1, explanation: "The Prophet was born in Mecca in 570 CE.", orderIndex: 0 },
    { id: id("q"), quizId: quizId1, question: "Who was the Prophet's first wife?", questionAr: "من كانت أول زوجة للنبي صلى الله عليه وسلم؟", type: "mcq", options: JSON.stringify(["Aisha", "Hafsa", "Khadijah", "Fatimah"]), correctIndex: 2, explanation: "Khadijah bint Khuwaylid was the first wife of the Prophet and the first to embrace Islam.", orderIndex: 1 },
    { id: id("q"), quizId: quizId1, question: "What year did the Hijra (migration) take place?", questionAr: "في أي عام كانت الهجرة النبوية؟", type: "mcq", options: JSON.stringify(["610 CE", "622 CE", "632 CE", "600 CE"]), correctIndex: 1, explanation: "The Hijra took place in 622 CE, marking the beginning of the Islamic calendar.", orderIndex: 2 },
    { id: id("q"), quizId: quizId1, question: "The first revelation was received in which location?", questionAr: "أين نزل أول وحي على النبي صلى الله عليه وسلم؟", type: "mcq", options: JSON.stringify(["Cave of Thawr", "Cave of Hira", "Masjid al-Haram", "Mount Arafat"]), correctIndex: 1, explanation: "The first revelation came in the Cave of Hira, near Mecca.", orderIndex: 3 },
    { id: id("q"), quizId: quizId1, question: "Prophet Muhammad (PBUH) was known as Al-Amin, meaning:", questionAr: "عُرف النبي محمد صلى الله عليه وسلم بالأمين، وتعني:", type: "mcq", options: JSON.stringify(["The Wise", "The Trustworthy", "The Generous", "The Brave"]), correctIndex: 1, explanation: "Al-Amin means 'The Trustworthy.' The Prophet was given this title by the people of Mecca due to his impeccable honesty.", orderIndex: 4 },
    // Quiz 2
    { id: id("q"), quizId: quizId2, question: "How many pillars does Islam have?", questionAr: "كم عدد أركان الإسلام؟", type: "mcq", options: JSON.stringify(["3", "4", "5", "6"]), correctIndex: 2, explanation: "Islam is built on five pillars as stated in the well-known hadith of Bukhari and Muslim.", orderIndex: 0 },
    { id: id("q"), quizId: quizId2, question: "What percentage of wealth is required for Zakat?", questionAr: "كم نسبة الزكاة من المال؟", type: "mcq", options: JSON.stringify(["1%", "2%", "2.5%", "5%"]), correctIndex: 2, explanation: "Zakat is 2.5% of savings held above the nisab threshold for one lunar year.", orderIndex: 1 },
    { id: id("q"), quizId: quizId2, question: "Hajj is obligatory for every Muslim who is able, once in a lifetime.", questionAr: "الحج فريضة على كل مسلم مستطيع مرة في العمر.", type: "true_false", options: JSON.stringify(["True", "False"]), correctIndex: 0, explanation: "Hajj is obligatory once in a lifetime for every Muslim who is physically and financially able.", orderIndex: 2 },
    { id: id("q"), quizId: quizId2, question: "During Ramadan, Muslims fast from:", questionAr: "يمتنع المسلمون في رمضان عن الطعام من:", type: "mcq", options: JSON.stringify(["Midnight to noon", "Fajr (dawn) to Maghrib (sunset)", "Sunrise to midnight", "Noon to midnight"]), correctIndex: 1, explanation: "The Sawm (fast) begins at Fajr (dawn) and ends at Maghrib (sunset).", orderIndex: 3 },
    { id: id("q"), quizId: quizId2, question: "The Shahada is the declaration of faith in Islam.", questionAr: "الشهادة هي إعلان الإيمان في الإسلام.", type: "true_false", options: JSON.stringify(["True", "False"]), correctIndex: 0, explanation: "The Shahada is the first pillar of Islam and the declaration that there is no god but Allah and Muhammad is His messenger.", orderIndex: 4 },
    // Quiz 3
    { id: id("q"), quizId: quizId3, question: "How many chapters (Surahs) does the Quran have?", questionAr: "كم عدد سور القرآن الكريم؟", type: "mcq", options: JSON.stringify(["99", "114", "120", "110"]), correctIndex: 1, explanation: "The Quran consists of 114 Surahs (chapters) revealed over 23 years.", orderIndex: 0 },
    { id: id("q"), quizId: quizId3, question: "The first Surah revealed was Surah Al-Alaq.", questionAr: "أول سورة نزلت كانت سورة العلق.", type: "true_false", options: JSON.stringify(["True", "False"]), correctIndex: 0, explanation: "The first revealed verses were the opening of Surah Al-Alaq: 'Read in the name of your Lord who created.'", orderIndex: 1 },
    { id: id("q"), quizId: quizId3, question: "Which Surah is known as 'The Opening' and is recited in every prayer?", questionAr: "أي سورة تُعرف بـ'الفاتحة' وتُقرأ في كل صلاة؟", type: "mcq", options: JSON.stringify(["Al-Baqarah", "Al-Fatiha", "Al-Ikhlas", "Al-Nas"]), correctIndex: 1, explanation: "Surah Al-Fatiha (The Opening) is the most recited chapter and is required in every unit of prayer.", orderIndex: 2 },
    { id: id("q"), quizId: quizId3, question: "Over how many years was the Quran revealed?", questionAr: "على مدى كم سنة نزل القرآن الكريم؟", type: "mcq", options: JSON.stringify(["10 years", "20 years", "23 years", "30 years"]), correctIndex: 2, explanation: "The Quran was revealed over approximately 23 years — 13 years in Mecca and 10 years in Medina.", orderIndex: 3 },
    { id: id("q"), quizId: quizId3, question: "The longest Surah in the Quran is:", questionAr: "أطول سورة في القرآن الكريم هي:", type: "mcq", options: JSON.stringify(["Al-Imran", "Al-Baqarah", "Al-Nisa", "Al-Maidah"]), correctIndex: 1, explanation: "Surah Al-Baqarah is the longest chapter with 286 verses.", orderIndex: 4 },
  ];

  await db.delete(schema.quizQuestionsTable);
  await db.delete(schema.quizzesTable);
  await db.insert(schema.quizzesTable).values(quizzes);
  await db.insert(schema.quizQuestionsTable).values(questions);
  console.log("✓ Quizzes and Questions");

  // FLASHCARD DECKS
  const deckId1 = "deck_arabic_terms";
  const deckId2 = "deck_pillars";
  const deckId3 = "deck_prophets";

  const decks = [
    { id: deckId1, title: "Essential Arabic Islamic Terms", titleAr: "المصطلحات الإسلامية الأساسية", topicId: "topic_quran", topicTitle: "Quran Studies", cardCount: 8 },
    { id: deckId2, title: "Pillars & Pillars Vocab", titleAr: "مفردات الأركان", topicId: "topic_aqeedah", topicTitle: "Islamic Theology", cardCount: 6 },
    { id: deckId3, title: "The 25 Prophets", titleAr: "الأنبياء الخمسة والعشرون", topicId: "topic_history", topicTitle: "Islamic History", cardCount: 6 },
  ];

  const cards = [
    // Deck 1
    { id: id("card"), deckId: deckId1, front: "Tawhid", frontAr: "التوحيد", back: "The oneness of Allah — the core concept of Islamic monotheism", backAr: "توحيد الله — المفهوم الأساسي للتوحيد في الإسلام", type: "basic", orderIndex: 0 },
    { id: id("card"), deckId: deckId1, front: "Taqwa", frontAr: "التقوى", back: "God-consciousness; piety and fear of Allah that drives righteous action", backAr: "الخوف من الله والوعي بحضوره الذي يدفع إلى العمل الصالح", type: "basic", orderIndex: 1 },
    { id: id("card"), deckId: deckId1, front: "Ummah", frontAr: "الأمة", back: "The global community of Muslims; the collective body of believers", backAr: "الجماعة العالمية من المسلمين؛ مجموع المؤمنين", type: "basic", orderIndex: 2 },
    { id: id("card"), deckId: deckId1, front: "Sunnah", frontAr: "السنة", back: "The customs, practices, and sayings of the Prophet Muhammad (PBUH)", backAr: "أقوال وأفعال وتقريرات النبي محمد صلى الله عليه وسلم", type: "basic", orderIndex: 3 },
    { id: id("card"), deckId: deckId1, front: "Jannah", frontAr: "الجنة", back: "Paradise; the eternal abode promised to the believers", backAr: "الفردوس؛ الدار الآخرة الموعودة للمؤمنين", type: "basic", orderIndex: 4 },
    { id: id("card"), deckId: deckId1, front: "Dua", frontAr: "الدعاء", back: "Supplication; calling upon Allah in prayer and invocation", backAr: "التضرع إلى الله بالطلب والنداء", type: "basic", orderIndex: 5 },
    { id: id("card"), deckId: deckId1, front: "Fiqh", frontAr: "الفقه", back: "Islamic jurisprudence; the system of Islamic law derived from Quran and Sunnah", backAr: "الفقه الإسلامي؛ منظومة الأحكام الشرعية المستنبطة من القرآن والسنة", type: "basic", orderIndex: 6 },
    { id: id("card"), deckId: deckId1, front: "Ijtihad", frontAr: "الاجتهاد", back: "Independent reasoning by a qualified scholar to derive rulings on new issues", backAr: "بذل العالم جهده في استنباط الأحكام الشرعية في المسائل المستجدة", type: "basic", orderIndex: 7 },
    // Deck 2
    { id: id("card"), deckId: deckId2, front: "Shahada", frontAr: "الشهادة", back: "The declaration of faith: there is no god but Allah and Muhammad is His messenger", backAr: "أشهد أن لا إله إلا الله وأن محمداً رسول الله", type: "basic", orderIndex: 0 },
    { id: id("card"), deckId: deckId2, front: "Salah", frontAr: "الصلاة", back: "The five daily prayers; the second pillar of Islam", backAr: "الصلوات الخمس؛ الركن الثاني من أركان الإسلام", type: "basic", orderIndex: 1 },
    { id: id("card"), deckId: deckId2, front: "Zakat", frontAr: "الزكاة", back: "Obligatory charity — 2.5% of savings given annually to those in need", backAr: "الصدقة الواجبة — 2.5% من المدخرات تُعطى سنوياً للمحتاجين", type: "basic", orderIndex: 2 },
    { id: id("card"), deckId: deckId2, front: "Sawm", frontAr: "الصوم", back: "Fasting during the month of Ramadan from dawn to sunset", backAr: "الامتناع عن الطعام والشراب في رمضان من الفجر إلى المغرب", type: "basic", orderIndex: 3 },
    { id: id("card"), deckId: deckId2, front: "Hajj", frontAr: "الحج", back: "The annual pilgrimage to Mecca; obligatory once for every capable Muslim", backAr: "الحج إلى مكة المكرمة؛ فريضة مرة في العمر لكل مستطيع", type: "basic", orderIndex: 4 },
    { id: id("card"), deckId: deckId2, front: "Nisab", frontAr: "النصاب", back: "The minimum amount of wealth one must possess before Zakat becomes obligatory", backAr: "الحد الأدنى من الثروة الذي تجب عنده الزكاة", type: "basic", orderIndex: 5 },
    // Deck 3
    { id: id("card"), deckId: deckId3, front: "Adam (AS)", frontAr: "آدم عليه السلام", back: "The first human and prophet, created from clay. Father of humanity.", backAr: "أول إنسان ونبي، خُلق من طين. أب البشرية.", type: "basic", orderIndex: 0 },
    { id: id("card"), deckId: deckId3, front: "Ibrahim (AS)", frontAr: "إبراهيم عليه السلام", back: "Father of prophets; built the Kaaba with his son Ismail; known for his unwavering faith", backAr: "أبو الأنبياء؛ بنى الكعبة مع ابنه إسماعيل؛ اشتهر بإيمانه الراسخ", type: "basic", orderIndex: 1 },
    { id: id("card"), deckId: deckId3, front: "Musa (AS)", frontAr: "موسى عليه السلام", back: "Moses; led the Israelites out of Egypt; received the Torah; spoke directly with Allah", backAr: "أخرج بني إسرائيل من مصر؛ تلقى التوراة؛ كلّمه الله مباشرة", type: "basic", orderIndex: 2 },
    { id: id("card"), deckId: deckId3, front: "Isa (AS)", frontAr: "عيسى عليه السلام", back: "Jesus; born miraculously to Maryam; performed miracles; will return before the Day of Judgment", backAr: "عيسى؛ وُلد معجزةً من مريم؛ أجرى المعجزات؛ سيعود قبل يوم القيامة", type: "basic", orderIndex: 3 },
    { id: id("card"), deckId: deckId3, front: "Yusuf (AS)", frontAr: "يوسف عليه السلام", back: "Joseph; sold into slavery by his brothers; became minister of Egypt; his story is 'the best of stories'", backAr: "يوسف؛ باعه إخوته عبداً فأصبح وزيراً لمصر؛ قصته 'أحسن القصص'", type: "basic", orderIndex: 4 },
    { id: id("card"), deckId: deckId3, front: "Muhammad (SAW)", frontAr: "محمد صلى الله عليه وسلم", back: "The final and seal of all prophets; received the Quran; born 570 CE in Mecca", backAr: "خاتم الأنبياء والمرسلين؛ نزل عليه القرآن؛ وُلد 570م بمكة المكرمة", type: "basic", orderIndex: 5 },
  ];

  await db.delete(schema.flashcardsTable);
  await db.delete(schema.flashcardDecksTable);
  await db.insert(schema.flashcardDecksTable).values(decks);
  await db.insert(schema.flashcardsTable).values(cards);
  console.log("✓ Flashcard Decks and Cards");

  // PODCASTS
  const podcasts = [
    { id: "pod_seerah_01", title: "The Life of the Prophet — Part 1: Early Years", titleAr: "سيرة النبي — الجزء الأول: السنوات الأولى", topicId: "topic_seerah", topicTitle: "Prophetic Biography", durationMin: 25, description: "We explore the birth and early life of Prophet Muhammad in Mecca, the society he grew up in, and the signs of prophethood before revelation.", descriptionAr: "نستكشف مولد النبي محمد وطفولته في مكة المكرمة والمجتمع الذي نشأ فيه.", episodeNumber: 1, xpReward: 40 },
    { id: "pod_quran_01", title: "Understanding the Quran — Introduction", titleAr: "فهم القرآن الكريم — مقدمة", topicId: "topic_quran", topicTitle: "Quran Studies", durationMin: 20, description: "An introduction to the Quran: its structure, themes, revelation, and how to approach studying the Book of Allah.", descriptionAr: "مقدمة شاملة عن القرآن الكريم: بنيته وموضوعاته ونزوله وكيفية دراسته.", episodeNumber: 1, xpReward: 35 },
    { id: "pod_fiqh_01", title: "The Fiqh of Daily Life — Prayer", titleAr: "فقه الحياة اليومية — الصلاة", topicId: "topic_fiqh", topicTitle: "Islamic Jurisprudence", durationMin: 30, description: "A comprehensive guide to the rulings of Salah: conditions, pillars, sunnahs, and common mistakes to avoid.", descriptionAr: "دليل شامل لأحكام الصلاة: شروطها وأركانها وسننها والأخطاء الشائعة.", episodeNumber: 1, xpReward: 45 },
    { id: "pod_history_01", title: "The Golden Age of Islam", titleAr: "العصر الذهبي للإسلام", topicId: "topic_history", topicTitle: "Islamic History", durationMin: 22, description: "Exploring the remarkable scientific, artistic, and cultural achievements of Islamic civilization during its golden age.", descriptionAr: "استكشاف الإنجازات العلمية والفنية والثقافية للحضارة الإسلامية في عصرها الذهبي.", episodeNumber: 1, xpReward: 38 },
  ];

  await db.delete(schema.podcastsTable);
  await db.insert(schema.podcastsTable).values(podcasts);
  console.log("✓ Podcasts");

  // ACHIEVEMENTS
  const achievements = [
    { id: "ach_first_lesson", title: "First Steps", titleAr: "الخطوات الأولى", description: "Complete your first learning session", descriptionAr: "أكمل جلسة التعلم الأولى", icon: "footprints", category: "learning", xpReward: 50, progressTarget: 1 },
    { id: "ach_streak_7", title: "Week Warrior", titleAr: "محارب الأسبوع", description: "Maintain a 7-day streak", descriptionAr: "حافظ على سلسلة 7 أيام متواصلة", icon: "flame", category: "streak", xpReward: 100, progressTarget: 7 },
    { id: "ach_streak_30", title: "Month Master", titleAr: "سيد الشهر", description: "Maintain a 30-day streak", descriptionAr: "حافظ على سلسلة 30 يوماً متواصلاً", icon: "crown", category: "streak", xpReward: 500, progressTarget: 30 },
    { id: "ach_5_stories", title: "Story Reader", titleAr: "قارئ القصص", description: "Read 5 stories", descriptionAr: "اقرأ 5 قصص", icon: "book", category: "learning", xpReward: 75, progressTarget: 5 },
    { id: "ach_10_quizzes", title: "Quiz Champion", titleAr: "بطل الاختبارات", description: "Complete 10 quizzes", descriptionAr: "أكمل 10 اختبارات", icon: "trophy", category: "learning", xpReward: 150, progressTarget: 10 },
    { id: "ach_mastery_topic", title: "Topic Master", titleAr: "ماهر الموضوع", description: "Achieve 80% mastery in any topic", descriptionAr: "حقق إتقاناً بنسبة 80% في أي موضوع", icon: "star", category: "mastery", xpReward: 200, progressTarget: 80 },
    { id: "ach_level_5", title: "Rising Scholar", titleAr: "عالم ناشئ", description: "Reach level 5", descriptionAr: "بلّغ المستوى الخامس", icon: "graduation-cap", category: "learning", xpReward: 300, progressTarget: 5 },
    { id: "ach_100_flashcards", title: "Memory Palace", titleAr: "قصر الذاكرة", description: "Review 100 flashcards", descriptionAr: "راجع 100 بطاقة تعليمية", icon: "brain", category: "learning", xpReward: 120, progressTarget: 100 },
    { id: "ach_ramadan", title: "Ramadan Devotee", titleAr: "عابد رمضان", description: "Complete all daily goals during Ramadan", descriptionAr: "حقق جميع الأهداف اليومية في رمضان", icon: "moon", category: "special", xpReward: 1000, progressTarget: 30 },
  ];

  await db.delete(schema.achievementsTable);
  await db.insert(schema.achievementsTable).values(achievements);
  console.log("✓ Achievements");

  console.log("\n✅ IEP database seeded successfully!");
  await pool.end();
}

main().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
