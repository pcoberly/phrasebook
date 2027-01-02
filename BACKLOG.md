# Backlog

Ideas we've discussed but not built yet.

## Hear the tones (Mandarin v123, Vietnamese v124, pitch lines v125, Thai and Lao v126; English guides only)
Pitch lines: generate_audio.py measures each sound's pitch into lang/<code>/shapes.json (numpy); the guide draws it beside each 🔊 on one scale per voice, with a dot that follows the sound. Thai and Lao get these for free once they have sounds.json.
How it works: lang/<code>/sounds.json lists the text for each sound; generate_audio.py makes audio/<code>/<f|m>/sound-<name>.mp3 (plus "joined" clips such as Hear all the tones, with ffmpeg); a guide button has data-sound="<name>". check_data.py checks every button has both clips. Single syllables are a weak spot for the voices: measure each clip's pitch (rising, falling, level) and, best, have a speaker listen. The Mandarin male phrase voice (Yunyang) said a lone 妈 low and falling, so the tone clips use Yunxi.
- Ask the user who asked for it to listen to the Mandarin clips.
- Vietnamese: built in v124 (English guide). The voices say a lone mã with no catch and no high end (closer to the southern way), and mạ not cut short, so the guide adds cũng (also) and một (one), which show those two tones clearly. Only two Vietnamese voices exist, so no other voice to try. Have a Vietnamese speaker listen.
- Thai: done in v126 with the kh-set (คา ข่า ค่า ค้า ขา). Both voices let a lone mid tone drift down about 4 semitones (the low one falls about 7); the guide says so. The falling, high and rising tones measure right.
- Lao: done in v126, but only three words (ມາ come, ໝາ dog, ມ້າ horse), described by what you hear, not by tone names: with the kh-set (ຂາ ຄາ ຂ່າ ຄ່າ ຂ້າ ຄ້າ) both voices make all six fall, with no rise, so they couldn't show six tones honestly. Only two Lao voices exist. A full six-tone table needs a Lao speaker, ideally recordings.
- Remaining: the de/fr/es guides for these four languages. The tone game is on hold.
- The de/fr/es guides for Mandarin: copy the buttons into lang/zh/for-*/guide.html.
- A tone game: play a syllable, pick which tone it was from the choices (in the guide, or as a Learn set). Reuses the same clips; would want more syllables than ma, so it isn't one word learned by heart.

## Learn tab (built in v121): follow-ups
Decided: its own tab (second, after List), its own file (learn.js), sets of 5 with a first set of 4, no confidence buttons. A phrase is mastered after 3 right in a row, the questions getting harder (hear it → pick the meaning; see the meaning → pick the phrase; say it, then check). A miss starts it over. The set order is LEARN_SETS in learn.js; phrases not listed follow in sets of 5.
- Should Learn be the first page for new users, instead of the List?
- Earlier sets: built in v128, every 4th Learn question is from a finished set (most overdue first). Still open: a separate "phrases to review" list on the Learn page.
- Badges for sets ("First set", "Ready for a café" when the food sets are done).
- Review the set order with real use (Japanese first). Numbers 1–10 come early; maybe later for some.
- Groups for the other big topics (Getting around has 15, Numbers 14).

## Announcement banner
A banner for news such as a new language, a language checked by a native speaker, or a feature people might miss.

- Messages live in `announcements.json`: an id, the text in each base language (en, de, fr, es), an optional end date, and optionally the learning languages it's for.
- Each message shows until it's dismissed, and the dismissal is remembered on the device. Show one at a time, on the List only, never during a quiz or Play all.
- Messages ship with the app (cached by the service worker), so nothing extra is fetched and it works offline.
- Keep it rare so it stays worth reading.

## New languages
Ranked by how much of the world each would add (`python3 coverage.py`), weighed against travel value. With its 40 languages, English among them, PhraseBook covers 88% of the world's people in their own language (97% counting where English is official). Sinhala is done (v101); Swedish, Norwegian, Finnish and Bulgarian are done (v95), which takes Europe to 95%; Polish, Czech, Greek, Croatian, Hungarian and Romanian are done (v94); Hindi, Amharic and Danish (v93); Persian and Ukrainian (v92). All of these are learn-only, have a female and a male voice in edge-tts, and add about 2.5 MB each to the site (nothing to anyone's download unless they pick it). Each starts as a draft and joins the native-speaker review list. No edge-tts voice exists for Hausa or Yoruba, so Nigeria stays English.

