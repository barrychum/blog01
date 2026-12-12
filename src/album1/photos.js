// Photo list. Works when you double-click index.html (no server needed).
// One { } block per photo. Keep the commas between blocks and the quotes around values.
//   fit            fill (default) | width | height | entire
//   data-from      up | left | right   (how the caption flies in)
//   caption-style  bottom (default, small) | left | right (large title on that side)
window.PHOTOS = [
  { image: "photo1.jpg", fit: "entire",   "data-from": "left",    "caption-style": "left", caption: "Short description of the first photo." },
  { image: "photo2.jpg", fit: "entire",  "data-from": "up",    "caption-style": "bottom", caption: "Short description of the second photo." },
  { image: "photo3.jpg", fit: "entire", "data-from": "up",  "caption-style": "bottom",   caption: "A big title on the left, with a comma." },
  { image: "photo4.jpg", fit: "entire", "data-from": "up", "caption-style": "bottom",  caption: "A big title on the right" },
  { image: "photo5.jpg", fit: "entire",   "data-from": "up",    "caption-style": "bottom", caption: "Short description of the fifth photo." }
];
