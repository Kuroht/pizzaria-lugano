// All the data the menu needs, copied from the paper menu.
// To change a pizza, an extra or a price, only edit this file.

// The number every "Ligar" button in the menu calls (no spaces).
const PHONE_NUMBER = "+351276325294";

// Each pizza: its number on the paper menu, name, price in euros and ingredients.
// Ingredients are lowercase because they're used in sentences like "sem cebola".
// "photo" is optional: only pizzas with a photo show one.
const pizzaList = [
  { number: 0, name: "Marguerita", price: 9.5, ingredients: ["molho de tomate", "mozzarella"] },
  { number: 1, name: "Prosciutto", price: 10.0, ingredients: ["molho de tomate", "mozzarella", "fiambre", "orégãos"] },
  { number: 2, name: "Prosciutto Funghi", price: 10.5, ingredients: ["molho de tomate", "mozzarella", "fiambre", "cogumelos", "orégãos"] },
  { number: 3, name: "Prosciutto Crudo", price: 12.5, ingredients: ["molho de tomate", "mozzarella", "cogumelos", "presunto", "orégãos"] },
  {
    number: 4,
    name: "Quattro Stagione",
    price: 11.0,
    ingredients: ["molho de tomate", "mozzarella", "fiambre", "pimentos", "cogumelos", "alcachofra", "orégãos"],
    photo: "images/pizza-quattro-stagione.jpg",
  },
  { number: 5, name: "All Tonno", price: 11.0, ingredients: ["molho de tomate", "mozzarella", "pimentos", "cebola", "atum", "azeitonas", "orégãos"] },
  { number: 6, name: "Frutti di Mare", price: 13.0, ingredients: ["molho de tomate", "mozzarella", "marisco variado", "orégãos"] },
  {
    number: 7,
    name: "Lugano",
    price: 11.0,
    ingredients: ["molho de tomate", "mozzarella", "chouriço", "bacon", "pimentos", "ovo", "azeitonas", "orégãos"],
    photo: "images/pizza-lugano.jpg",
  },
  { number: 8, name: "Calzone (pizza fechada)", price: 10.0, ingredients: ["molho de tomate", "mozzarella", "fiambre", "ovo", "orégãos"] },
  { number: 9, name: "Carbonara", price: 11.0, ingredients: ["molho de tomate", "mozzarella", "bacon", "cebola", "natas", "orégãos"] },
  { number: 10, name: "Rucola", price: 13.5, ingredients: ["molho de tomate", "mozzarella", "presunto", "rúcula fresca", "orégãos"] },
  { number: 11, name: "Exótica", price: 14.0, ingredients: ["molho de tomate", "mozzarella", "miolo de camarão", "ananás", "orégãos"] },
  { number: 12, name: "Avó", price: 11.0, ingredients: ["molho de tomate", "mozzarella", "curgete", "cenoura", "cebola", "orégãos"] },
  { number: 13, name: "Quattro Formaggi", price: 11.0, ingredients: ["molho de tomate", "mozzarella", "4 qualidades de queijo", "orégãos"] },
  { number: 14, name: "Tropical", price: 11.0, ingredients: ["molho de tomate", "mozzarella", "fiambre", "ananás", "pêssego", "orégãos"] },
  { number: 15, name: "Inverno", price: 14.0, ingredients: ["molho de tomate", "mozzarella", "cogumelos", "bacon", "linguiça caseira", "orégãos"] },
  { number: 16, name: "Salame Picante", price: 11.0, ingredients: ["molho de tomate", "mozzarella", "chouriço picante", "orégãos"] },
  { number: 17, name: "Frango", price: 12.0, ingredients: ["molho de tomate", "mozzarella", "frango", "cogumelos", "ananás", "orégãos"] },
  { number: 18, name: "Gorgonzola Funghi", price: 11.0, ingredients: ["molho de tomate", "mozzarella", "cogumelos", "gorgonzola", "orégãos"] },
  { number: 19, name: "R.I 19", price: 11.0, ingredients: ["molho de tomate", "mozzarella", "chouriço", "bacon", "carne de bife", "orégãos"] },
  { number: 20, name: "Fut. Rocha Bombeiros", price: 11.0, ingredients: ["molho de tomate", "mozzarella", "fiambre", "bacon", "cogumelos", "orégãos"] },
  { number: 21, name: "Vegetariana", price: 11.0, ingredients: ["molho de tomate", "mozzarella", "cogumelos", "milho", "alcachofras", "pimentos", "orégãos"] },
  { number: 22, name: "Especial Lugano", price: 14.5, ingredients: ["molho de tomate", "mozzarella", "fiambre", "linguiça", "miolo de camarão", "lagosta", "orégãos"] },
  { number: 23, name: "Kimbo", price: 12.0, ingredients: ["molho de tomate", "mozzarella", "fiambre", "bacon", "cogumelos", "chouriço", "pimentos", "azeitonas", "orégãos"] },
];

