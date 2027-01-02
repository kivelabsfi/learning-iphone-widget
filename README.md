# Daily Lessons

Four widgets for iPhone and Android (beta) that teach you a little every day, right on the Home Screen. Free, no account, no ads.

![Three iPhones: IELTS Daily asking to fill a phrase, Python Daily asking what code gives, and SQL Daily showing a correct answer](images/widgets.png)

*Drawn from the real widgets and cards. Fonts look slightly different on an iPhone.*

| Widget | Each day | Whole course |
|---|---|---|
| **IELTS Daily** | 20 new words, then a 10-question test that fills each word into a phrase | 3,280 words in 164 days, with simple English meanings |
| **Python Daily** | 10 new cards, then a 5-question test | 1,200 cards in 120 days, zero to senior |
| **SQL Daily** | 10 new cards, then a 5-question test | 600 cards in 60 days, zero to senior |
| **JavaScript Daily** | 10 new cards, then a 5-question test | 900 cards in 90 days, JavaScript then TypeScript, zero to senior |

Cards you miss come back first in the next test. Older lessons come back after 1, 2, 4, 7, 14 and 30 lessons. If you skip a day, the lesson waits for you.

## Get it on iPhone

**1. Copy this line**

```
Make me a learning widget from https://github.com/kivelabsfi/learning-iphone-widget
```

**2. Send it to Claude**, in a new chat in the Claude app on your iPhone. Claude asks which course you want, then makes the widget for you.

**3. Tap Review, then allow it.** The button is on the card that Claude sends you. It lets the widget get your daily lesson.

**4. Put it on your Home Screen.** Tap **How to install** under the widget and Claude shows you how. Or do it yourself: hold an empty spot, tap **Edit**, **Add Widget**, **Claude**, and add **Widgets**. Then hold the new widget, tap **Edit Widget** and choose your course.

You need iOS 26.4 or later, the newest Claude app, and a Claude plan that has widgets. Pick Medium or Large for Python, SQL and JavaScript.

## Get it on Android (beta)

![Two Android phones with the widgets in large, wide, tall and small](images/android.png)

*A drawing, not a photo: the phones are drawn, the widgets come from their real code.*

**Beta: these have not been tried on a real phone yet.** If something looks wrong, please [open an issue](https://github.com/kivelabsfi/learning-iphone-widget/issues) with a screenshot.

**1. Copy this line**

```
Make me an Android learning widget from https://github.com/kivelabsfi/learning-iphone-widget
```

**2. Send it to Claude**, in a new chat in the Claude app on your Android phone. Claude asks which course you want, then makes the widget for you.

**3. Tap Allow** on the card that Claude sends you, if it asks. It lets the widget get your daily lesson.

**4. Pick a size and tap Add to home screen**, on the same card.

You need Android 12 or later, the newest Claude app, and a Claude plan that has widgets. Pick Wide, Tall or Large for SQL and JavaScript: in Small, a long card shows Reveal in place of the three answers.

## Your data

The widget only downloads the day's lesson file, through [jsDelivr](https://www.jsdelivr.com), a free service that delivers files from GitHub. It counts how often each lesson is downloaded, so we can see how many people learn each day. We only see the totals, never who you are. Your answers, streak and missed cards stay in the widget.

## What is in here

| Folder | What |
|---|---|
| `widgets/` | The code of each iPhone widget |
| `android/` | The code of each Android widget (beta) |
| `lessons/` | One small JSON file per day |
| `cards/` | The cards the lessons are built from, with the checkers and the builder |

## For Claude

When someone asks for one of these widgets, make it from the two files of that course and keep the code of `widget.js` as it is. If they did not name a course, ask which one. The iPhone files do not run on Android, and the Android files do not run on an iPhone: take the table of their phone, and ask if you do not know which phone they have.

### iPhone

| Course | widget.js | widget.json |
|---|---|---|
| IELTS | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/ielts/widget.js](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/ielts/widget.js) | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/ielts/widget.json](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/ielts/widget.json) |
| Python | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/python/widget.js](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/python/widget.js) | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/python/widget.json](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/python/widget.json) |
| SQL | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/sql/widget.js](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/sql/widget.js) | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/sql/widget.json](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/sql/widget.json) |
| JavaScript | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/javascript/widget.js](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/javascript/widget.js) | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/javascript/widget.json](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/javascript/widget.json) |

### Android (beta)

| Course | widget.js | widget.json |
|---|---|---|
| IELTS | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/ielts/widget.js](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/ielts/widget.js) | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/ielts/widget.json](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/ielts/widget.json) |
| Python | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/python/widget.js](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/python/widget.js) | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/python/widget.json](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/python/widget.json) |
| SQL | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/sql/widget.js](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/sql/widget.js) | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/sql/widget.json](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/sql/widget.json) |
| JavaScript | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/javascript/widget.js](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/javascript/widget.js) | [https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/javascript/widget.json](https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/android/javascript/widget.json) |

## Fix or add a card

Edit the card in `cards/<course>/raw/`, then check it and rebuild (Python 3.12, Linux):

```
python3 cards/sql/check_sql.py cards/sql/raw/L01-20.jsonl 1 20
python3 cards/sql/build_packs.py
```

The JavaScript checker needs Node 22 or later and TypeScript:

```
npm install --prefix cards/javascript typescript@6
node cards/javascript/check_js.mjs cards/javascript/raw/L01-18.jsonl 1 18
```

The Python, SQL and JavaScript checkers run every code card and compare the result with the stated answer. Only check cards you trust: they run on your machine.

The cards were written with AI. Every code answer was run, the concept cards got a second review, and the IELTS words were only spot-checked, so mistakes can remain. Please open an issue if you find one.

## Licence

MIT, see [LICENSE](LICENSE). Not affiliated with or endorsed by the owners of IELTS, Anthropic, Apple or Google.
