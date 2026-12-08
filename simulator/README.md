# Bad News Delivery & Trade-Off Simulator (Week 2)

Open `bad-news-simulator.html` in any browser. It is one file, with no server, no API key, no
network calls and no saved data. Real project details stay on your machine.

## What it does

1. **Prepare the options.** Enter a blocker, the slip in working days, the remaining work, team size,
   people you could add, and any deferrable scope. It builds three options:
   - **A. Cut scope**: how much work to defer to hold the date.
   - **B. Add capacity**: how much time extra people recover, including ramp-up, and the cost.
   - **C. Shift the date**: the earliest safe date with full scope.
   It recommends one option (or B and A together), a decision deadline, and a briefing you can paste.
2. **Rehearse the call.** Pick a client persona. It pushes back over three turns. For each reply it
   checks six things (a number, a way forward, a decision with a deadline, no unkeepable promise,
   one apology at most, short enough to say) and shows a model answer.

## Limits

- The numbers come from a simple model: work divided by people, with a ramp-up penalty. It is a
  conversation aid, not a forecast. Check the inputs with the team before the call.
- The rehearsal checks wording with keyword rules. It cannot judge tone or whether the client
  believes you. Use it to build habits, then practise out loud.

## Five-minute talk track for Saturday

1. **The problem (30 s).** "When the client says everything is priority, I either say yes to everything or
   I defend the plan. Neither works."
2. **Demo the prep (90 s).** Load the sample, show the slip, then show that the three options turn
   "we're late" into "here is the trade-off and the decision I need".
3. **Demo the rehearsal (90 s).** Start the "everything is priority" persona. Reply once badly
   (vague, no ranking) and show the checks. Then reply with a ranking and a deadline.
4. **What it does not do (30 s).** The model is rough. The human still owns the conversation.
5. **Ask (30 s).** "Which real case should we run through next, and what numbers would you add?"

Before the presentation, pick one real delay, write its numbers on paper, and run it through the tool
on your own laptop only. Do not commit real project data to this repository.

## Live mode (optional, uses your Claude subscription through subAPI)

In the Rehearse tab, change the mode to **Live Claude (subAPI)**. Claude then plays the client,
replying to what you actually say. Scripted mode still works without it.

Setup, inside WSL/Linux on the same PC as the gateway:

1. Allow the page's address in subAPI. In `~/subapi/.env` add:
   ```
   SUBAPI_CORS_ORIGINS=http://localhost:8000
   ```
   Then restart the gateway (Ctrl+C in its window, then `npm start`).
2. Serve the simulator folder on port 8000, in a separate Ubuntu window:
   ```bash
   mkdir -p ~/simulator
   cp /mnt/c/Users/srten/Downloads/bad-news-simulator.html ~/simulator/
   cd ~/simulator && python3 -m http.server 8000
   ```
3. Open `http://localhost:8000/bad-news-simulator.html` in your Windows browser.

The page shows gateway status in the Rehearse tab. If it says "not reachable", the gateway
is not running or the CORS line is missing. Each live reply uses a little of your allowance.
Your replies are sent to the local gateway only; nothing else is contacted.