// The pizzas shown in the "preview" on the home page (by number). Change these to feature others.
const previewPizzaNumbers = [4, 22, 23, 17];

// Groups on the menu page, in this order. Each pizza number should be in exactly one group.
const menuCategories = [
  { id: "especiais", name: "Especiais da casa", numbers: [7, 22] },
  { id: "classicas", name: "Clássicas", numbers: [0, 1, 2, 3, 4, 8, 9, 10, 13, 18] },
  { id: "carne", name: "Com carne", numbers: [14, 15, 16, 17, 19, 20, 23] },
  { id: "peixe", name: "Peixe e marisco", numbers: [5, 6, 11] },
  { id: "vegetarianas", name: "Vegetarianas", numbers: [12, 21] },
];

// Extras ("suplementos") can be added to any pizza. "group" is the heading they appear under.
// Names must be unique: the code uses the name to find the price.
const extraList = [
  { group: "Carnes e enchidos", name: "fiambre", price: 2.0 },
  { group: "Carnes e enchidos", name: "salsicha", price: 2.0 },
  { group: "Carnes e enchidos", name: "bacon", price: 2.5 },
  { group: "Carnes e enchidos", name: "chouriço", price: 2.0 },
  { group: "Carnes e enchidos", name: "carne de hambúrguer", price: 2.0 },
  { group: "Carnes e enchidos", name: "presunto", price: 3.0 },
  { group: "Carnes e enchidos", name: "carne de bife", price: 2.5 },
  { group: "Carnes e enchidos", name: "linguiça caseira", price: 4.0 },
  { group: "Carnes e enchidos", name: "frango", price: 3.0 },
  { group: "Queijos", name: "mozzarella", price: 3.0 },
  { group: "Queijos", name: "queijo", price: 3.0 },
  { group: "Queijos", name: "gorgonzola", price: 3.0 },
  { group: "Queijos", name: "quatro queijos", price: 4.0 },
  { group: "Molhos", name: "natas", price: 2.0 },
  { group: "Molhos", name: "molho de tomate", price: 1.5 },
  { group: "Peixes", name: "atum", price: 3.0 },
  { group: "Peixes", name: "anchovas", price: 3.5 },
  { group: "Peixes", name: "miolo de camarão", price: 4.5 },
  { group: "Peixes", name: "delícias de lagosta", price: 2.0 },
  { group: "Peixes", name: "delícias do mar", price: 1.5 },
  { group: "Frutas e vegetais", name: "alcachofras", price: 3.0 },
  { group: "Frutas e vegetais", name: "cogumelos", price: 2.0 },
  { group: "Frutas e vegetais", name: "pêssego", price: 1.5 },
  { group: "Frutas e vegetais", name: "ananás", price: 2.0 },
  { group: "Frutas e vegetais", name: "tomate fresco", price: 2.0 },
  // "Restantes suplementos: 1,5€": every ingredient on the menu without its own price costs 1,50 €.
  { group: "Outros", name: "ovo", price: 1.5 },
  { group: "Outros", name: "cebola", price: 1.5 },
  { group: "Outros", name: "pimentos", price: 1.5 },
  { group: "Outros", name: "azeitonas", price: 1.5 },
  { group: "Outros", name: "milho", price: 1.5 },
  { group: "Outros", name: "rúcula fresca", price: 1.5 },
  { group: "Outros", name: "curgete", price: 1.5 },
  { group: "Outros", name: "cenoura", price: 1.5 },
  { group: "Outros", name: "chouriço picante", price: 1.5 },
  { group: "Outros", name: "marisco variado", price: 1.5 },
  { group: "Outros", name: "orégãos", price: 1.5 },
  { group: "Massa", name: "massa dupla", price: 2.0 },
];