**Next**
1. **Bengali** (+2 points of the world). Bangladesh, 174 million, plus about 100 million in West Bengal. Little tourism. Voices: bn-BD.
2. **Nepali** (trekking; Hindi is already widely understood there). Voices: ne-NP. Also **Tamil**, Sri Lanka's other official language (north, east and the tea country) and Tamil Nadu's, with Singapore and Malaysia: voices ta-IN, ta-LK.
3. **The Baltic states: Lithuanian, Latvian, and Estonian** (6 million together), as one group like the Nordic one. Lithuanian and Latvian are Baltic languages, cousins of each other; Estonian is a close relative of Finnish. Russian is widely understood there but is the language of the Soviet occupation for many, so the coverage counts English, not Russian, until these are in. Voices: lt-LT, lv-LV, et-EE.
4. **Small European languages:** Slovenian, Macedonian, Albanian, Icelandic. All have voices; each adds 0.4 to 2 million. Slovenia is Europe's only country with no PhraseBook language; the others already show as widely understood (Bulgarian, Italian, Danish).

**Low value now.**
5. **Afrikaans** (+3 million, Namibia only). South Africa is already covered by Zulu and English. Probably drop. Voices: af-ZA.

Also possible later: Burmese (54 million, little travel for now), Urdu (Pakistan; spoken Hindi is understood, but Urdu has its own script), Georgian, Armenian, Azerbaijani.

## More people who can use PhraseBook
Today the app can be used in English, Spanish, French or German (about 2.4 billion speakers, roughly 3 in 10 people). A Vietnamese speaker, for example, can't use it in Vietnamese. With English to learn (v91), coverage is the same 64% of the world whichever of the four you speak.

- **More "I speak" languages.** The phrases exist in all 40 languages already. Each new one needs the app's menus and messages translated (`ui.json`), a help page, and notes written for its speakers. Biggest gains in people who could use the app: Chinese, Portuguese, Arabic, then Indonesian, Japanese, Vietnamese.
- **"I speak" languages, by who travels (rethought, Nov 22).** Choose them by the travelers who struggle with English, not by the countries people visit: a Japanese traveler saying a few words of Vietnamese in Hanoi is the point of PhraseBook; a Vietnamese guide is better served by English, which the app already teaches.
  - **Order:** Japanese first (about 20M trips a year, weak English; katakana suits sounds-like spellings), full targets English, Korean, Chinese, Thai, and Vietnamese. Then Chinese (150M+ trips; spellings in pinyin, which everyone learns at school; decide Simplified or Traditional first), then Korean (hangul suits it too). Russian, Italian, and Brazilian Portuguese after. Vietnamese moves down; its design below still applies to all of them.
  - **Cost:** about a day each: the app's text (about 180 lines) and Help, then per full target 91 sounds-like spellings, notes, and a guide. Let older What's new entries show in English for a new "I speak" language instead of translating the history (check_data.py needs to allow it).
  - **First, cheap: count browser languages.** When a new visitor sees the welcome page, count their browser's language (welcome/browser/ja), anonymously like everything else, and add it to the usage report. A few weeks of it shows who arrives and can't use the app in their language. About 15 minutes.
