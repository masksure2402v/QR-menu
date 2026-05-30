export const MENU_DATA = [
  {
    id: "appetizer-1",
    name: "Truffle Parmesan Fries",
    price: 14.00,
    category: "appetizers",
    description: "Crisp hand-cut Russet potatoes tossed in pure white truffle oil, grated Parmigiano-Reggiano, and fresh chopped Italian parsley. Served with house-made garlic aioli.",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&q=80&w=600",
    contents: [
      { id: "potatoes", name: "Hand-Cut Potatoes", removable: false },
      { id: "truffle_oil", name: "White Truffle Oil", removable: true, default: true },
      { id: "parmesan", name: "Parmigiano-Reggiano", removable: true, default: true },
      { id: "parsley", name: "Fresh Parsley", removable: true, default: true },
      { id: "aioli", name: "Garlic Aioli Side", removable: true, default: true }
    ],
    extras: [
      { id: "extra_cheese", name: "Extra Parmesan Cheese", price: 2.00 },
      { id: "truffle_mayo", name: "Extra Truffle Mayo Dip", price: 1.50 }
    ],
    preferences: {
      title: "Preparation",
      options: ["Standard Crispy", "Well-Done / Extra Crunchy"]
    },
    tags: ["Vegetarian", "Popular"]
  },
  {
    id: "appetizer-2",
    name: "Burrata Caprese Crostini",
    price: 16.50,
    category: "appetizers",
    description: "Creamy Italian burrata cheese, heirloom cherry tomatoes marinated in basil pesto, aged sweet balsamic reduction glaze, served over grilled artisanal sourdough bread.",
    image: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&q=80&w=600",
    contents: [
      { id: "sourdough", name: "Artisanal Sourdough", removable: false },
      { id: "burrata", name: "Fresh Burrata Cheese", removable: false },
      { id: "tomatoes", name: "Heirloom Tomatoes", removable: true, default: true },
      { id: "pesto", name: "Basil Pesto", removable: true, default: true },
      { id: "balsamic", name: "Balsamic Reduction", removable: true, default: true }
    ],
    extras: [
      { id: "prosciutto", name: "Crispy Prosciutto di Parma", price: 4.00 },
      { id: "avocado", name: "Fresh Sliced Avocado", price: 2.50 }
    ],
    preferences: {
      title: "Sourdough Toasting",
      options: ["Medium Toast", "Lightly Grilled", "Extra Toasted"]
    },
    tags: ["Vegetarian", "Chef's Special"]
  },
  {
    id: "main-1",
    name: "Truffle Wagyu Burger",
    price: 26.00,
    category: "mains",
    description: "Half-pound grilled Grade A5 Wagyu beef patty, sweet caramelized onions, melted French Gruyère cheese, and rich black truffle mayonnaise on a toasted brioche bun. Served with side green salad.",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600",
    contents: [
      { id: "patty", name: "A5 Wagyu Beef Patty", removable: false },
      { id: "bun", name: "Brioche Bun", removable: true, default: true },
      { id: "onions", name: "Caramelized Onions", removable: true, default: true },
      { id: "cheese", name: "Melted Gruyère Cheese", removable: true, default: true },
      { id: "truffle_mayo", name: "Black Truffle Mayo", removable: true, default: true },
      { id: "pickles", name: "Dill Pickle Ribbons", removable: true, default: true }
    ],
    extras: [
      { id: "extra_patty", name: "Add Extra Wagyu Patty", price: 12.00 },
      { id: "bacon", name: "Applewood Smoked Bacon", price: 3.50 },
      { id: "fried_egg", name: "Organic Sunny-Side Up Egg", price: 2.50 }
    ],
    preferences: {
      title: "Beef Temperature",
      options: ["Medium Rare", "Medium", "Medium Well", "Well Done"]
    },
    tags: ["Popular", "Signature"]
  },
  {
    id: "main-2",
    name: "Pan-Seared Chilean Sea Bass",
    price: 38.00,
    category: "mains",
    description: "Flaky pan-seared Chilean sea bass fillet set on a bed of silky parsnip purée, tender sautéed organic asparagus, finished with an exquisite citrus-herb beurre blanc sauce.",
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=600",
    contents: [
      { id: "seabass", name: "Chilean Sea Bass Fillet", removable: false },
      { id: "parsnip", name: "Creamy Parsnip Purée", removable: true, default: true },
      { id: "asparagus", name: "Sautéed Asparagus", removable: true, default: true },
      { id: "beurre_blanc", name: "Citrus Beurre Blanc", removable: true, default: true },
      { id: "microgreens", name: "Microgreen Garnish", removable: true, default: true }
    ],
    extras: [
      { id: "shrimp", name: "Add Two Grilled Jumbo Shrimp", price: 7.00 },
      { id: "truffles", name: "Shaved Fresh Black Truffles", price: 9.00 }
    ],
    preferences: {
      title: "Preparation Detail",
      options: ["Pan-Seared (Crispy Skin)", "Oven-Baked (Tender & Moist)"]
    },
    tags: ["Gluten-Free", "Premium"]
  },
  {
    id: "pizza-1",
    name: "Prosciutto & Fig Pizza",
    price: 22.00,
    category: "pizzas",
    description: "Crispy 48-hour fermented sourdough crust topped with rich fior di latte mozzarella, gorgonzola cheese dolcina, dried sweet figs, prosciutto di Parma, and topped with wild baby arugula and organic raw honey drizzle.",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600",
    contents: [
      { id: "crust", name: "Sourdough Pizza Crust", removable: false },
      { id: "mozzarella", name: "Fior di Latte Mozzarella", removable: true, default: true },
      { id: "gorgonzola", name: "Creamy Gorgonzola", removable: true, default: true },
      { id: "figs", name: "Dried Figs", removable: true, default: true },
      { id: "prosciutto", name: "Prosciutto di Parma", removable: true, default: true },
      { id: "arugula", name: "Baby Arugula", removable: true, default: true },
      { id: "honey", name: "Organic Honey Drizzle", removable: true, default: true }
    ],
    extras: [
      { id: "truffle_honey", name: "Substitute with Truffle Honey", price: 1.50 },
      { id: "burrata_top", name: "Add Fresh Burrata Ball on Top", price: 5.50 }
    ],
    preferences: {
      title: "Crust Style",
      options: ["Wood-Fired Neapolitan", "Thin & Extra Crispy"]
    },
    tags: ["Chef's Special", "Authentic"]
  },
  {
    id: "pizza-2",
    name: "Wild Mushroom & Truffle Pizza",
    price: 21.00,
    category: "pizzas",
    description: "Artisanal white-sauce pizza featuring a blend of roasted wild forest mushrooms (cremini, oyster, and shiitake), creamy Taleggio cheese, fresh thyme, and finished with a fragrant swirl of black truffle oil.",
    image: "https://images.unsplash.com/photo-1544982503-9f984c14501a?auto=format&fit=crop&q=80&w=600",
    contents: [
      { id: "crust", name: "Sourdough Pizza Crust", removable: false },
      { id: "white_sauce", name: "Garlic Béchamel Sauce", removable: false },
      { id: "mushrooms", name: "Roasted Wild Mushrooms", removable: true, default: true },
      { id: "taleggio", name: "Taleggio Cheese Blend", removable: true, default: true },
      { id: "thyme", name: "Fresh Thyme Leaves", removable: true, default: true },
      { id: "truffle_oil", name: "Black Truffle Oil Swirl", removable: true, default: true }
    ],
    extras: [
      { id: "caramelized_onions", name: "Add Caramelized Onions", price: 1.50 },
      { id: "goat_cheese", name: "Add Crumbled Goat Cheese", price: 2.50 }
    ],
    preferences: {
      title: "Spice Level",
      options: ["No Chili", "Add Red Chili Flakes Side"]
    },
    tags: ["Vegetarian", "Must Try"]
  },
  {
    id: "dessert-1",
    name: "Deconstructed Tiramisu",
    price: 12.00,
    category: "desserts",
    description: "A modern twist on a classic Italian dessert. Espresso-soaked ladyfingers layered with light whipped mascarpone sabayon, dark Valrhona cocoa powder, and roasted hazelnut praline.",
    image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&q=80&w=600",
    contents: [
      { id: "ladyfingers", name: "Espresso Ladyfingers", removable: false },
      { id: "mascarpone", name: "Mascarpone Sabayon Cream", removable: false },
      { id: "cocoa", name: "Valrhona Cocoa Powder", removable: true, default: true },
      { id: "hazelnuts", name: "Hazelnut Praline Crumbs", removable: true, default: true }
    ],
    extras: [
      { id: "amaretto", name: "Add Splash of Disaronno Amaretto", price: 3.00 },
      { id: "espresso_shot", name: "Extra Espresso Drizzle Shot", price: 1.50 }
    ],
    preferences: {
      title: "Sweetness",
      options: ["Balanced", "Less Sweet / Stronger Espresso"]
    },
    tags: ["Signature", "Sweet Delight"]
  },
  {
    id: "dessert-2",
    name: "Molten Lava Cake & Pistachio Gelato",
    price: 13.50,
    category: "desserts",
    description: "Warm dark chocolate cake with a rich molten chocolate center, accompanied by a scoop of authentic house-made Sicilian pistachio gelato and powdered sugar dust.",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=600",
    contents: [
      { id: "lava_cake", name: "Dark Chocolate Lava Cake", removable: false },
      { id: "pistachio_icecream", name: "Sicilian Pistachio Gelato", removable: true, default: true },
      { id: "powdered_sugar", name: "Powdered Sugar", removable: true, default: true },
      { id: "mint", name: "Fresh Mint Leaf", removable: true, default: true }
    ],
    extras: [
      { id: "extra_gelato", name: "Add Extra Scoop Pistachio Gelato", price: 3.50 },
      { id: "berries", name: "Add Fresh Seasonal Berries Cup", price: 2.00 }
    ],
    preferences: {
      title: "Gelato Style",
      options: ["Sicilian Pistachio Gelato", "Vanilla Bean Gelato Substitute"]
    },
    tags: ["Popular"]
  },
  {
    id: "drink-1",
    name: "Smoked Rosemary Mezcalita",
    price: 17.00,
    category: "drinks",
    description: "Premium smoky Mezcal Espadín shaken with organic lime juice, sweet agave nectar, served in a double old fashioned glass with a spicy chili-salt rim and a tableside smoked fresh rosemary sprig.",
    image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=600",
    contents: [
      { id: "mezcal", name: "Mezcal Espadín", removable: false },
      { id: "lime_juice", name: "Fresh Lime Juice", removable: false },
      { id: "agave", name: "Agave Nectar", removable: true, default: true },
      { id: "chili_salt", name: "Chili-Salt Rim", removable: true, default: true },
      { id: "rosemary", name: "Smoked Rosemary Sprig", removable: true, default: true }
    ],
    extras: [
      { id: "jalapeno", name: "Muddled Fresh Jalapeño (Spicy)", price: 1.00 },
      { id: "mezcal_shot", name: "Float Extra Half-Shot Mezcal", price: 4.50 }
    ],
    preferences: {
      title: "Ice Selection",
      options: ["Single Clear Sphere Ice", "On the Rocks (Crushed)", "Straight Up (No Ice)"]
    },
    tags: ["Alcoholic", "Craft Cocktail"]
  },
  {
    id: "drink-2",
    name: "Hibiscus Lavender Spritz",
    price: 9.50,
    category: "drinks",
    description: "A refreshing alcohol-free botanic elixir. Artisanal hibiscus flower tea infusion, organic lavender blossom syrup, topped with sparkling spring water, fresh mint leaves, and a fragrant lemon twist.",
    image: "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&q=80&w=600",
    contents: [
      { id: "hibiscus", name: "Hibiscus Infusion Tea", removable: false },
      { id: "lavender", name: "Lavender Flower Syrup", removable: true, default: true },
      { id: "sparkling_water", name: "Sparkling Spring Water", removable: false },
      { id: "mint", name: "Fresh Mint Leaves", removable: true, default: true },
      { id: "lemon", name: "Lemon Twist Garnish", removable: true, default: true }
    ],
    extras: [
      { id: "chia", name: "Add Organic Chia Seeds", price: 1.00 },
      { id: "collagen", name: "Add Beauty Collagen Peptide Shot", price: 2.00 }
    ],
    preferences: {
      title: "Sweetness Level",
      options: ["Regular Sweetness", "Half-Sweet (Light Lavender)", "Unsweetened (Tart & Refreshing)"]
    },
    tags: ["Non-Alcoholic", "Botanical"]
  }
];
