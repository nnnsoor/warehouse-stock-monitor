# AI Notes

## AI assistants used
- Claude (Anthropic)

## Key prompts (verbatim)
1. "Follow the specification BELOW word-for-word. Do NOT add extra unrequested features, frameworks, libraries, or build steps. Use ONLY pure HTML, CSS, and vanilla JavaScript."
2. "Both the table rendering and the summary calculations MUST use these `Product` instances, `needsReorder()`, and `stockValue`."
3. "Keep the code clean, readable, and easy for a Junior/Trainee developer to explain line-by-line during a live interview."

## One case where AI made a mistake
I've noticed that AI made button's chevron without padding so it looked too close to the side of the button. I fixed it by adding padding to the button's CSS. Also that it didnt completely follow the look of the mockup, so I adjusted the CSS to match the mockup more closely. And lastly, warning mark were not the kind of color i wanted, so I changed the color to my liking.
There's also appeared an issue where lines containing information would extend beyond their boundaries when the page size was changed.

## What I did and verified without AI
I ran the app locally and tested it in the browser. It meets the requirements of the assignment.

- All 77 products load with their categories and suppliers.
- Search works with both capital and small letters.
- The category filter and sorting by price and stock work correctly.
- The summary cards change when I search or filter.
- Products that need reordering are highlighted.
- The page works on a 375px screen without horizontal scrolling.
- An error message appears when the data service is not available.
