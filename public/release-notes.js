// Release notes, newest first: shown in the What's New popup (the start
// screen's "What's new" link, and the update notification in
// Notifications). The newest entry without `draft` is also THE game
// version: the About title, the start screen footer, the contact form and
// package.json (scripts/sync-version.js, run by the pre-commit hook) all
// take it from here.
//
// To release:  npm run release-notes -- draft [version]
//              (adds a draft entry from the commits since the last version;
//               rewrite its lines for players, then)
//              npm run release-notes -- publish
// A `draft` entry is never shown, so an unfinished one can't go out. This
// file is rewritten by that script: keep to the same shape (strings only,
// no comments inside the list).
const RELEASE_NOTES=[
  {
    version:"0.19.2",
    date:"2027-01-01",
    improved:[
      "On Android phones, Janshin now goes full screen and sideways on your first tap. Opened from the home screen, it also hides the phone's status bar.",
      "On iPhone and iPad, the start screen shows how to add Janshin to your home screen, so you can play without the browser bars.",
      "Going back now asks before it closes Janshin, and closing or refreshing the page asks first if you are in a game or a room.",
      "The logo and the window on the log in and lobby screens are now balanced in size, and menu windows are slightly smaller on computers.",
    ],
  },
  {
    version:"0.19.1",
    date:"2027-01-01",
    new:[
      "Happy New Year! Log in by the end of 3 January to get the First Sunrise icon, nameplate and title, plus 2,027 coins. Yours to keep.",
    ],
    improved:[
      "When a round ends in a draw, you now see the tenpai hands first, in bigger tiles, and then the placements.",
      "The Lightning Strike call now fills the whole screen.",
      "Scroll bars no longer touch or cover what is in a window.",
      "The log in, lobby and menu windows are bigger on computer screens.",
      "The ✕ button no longer overlaps anything, and it stays in view while you scroll Hand Advice.",
    ],
  },
  {
    version:"0.19.0",
    date:"2026-12-31",
    new:[
      "A 3D table: every game is now played on a 3D table, seen from your seat. Replays use it too, with everyone's hands laid open.",
      "A new design for the whole tile set.",
      "Emoji reactions now play an effect around your hand, such as flames for fire and floating hearts for love.",
      "A full-screen button on Android phones, for more room to play.",
    ],
    improved:[
      "Janshin is now played sideways only. If you hold your phone upright, it asks you to turn it.",
      "Login, lobby and waiting room have a new look that matches the start screen. \"Play as Guest\" is now a full button, and tapping the match bar opens Match Settings.",
      "The Store is easier to read, with bigger names and prices and a colour for each rarity.",
      "The centre panel shows points in bigger numbers and lights up beside whoever's turn it is.",
      "Pon, Chi, Kan, Riichi and the other buttons now appear just above your hand, and are bigger on large screens.",
      "Nameplates are the same size for every player and stay in one place all game.",
      "When someone wins with a yakuman, you see the hand first, then the effect, then the dora and yaku.",
      "The discard sound now plays as the tile lands, and setting aside a North tile has a sound too.",
      "New usernames can be up to 10 characters. If yours is longer, you can keep it.",
      "The Chonbo rule has been taken out of Match Settings for now.",
    ],
    fixed:[
      "On phones, the View Results button and long lists of yaku no longer run off the screen.",
    ],
  },
  {
    version:"0.18.2",
    date:"2026-11-19",
    improved:[
      "AI opponents on Normal and Hard now play for bigger hands: they hold on to dora and valuable honour pairs, go for flushes, and no longer open their hands early just to win something small.",
      "Move review now rewards building a valuable hand, and gives a tip when an early call opens your hand for very little. Reviews of past games are re-graded the next time you open them.",
      "A new design for the 1-sou tile.",
    ],
    fixed:[
      "A Ron no longer waits for other players who are only deciding whether to Pon, Kan or Chi.",
      "Pon and Kan now always take priority over Chi, and a Kan can no longer go ahead when another player could Ron that tile.",
      "Two players can now both Ron the same discard when one of them is an AI.",
    ],
  },
  {
    version:"0.18.1",
    date:"2026-10-24",
    improved:[
      "The waiting room's Ready button matches the new look, and shows a clear ✓ Ready once you've pressed it.",
      "Tighter security on the game server.",
    ],
  },
  {
    version:"0.18.0",
    date:"2026-10-17",
    new:[
      "Replays: watch any game from Play History again on the game table, move by move.",
      "Move review: every one of your discards and calls is graded from Best to Blunder, with the stronger option and why.",
      "Game Summary: a rating for the whole game, your key moments, and what each grade means.",
      "What's New: see what changed in each update, from the start screen or Notifications.",
    ],
    improved:[
      "New start menu, and a refreshed look for windows and the game table.",
      "AI opponents think faster.",
    ],
  },
];
