# Jingle Spells

An 8-bit Christmas spelling bee for a room full of people. The host runs it from a laptop; the word shows on a TV behind the speller. Setup is one person with a laptop as host. Screen two is a large display/TV as the player view. Get a chair that backs to the display so speller can't see the words. Be careful that they can't see the display in a reflection. 

## Play

    ./play.sh

Needs Python 3 and a browser, no internet. Set the TV to extend the desktop, click **Open TV window**, drag it to the TV, and click **Full screen**. Send the laptop's sound to the TV.

**On Windows:** double-click `play.bat`; nothing to install. `readme.txt` is a step-by-step guide for non-technical hosts. To make a zip to send someone:

    git archive --prefix="Jingle Spells/" -o ~/Jingle-Spells.zip HEAD readme.txt play.bat windows game

## Rules

- Each speller picks Easy (50), Medium (100), Hard (200), Impossible (400) or Dirty (1, swear words and potty humor). A miss subtracts the same points.
- The word is read aloud, then 3-2-1, then 30 seconds. The host decides right or wrong, even after the buzzer.
- After a correct word, the speller can pay 100 points to give any player coal: that player's next word is Impossible or Dirty, whichever the giver picks. Should be used strategically. 
- Rounds, seconds, points and sabotage cost are set on the first screen.

Host keys: Space start/pause/next, 1-5 level, Y right, N wrong, A say it again, U undo, M music.

## Files

- `game/words.txt`: the word list, with instructions for adding words. French-looking spellings and ie/ei traps are left out on purpose
- `game/audio/`: a recording of each word
- `game/music.js`: carols and filler tunes, as note lists
- `game/art.js`: playing pieces and the dot-to-dot pictures
- `tools/record-words.sh`: records any new or changed words (downloads the voice engine the first time)

Scores and used words live in the browser, not in this repo.

This is 100% AI-vibe coded slop. Hate on it if you like, but it's not horrible. Maybe a little fun even. 
