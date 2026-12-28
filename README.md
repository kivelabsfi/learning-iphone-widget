# Daily Lessons

Three iPhone widgets that teach you a little every day, right on the Home Screen. Free, no account, no ads.

![Three iPhones: IELTS Daily asking to fill a phrase, Python Daily asking what code gives, and SQL Daily showing a correct answer](images/widgets.png)

*Drawn from the real widgets and cards. Fonts look slightly different on an iPhone.*

| Widget | Each day | Whole course |
|---|---|---|
| **IELTS Daily** | 20 new words, then a 10-question test that fills each word into a phrase | 3,280 words in 164 days, with Thai meanings |
| **Python Daily** | 10 new cards, then a 5-question test | 1,200 cards in 120 days, zero to senior |
| **SQL Daily** | 10 new cards, then a 5-question test | 600 cards in 60 days, zero to senior |

Cards you miss come back first in the next test. Older lessons come back after 1, 2, 4, 7, 14 and 30 lessons. If you skip a day, the lesson waits for you.

## Get a widget

You need the Claude app on an iPhone or iPad with iOS 26.4 or later, on a plan that has widgets.

1. Copy the message of the course you want, paste it into a **new chat** in the Claude app and send it.
2. When the widget card appears, tap **Review** and allow `raw.githubusercontent.com`. That is where the lessons come from (this repo).
3. On the Home Screen, add **Widgets** from Claude, touch and hold it, tap **Edit Widget** and choose your widget.

**IELTS Daily**

```
Make this iPhone widget for me. Keep the code as it is.
https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/ielts/widget.js
https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/ielts/widget.json
```

**Python Daily**

```
Make this iPhone widget for me. Keep the code as it is.
https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/python/widget.js
https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/python/widget.json
```

**SQL Daily**

```
Make this iPhone widget for me. Keep the code as it is.
https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/sql/widget.js
https://raw.githubusercontent.com/kivelabsfi/learning-iphone-widget/main/widgets/sql/widget.json
```

If Claude cannot open the links, save both files to your phone and attach them to the same message instead.

Medium or Large is best for Python and SQL.

## Your data

The widget only downloads the day's lesson file. Your answers, streak and missed cards stay in the widget.

## What is in here

| Folder | What |
|---|---|
| `widgets/` | The code of each widget |
| `lessons/` | One small JSON file per day |
| `cards/` | The cards the lessons are built from, with the checkers and the builder |

## Fix or add a card

Edit the card in `cards/<course>/raw/`, then check it and rebuild (Python 3.12, Linux):

```
python3 cards/sql/check_sql.py cards/sql/raw/L01-20.jsonl 1 20
python3 cards/sql/build_packs.py
```

The Python and SQL checkers run every code card and compare the result with the stated answer. Only check cards you trust: they run on your machine.

The cards were written with AI. Every code answer was run, the concept cards got a second review, and the IELTS words were only spot-checked, so mistakes can remain. Please open an issue if you find one.

## Licence

MIT, see [LICENSE](LICENSE). Not affiliated with or endorsed by the owners of IELTS, Anthropic or Apple.
