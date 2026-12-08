# Hotel Imperial, Alwar

Website for Hotel Imperial, a 35-room budget hotel at 1, Manu Marg, Kabir Colony, Alwar, Rajasthan. Built with plain HTML, CSS and JavaScript as a final project for a Web Development course.

**Live site:** https://siya0727.github.io/Hotel-website/

## Pages

| File | What is on it |
| --- | --- |
| `index.html` | Dates and room picker, four room rates, distances, restaurant, guest comments, common questions |
| `rooms.html` | Rate board, what each room has, rules before arrival |
| `about.html` | About the hotel and its facilities |
| `around-alwar.html` | Places to walk to, day trips, how to reach Alwar |
| `contact.html` | Enquiry form, phone number, address, map |
| `404.html` | Shown when someone opens a wrong address |

## Other files

All files sit in one folder.

- `style.css`: all the styling
- `main.js`: phone menu, dates and total, enquiry form
- `photo-….jpg` files: the front, reception, restaurant and a room of the hotel
- `.svg` and `.png` files: drawings, icons and the wireframes (`home-desktop.svg`, `home-phone.svg`, `rooms.svg`, `about.svg`, `around-alwar.svg`, `contact.svg`)
- `.woff2` files: the Anek fonts, with their licence in `OFL.txt`

## How the enquiry form works

The site has no server, so the form does not store or email anything. `main.js` checks the fields, writes a message with the room, dates, guests, name and phone number, and opens WhatsApp with that message addressed to the hotel. The guest presses send. If WhatsApp does not open, the page offers the same message as an SMS or as text to copy.

## Changing things

**A room rate.** Search every `.html` file for the old rate. For ₹1,200, search for both `1,200` (what people read) and `1200` (what the total and the search-engine data use). You will find it in `index.html`, `rooms.html` and `contact.html`. If the lowest rate changes, also search for `from ₹700`.

**The phone number.** Search for `98281 28036` and `919828128036` in the `.html` files and in `main.js`.

**A drawing to a real photo.** Add the photo as a JPG about 1200 pixels wide. Then change the `src` and `alt` of the picture:

```html
<img src="double-ac.jpg" alt="Double AC room with a window" width="1200" height="800">
```

When all four room types have real photos, change the note under “Before you arrive” in `rooms.html`, which says that the pictures are drawings.

## Running and publishing

To see the site on a computer, open `index.html` in a browser.

To publish it, open the repository on GitHub and go to **Settings > Pages**. Under **Branch**, choose `main` and `/ (root)`, then press **Save**. The site is live after a minute or two. Every later change to `main` is published by itself.


## Credits

- Layout idea: the [Montana](https://preview.themewagon.com/montana/) hotel template by Colorlib, which the owner liked. No code or pictures from it are used.
- Fonts: [Anek](https://github.com/EkType/Anek) by Ek Type, under the SIL Open Font License (`OFL.txt`).
- Photos: the hotel itself. Drawings: made for this site.
- Guest comments: short quotes from reviews on MakeMyTrip, Goibibo and Tripadvisor.
- Distances and travel times: Google Maps, December 2026.
