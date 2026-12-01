// Store catalog for the prototype.
// In the Shopify phase these become real products your mom edits in the Shopify admin.
// Prices, names and descriptions below are SAMPLES — replace with her real ones.

window.MOTHEREA = {
  tagline: "Thoughtfully made for families, with love.",
  announcement: "Handmade with love · Free shipping on orders over $100",
  collections: [
    { slug: "turkish-mosaic-lamps", title: "Turkish Mosaic Lamps", blurb: "Hand-assembled mosaic glass that fills a room with warm, colored light.", tone: "#e9d9c4" },
    { slug: "crochet-bouquet-blankets", title: "Crochet Bouquet Blankets", blurb: "Soft, hand-crocheted blankets with a bouquet of flowers in every stitch.", tone: "#f1dede" },
    { slug: "decorative-gifts", title: "Decorative Gifts", blurb: "Small handmade touches for the home and for the people you love.", tone: "#e6e3ee" }
  ],
  products: [
    {
      slug: "mosaic-table-lamp", collection: "turkish-mosaic-lamps", title: "Mosaic Swan-Neck Table Lamp", price: 85,
      description: "A handmade Turkish mosaic lamp on a twisted bronze swan-neck stand. Each piece of glass is set by hand, so the star pattern glows a little differently on every lamp — and casts soft colored light across the room.",
      details: ["Approx. 16 in tall", "Hand-cut glass globe, bronze-finish metal stand", "E12 bulb and cord included", "Wipe clean with a dry cloth"],
      options: { name: "Color", values: [{ label: "Blue", swatch: "#2f62c8" }, { label: "Turquoise", swatch: "#3a9ca6" }, { label: "Ruby", swatch: "#a8323e" }, { label: "Amber", swatch: "#c98a2e" }] },
      images: ["assets/products/mosaic-table-lamp-1.jpg", "assets/products/mosaic-table-lamp-2.jpg"],
      photos: 2, stock: 6
    },
    {
      slug: "mosaic-hanging-lamp", collection: "turkish-mosaic-lamps", title: "Mosaic Hanging Pendant Lamp", price: 120,
      description: "A globe pendant in hand-set mosaic glass that casts patterned light across walls and ceilings.",
      details: ["Approx. 8 in globe", "Adjustable chain", "Hardwired or plug-in kit", "Bulb included"],
      options: { name: "Color", values: [{ label: "Blue", swatch: "#2f5f9e" }, { label: "Rose", swatch: "#c97a8a" }, { label: "Multicolor", swatch: "linear-gradient(135deg,#2f5f9e,#c98a2e,#c97a8a)" }] },
      photos: 3, stock: 3
    },
    {
      slug: "mosaic-candle-holder", collection: "turkish-mosaic-lamps", title: "Mosaic Tealight Holder", price: 28,
      description: "A small mosaic votive for a tealight candle — a lovely gift on its own or in a set.",
      details: ["Approx. 4 in tall", "Fits standard tealights", "Hand-cut glass"],
      options: { name: "Color", values: [{ label: "Turquoise", swatch: "#3a9ca6" }, { label: "Ruby", swatch: "#a8323e" }, { label: "Amber", swatch: "#c98a2e" }] },
      photos: 2, stock: 12
    },
    {
      slug: "rose-bouquet-blanket", collection: "crochet-bouquet-blankets", title: "Rose Bouquet Crochet Blanket", price: 140,
      description: "A soft ivory blanket edged with hand-crocheted roses on a green vine. Gather it up and tie the satin ribbon and it becomes a bouquet that never wilts — open it and it's a cozy throw to keep.",
      details: ["Round, approx. 40 in across", "Soft acrylic-cotton yarn", "Gold satin ribbon included", "Machine wash cold, lay flat to dry", "Made to order — ships in 1–2 weeks"],
      options: { name: "Rose color", values: [{ label: "Red", swatch: "#c0222c" }, { label: "Blush", swatch: "#efc9cc" }, { label: "Yellow", swatch: "#f2b632" }] },
      images: ["assets/products/rose-bouquet-blanket-2.jpg", "assets/products/rose-bouquet-blanket-1.jpg", "assets/products/rose-bouquet-blanket-3.jpg"],
      photos: 3, stock: 4
    },
    {
      slug: "sunflower-bouquet-blanket", collection: "crochet-bouquet-blankets", title: "Sunflower Bouquet Blanket", price: 150,
      description: "Bright crocheted sunflowers along a green-and-ivory blanket, gathered into a bouquet you can hold — then unfold to wrap up in. A cheerful gift that lasts.",
      details: ["Soft acrylic-cotton yarn", "Machine wash cold, lay flat to dry", "Made to order — ships in 1–2 weeks"],
      options: { name: "Style", values: [{ label: "Baby size" }, { label: "Throw size" }] },
      images: ["assets/products/sunflower-bouquet-blanket-1.jpg"],
      photos: 1, stock: 2
    },
    {
      slug: "lavender-bouquet-blanket", collection: "crochet-bouquet-blankets", title: "Lavender Bouquet Blanket", price: 140,
      description: "Gentle lavender sprigs crocheted into a cozy blanket — a calm, sweet gift for a new arrival.",
      details: ["Approx. 30 × 36 in", "Soft acrylic-cotton yarn"],
      options: { name: "Color", values: [{ label: "Lavender", swatch: "#c9b8dd" }, { label: "Ivory", swatch: "#f4efe4" }] },
      photos: 2, stock: 0
    },
    {
      slug: "crochet-flower-basket", collection: "decorative-gifts", title: "Crochet Flower Basket", price: 30,
      description: "A little woven basket filled with hand-crocheted blooms and a sunflower, tied with a “Best Wishes” bow. Flowers that stay fresh forever — sweet for a teacher, a friend, or a new mom.",
      details: ["Approx. 7 in tall", "Woven wood basket", "Crocheted yarn flowers with faux greenery"],
      options: { name: "Color", values: [{ label: "Red", swatch: "#c62a2a" }, { label: "Purple", swatch: "#9b7cc4" }, { label: "Blue", swatch: "#6f9fe0" }, { label: "Pink", swatch: "#f08fb8" }, { label: "Green", swatch: "#8fbf6a" }] },
      images: ["assets/products/crochet-flower-basket-1.jpg"],
      photos: 1, stock: 10
    },
    {
      slug: "keepsake-heart-ornament", collection: "decorative-gifts", title: "Keepsake Heart Ornament", price: 18,
      description: "A handmade heart ornament with a satin bow, ready for the tree or a gift tag.",
      details: ["Approx. 3 in", "Satin ribbon hanger"],
      options: { name: "Color", values: [{ label: "Blush", swatch: "#efc9cc" }, { label: "Gold", swatch: "#c9a56a" }] },
      photos: 2, stock: 20
    },
    {
      slug: "bow-gift-basket", collection: "decorative-gifts", title: "Ribbon Bow Gift Basket", price: 45,
      description: "A woven basket finished with a hand-tied bow — ready to fill for a new mom, a hostess or a birthday.",
      details: ["Approx. 10 in wide", "Removable fabric liner"],
      options: null,
      photos: 3, stock: 5
    },
  ]
};
