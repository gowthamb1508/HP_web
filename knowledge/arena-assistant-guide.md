# HandPicks Arena Assistant Guide

## What the assistant can answer

The Arena Assistant answers questions about the HandPicks app using the Markdown guides in the `knowledge/` folder. It can explain documented screens, game entry points, and settings. If a detail is not in the guides, it should say so instead of guessing. Update these guides whenever app behavior changes.

## Getting started and navigating

After entering with the Guest Entrance, the player lands on the dashboard. The dashboard provides access to the game library, player statistics, achievements, settings, Clan HQ, tournaments, season pass, inventory, and quests. Some account-provider buttons and social features are visual placeholders in this build; the assistant must not claim that external sign-in, online matchmaking, or live community services are active unless product documentation is updated to confirm them.

## Games

The game library includes Hand Cricket, Rock Paper Scissors, Thumb Fight, Tic Tac Toe, Tap Challenge, Football Tap, Paper Toss, Basketball Shoot, Fruit Slice, and Balloon Pop. Select a game from the dashboard or game selection screen, choose an available mode, and start the match. The exact rules and controls can vary by game and mode; consult the in-app game instructions. Do not invent controls, scoring rules, multiplayer support, or rewards that are not documented here.

## Audio and settings

Open Settings from the dashboard and choose the Audio section to adjust Cinematic Music and Effects (SFX). The Mute All switch silences app music and sound effects. Settings are saved in the app's local browser storage in this prototype. If music does not stop immediately, turn on Mute All; changing music volume to zero also stops the soundtrack.

## Progress and online features

This prototype uses browser local storage for app state and does not provide a production account backend. Clearing browser storage may remove locally saved progress. Clan, tournament, season-pass, inventory, quest, and social screens should be described only according to their current in-app UI; do not imply that another player, cloud synchronization, payments, or server-side rewards are connected unless that service has been implemented and documented.