- **Smaller "I speak" languages: the Vietnamese design (now later in the order).** Let speakers of other languages use the app in their own language, with sounds-like spellings and notes written for them in a few target languages to start. Design agreed so far (not built):
  - **First: Vietnamese, with American English and German in full.** Japanese and Chinese are later additions, one at a time. German isn't only for tourism: Germany has one of Europe's largest Vietnamese communities (about 200,000), with strong family, study and work ties.
  - **Nothing hidden.** Every other language stays available to a Vietnamese speaker: the phrase in Vietnamese, the target text and the audio, but no Vietnamese sounds-like spelling or notes (romanization such as pinyin or romaji where one exists). A line says which languages have Vietnamese spellings, e.g. "Sounds-like spellings in Vietnamese: English, German. More to come." Hiding them would decide for people where they're going. Fully written languages can be listed first.
  - **The work:** the app in Vietnamese (`ui.json`, welcome, About, help page, What's new), as for de/fr/es today. The phrase meanings already exist (the Vietnamese phrases). Then `lang/en-us/for-vi/` and `lang/de/for-vi/`: 80 sounds-like spellings each, notes and a guide, all in Vietnamese. Roughly an hour or two for the app text, a few hours for the two targets once the spelling conventions are settled.
  - **Sounds-like spellings in Vietnamese: decide the conventions first,** write them in the guide, and reuse them for Japanese and Chinese later.
    - Tones: leave tone marks off, so the reader doesn't add a tone that isn't there, and say so in the guide.
    - Syllables: split respellings into syllables, as Vietnamese is written (e.g. "thanh-kiu").
    - Consonant clusters: English "str" and German "Pf" and "Schm" don't exist in Vietnamese. Choose a convention (e.g. a short vowel between the letters) or let the audio carry them.
    - Word endings: Vietnamese words end in only a few consonants, so final s, l and z need a convention.
    - Letters read differently from English (d, đ, x, ph, tr): pick one reading, probably the northern standard, and explain it.
    - Stress: keep the CAPS for the stressed syllable.
  - **Before launch:** have a Vietnamese speaker check the conventions and a sample of spellings before all 160 are written, and later the menus. Unlike a learnable language, the whole app would be in Vietnamese, so this matters more. It launches as a draft. (No reviewer yet; findable.)
  - **Candidates after Vietnamese**, by outbound travel and weak English: Japanese (katakana suits sounds-like spellings well), Korean (hangul too), Brazilian Portuguese (cheap, close to the Spanish work), Chinese (most travelers, but characters fit sounds-like spellings badly; use pinyin), Russian, Arabic. Check outbound-travel numbers and top destinations before choosing each one's full targets.
- **British English to learn.** English to learn is American (en-us). A British version (en-gb) would mostly be a copy with the bill, the toilets, return tickets and British voices.

## From the in-flight review (decisions needed)
- **Count phrases, not cards?** Today progress counts cards: each phrase is two, one each way ("73 of 182 cards learned"). Counting phrases reads more naturally, but needs a rule for when a phrase is learned: (a) both ways learned, strict, and someone who only practices one direction never finishes; (b) either way, generous; or (c) learned in the directions you practice. Recommendation: (c) shown as phrases, with (a) as the rule when practicing both directions. Badges' Halfway and The whole book would follow the same rule.

## New phrases: what's still to do
The 11 phrases added in v106 (let's go, left, right, vegetarian, vegan, rice, chicken, beef, pork, fish, leave me alone) have text and audio in all 40 languages. Still to do:
- **Sounds-like spellings for German, French, and Spanish speakers** in the 21 older languages whose spellings were written by hand (vi, km, lo, es, fr, nl, de, it, he, ko, id, tl, th, ru, tr, ar, ary, pt-br, pt-pt, en-us, and ja/zh, which use romanization): until written, these 11 show the English sounds-like spelling. The other 19 languages have them.
- **Notes in German, French, and Spanish** for the new phrases that have a note (vegetarian, left, and so on): they show in English for now.
- **Native check:** the new phrases are drafts even in the checked languages (Vietnamese, Japanese, Spanish, French, Dutch, German, Italian, Chinese, and American English).

## Translate anything (online only)
When search finds nothing ("No phrase matches 'where is the ferry'"), offer "Translate it with Google Translate ↗": a link carrying the two languages and the text, which opens Google Translate (its app, if installed) ready-translated, with its own audio.

- **A link, not built in:** Google's and DeepL's APIs need a key, which would be public in the app (anyone could run up the bill) unless hidden behind a server, ending "free, no server". Chrome's built-in translator is desktop only; nothing on iPhone. A typed translation would also have no native audio, sounds-like spelling or politeness check.
- **Offline:** hide the link, or say it needs a connection.
- **Privacy:** the text goes to Google only when the person taps; say so on the About page.
- **Language codes:** map the few that differ (Norwegian, the two Portugueses, Chinese; Moroccan Arabic probably falls back to Standard Arabic). Check each.
- About 30 minutes, plus a test in the list suite. Later it pairs with Custom phrases: look it up, then save it to your own list.

## Native-speaker review
Every language marked `draft` needs checking by a native speaker: Korean, Hebrew, Indonesian, Tagalog, Thai, Russian, Turkish, Arabic, Moroccan Arabic, both Portugueses, Swahili, Zulu, Persian, Ukrainian, Hindi, Amharic, Danish, Polish, Czech, Greek, Croatian, Hungarian, Romanian, Swedish, Norwegian, Finnish, Bulgarian and Sinhala, plus the German and French notes and guides. The Spanish side (the app in Spanish, and the notes, guides and sounds-like spellings written for Spanish speakers) can be checked by you, since your Spanish is good: a quick pass on a phone, a few languages at a time. For Moroccan Arabic, first listen to whether the ar-MA voices sound like Darija or like Standard Arabic read aloud. Check first the ambulance numbers in the "I need a doctor" notes, then the Thai tone marks and the Khmer and Lao spellings.

## Speaking practice
Practice saying a phrase, in two steps.

1. **Record and compare (build first).** A microphone button on the cards, beside 🔊: record yourself saying the phrase, then hear the native audio and your attempt one after the other, and judge by ear ("shadowing"). It works offline, in every language and on iPhone and Android, and nothing leaves the phone. About an hour.
2. **"Did it understand you?" (optional, later).** Run the phone's speech recognition (Chrome uses Google's, Safari Apple's) and compare what it heard with the phrase: a match, a near miss, or "it heard something else", showing what it heard. It needs a connection, since the recording goes to Google or Apple. Khmer, Lao and probably Tagalog may not be supported, and one-syllable words like the numbers are unreliable, so match generously. Test it in the iPhone Home Screen app first, where support has been patchy. A few hours.

Not planned: sound-by-sound scoring like Duolingo's needs a paid cloud service and a server, which would end PhraseBook being free, offline and private.

## LinkedIn post
A post introducing PhraseBook.

- **The story:** why you built it (the About page's words: the smile when a local hears you try), and what makes it different: free, ad-free, owl-free and streak-free, works offline, polite phrases.
- **Hear it, then say it:** every phrase has natural-sounding audio in a woman's and a man's voice (and the woman's form where a phrase changes with the speaker), plus a "sounds like" spelling written for your own language. Play all reads the list aloud, English then the language, for hands-free listening on a walk, a flight or a drive, with the screen locked. All of it works offline.
- **How much of the world it covers** (`python3 coverage.py` recalculates; approximate, 2024 populations; the map page shows it). English, the app's own language, counts where it is the everyday language (the United States, the United Kingdom, Australia...). With the 40 languages: about 147 countries and territories and 7.2 billion people, 88% of the world; adding the places where English is official but most people speak something else (Nigeria, Pakistan...), 97%. By region: the Americas 100%, the Middle East 100%, Europe 95%, Asia 87%, Africa 76% (100% with English), Oceania 70%. Lines that work: "PhraseBook has the words for 97% of the world" (the map page's headline), "Speak with nearly 9 in 10 people on Earth in their own language", "from Marrakech to Mombasa, São Paulo to Seoul". Also good for other posts and the About page.
- **Show it:** two or three phone screenshots (the List with audio and sounds-like spellings, a card, the welcome page) or a short screen recording.
- **The link,** and an ask: try it before your next trip, share it, and if you're a native speaker of a draft language, help check it (see Native-speaker review).
- Best after the app has settled for a while; I can draft the post and make the screenshots when you're ready.

## Download size levers
Not needed yet: `check_data.py` prints the sizes on every run and warns on GitHub when one passes its limit (a language 5 MB, a first download 8 MB). Audio is nearly all of it, about 30 KB per phrase per language, so a language reaches 5 MB at about 170 phrases. If a limit is hit, in rough order of effort:

- **Lower audio bitrate:** re-encode at a lower bitrate (speech stays clear). Saves about a third. Regenerate everything, then re-apply the hand fixes in `audio/hashes.json` (Russian male "cold", Turkish male "three").
- **A more compact format (Opus):** about half the size. Test on older iPhones first, since Safari's support came late.
- **The second voice as an option:** download only one voice unless the user asks for both. Halves each language.
- **Trim What's new:** keep only recent versions in `changes.json`.

# Long term

Bigger ideas, mostly content. Each needs a design decision before building.

## Favorites
Mark the phrases you need for a trip (the allergy, the train station) and practice only those. Discussed and parked:

- **Not on the List rows:** each row already has 🔊 and the ✓ circle in a narrow column; a third control makes short rows (the numbers) taller and every row busier, and a ☆ beside a ✓ looks like the same thing. They mean opposite things: the circle takes a phrase out ("not for me"), a star picks it out ("I need this").
- **Not on Cards or in the Quiz:** the wrong place for it.
- **The idea worth keeping:** "★ Favorites" as a topic in the Topics menu (at the top, with a count, once something is starred), so the List, Cards, Quiz and Play all work on favorites with no new controls ("play my favorites on the flight"). With it chosen, the List could show a ★ in place of the circle to unstar.
- **Open:** where starring happens. Perhaps from search, or a page of its own for picking trip phrases. Long-press isn't discoverable.

## Custom phrases
Add your own phrases, such as your hotel's address, a dietary need, or something you say often.

- **The hard part is the translation and the audio.** A translation service costs money and needs a connection, so the free, offline answer is: you type the phrase in your language and its translation (from a friend, a guide or a translation app), and the phone's own voice reads it aloud. Device voices vary by phone and language, and some (Khmer, Lao) may have none, so show the text large to point at instead.
- Stored on the device, with your progress like any other phrase, in a "My phrases" topic. Export and import so they survive a new phone.
- Later, perhaps: "suggest this phrase for everyone" sends it to you as feedback to add properly.

## Add-on packs
Optional topic packs, downloaded like languages and only when wanted: business, conversation and small talk, medical and pharmacy, dietary needs, hiking and outdoors, family travel.

- Each pack is a set of phrases with text, sounds-like spellings, notes and audio in every language, so the work is mostly writing and checking content (17 languages × the pack).
- Start with one pack in a few languages to settle the format, then grow.
- Packs show up as topics, so the List, Cards, Quiz, search and Play all work on them unchanged.

## Conversation mode
Practice common exchanges as a back-and-forth: ordering a coffee, checking in, taking a taxi, buying at a market, small talk ("Where are you from?" "I'm from …").

- A short scripted dialogue per situation, with two roles. The app speaks the other person's lines; you say yours, then hear the right answer. Swap roles to practice understanding the replies too.
- Builds on the existing phrases and audio, plus new reply lines (the shopkeeper's answers, the prices, "anything else?").
- Pairs well with record and compare (Speaking practice): record your line, then hear yours and the native one.
- Mostly content: a handful of dialogues × 17 languages, with audio for both roles.

## Paid options
Keep the core free; offer the bigger extras (add-on packs, conversation mode, perhaps custom phrases) as small one-off purchases. Before the first sale:

- **Hosting:** GitHub Pages and GoatCounter's free plan are for non-commercial use. Move the site to a host that allows commercial use, such as Cloudflare Pages (free), and count visits with Cloudflare alone or a paid GoatCounter plan (about $5 a month).
- **Payment:** as a web app there is no App Store cut. A merchant of record such as Lemon Squeezy or Paddle takes the card payment and handles sales tax and VAT in every country, for about 5% plus a small fee per sale.
- **Unlocking:** the purchase gives a license code that the app checks offline with a digital signature only the seller can make, so it keeps working without a connection or an account.
- **Paid content:** the repository is public, so paid files there could be found. Either accept that (most people won't look, and the price is small) or serve paid packs from a small private download service, such as Cloudflare's free tier.
- **Quality first:** have native speakers check the content before charging for it (see Native-speaker review).

## Tab bar when the app grows
The bottom bar holds five tabs comfortably, and it's full (List, Cards, Quiz, Guide, More). When something needs a sixth (likely conversation mode, or speaking practice if it becomes its own screen), regroup by what someone is trying to do:

- **Phrases:** "I need to say something now": the List, search, 🔊 and Play all. Keep it one tap away; it's the moment that matters on a trip.
- **Practice:** "I'm learning": Cards, Quiz, and later speaking practice and conversations, chosen from a row of options at the top. New ways to practice go here, never into a new tab.
- **Guide:** as now.
- **More:** as now.

Four tabs leaves room for a fifth if something big ever earns it. The cost is one extra tap to reach the quiz, fine for practice you sit down to do.

